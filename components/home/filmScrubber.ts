// Scroll-scrub playback for the hero film chain. Techniques from the
// scroll-world scrub engine (github.com/oso95/scroll-world):
//  - each clip is fetched as a Blob and played from an object URL, so
//    video.seekable covers the full range on any static host;
//  - seeks are coalesced: never set currentTime while the decoder is still
//    seeking (a fast flick would pile seeks up and freeze the clip);
//  - clips lazy-load (current leg ± 1) and are primed (muted play→pause) on
//    the first touch gesture so iOS paints seeked frames.
import { type Leg, progressToFilmTime } from './heroFilm';

export interface FilmScrubber {
  /** Feed the eased scroll progress; converts to a coalesced seek. */
  setProgress(p: number): void;
  /** Draw the current film frame cover-fit; false while no frame is ready. */
  drawCurrentFrame(ctx: CanvasRenderingContext2D, w: number, h: number): boolean;
  /** iOS: call once on first user gesture. */
  primeAll(): void;
  dispose(): void;
}

interface Slot {
  video: HTMLVideoElement | null;
  url: string | null;
  loading: boolean;
  ready: boolean;
  failed: boolean;
}

export function createFilmScrubber(
  legs: readonly Leg[],
  onError: () => void,
): FilmScrubber {
  const slots: Slot[] = legs.map(() => ({
    video: null, url: null, loading: false, ready: false, failed: false,
  }));
  let active = 0;
  let activeT = 0;
  let primed = false;
  let disposed = false;

  const load = (i: number) => {
    const s = slots[i];
    if (!s || s.loading || s.failed) return;
    s.loading = true;
    fetch(legs[i].src)
      .then((r) => (r.ok ? r.blob() : Promise.reject(new Error(String(r.status)))))
      .then((blob) => {
        if (disposed) return;
        const v = document.createElement('video');
        v.muted = true;
        v.playsInline = true;
        v.preload = 'auto';
        v.setAttribute('muted', '');
        v.setAttribute('playsinline', '');
        s.url = URL.createObjectURL(blob);
        v.src = s.url;
        v.addEventListener('loadeddata', () => {
          s.ready = true;
          try { v.pause(); } catch { /* noop */ }
          if (primed) prime(v);
        });
        s.video = v;
      })
      .catch(() => {
        s.failed = true;
        onError();
      });
  };

  const prime = (v: HTMLVideoElement) => {
    try {
      const p = v.play();
      if (p) p.then(() => { try { v.pause(); } catch { /* noop */ } }).catch(() => {});
    } catch { /* noop */ }
  };

  return {
    setProgress(p) {
      const { leg, t } = progressToFilmTime(p);
      active = leg;
      activeT = t;
      load(leg);
      if (leg + 1 < legs.length) load(leg + 1);
      if (leg > 0) load(leg - 1);
      const s = slots[leg];
      const v = s.video;
      if (!s.ready || !v || v.seeking) return; // coalesce: skip while seeking
      const target = t * (v.duration || 5);
      if (Math.abs(v.currentTime - target) > 0.008) {
        try { v.currentTime = target; } catch { /* noop */ }
      }
    },
    drawCurrentFrame(ctx, w, h) {
      const s = slots[active];
      const v = s?.video;
      if (!s?.ready || !v || v.readyState < 2) return false;
      // Cover-fit the 16:9 frame into the w×h canvas.
      const vw = v.videoWidth || 1280;
      const vh = v.videoHeight || 720;
      const scale = Math.max(w / vw, h / vh);
      const dw = vw * scale;
      const dh = vh * scale;
      ctx.drawImage(v, (w - dw) / 2, (h - dh) / 2, dw, dh);
      return true;
    },
    primeAll() {
      primed = true;
      for (const s of slots) if (s.video) prime(s.video);
    },
    dispose() {
      disposed = true;
      for (const s of slots) {
        if (s.video) { s.video.src = ''; s.video = null; }
        if (s.url) URL.revokeObjectURL(s.url);
      }
    },
  };
}
