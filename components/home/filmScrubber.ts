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
  /** The decoded video element for the active leg, or null while none is
   * ready. Uploaded straight to WebGL - no intermediate 2D canvas. */
  currentFrame(): { video: HTMLVideoElement; aspect: number; key: string } | null;
  /** iOS: call once on first user gesture. */
  primeAll(): void;
  /** Debug instrumentation (?perf). */
  stats(): ScrubStats;
  dispose(): void;
}

export interface ScrubStats {
  /** setProgress calls that issued a currentTime write. */
  seeks: number;
  /** setProgress calls dropped because the decoder was mid-seek. */
  dropped: number;
  /** Rolling mean of seek→seeked latency, ms. */
  seekMs: number;
  /** Worst seek→seeked latency observed, ms. */
  seekMaxMs: number;
}

interface Slot {
  video: HTMLVideoElement | null;
  url: string | null;
  loading: boolean;
  ready: boolean;
  failed: boolean;
  /** Bumped when the decoder has actually presented a new frame (seeked /
   * loadeddata) - the only moments a texture upload shows fresh pixels. */
  gen: number;
}

export function createFilmScrubber(
  legs: readonly Leg[],
  onError: () => void,
  onFrame?: () => void,
): FilmScrubber {
  const slots: Slot[] = legs.map(() => ({
    video: null, url: null, loading: false, ready: false, failed: false, gen: 0,
  }));
  let active = 0;
  let activeT = 0;
  let primed = false;
  let disposed = false;

  // ?perf instrumentation
  let seeks = 0;
  let dropped = 0;
  let seekMs = 0;
  let seekMaxMs = 0;
  let seekStart = 0;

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
          s.gen++;
          try { v.pause(); } catch { /* noop */ }
          if (primed) prime(v);
          onFrame?.();
        });
        v.addEventListener('seeked', () => {
          s.gen++;
          if (seekStart) {
            const dt = performance.now() - seekStart;
            seekStart = 0;
            seekMs = seekMs ? seekMs * 0.9 + dt * 0.1 : dt;
            if (dt > seekMaxMs) seekMaxMs = dt;
          }
          // Wake the render loop: without this, a seek that lands after the
          // loop converged leaves the last decoded frame un-uploaded.
          onFrame?.();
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
      if (!s.ready || !v) return;
      if (v.seeking) { dropped++; return; } // coalesce: skip while seeking
      const target = t * (v.duration || 5);
      if (Math.abs(v.currentTime - target) > 0.008) {
        seeks++;
        seekStart = performance.now();
        try { v.currentTime = target; } catch { /* noop */ }
      }
    },
    currentFrame() {
      const s = slots[active];
      const v = s?.video;
      if (!s?.ready || !v || v.readyState < 2) return null;
      const vw = v.videoWidth || 1280;
      const vh = v.videoHeight || 720;
      // key changes only when the decoder has presented a new frame (seeked),
      // never when a seek is merely issued - currentTime updates immediately
      // on write, long before the frame exists, and keying on it uploaded
      // stale pixels one seek-cycle behind the scroll.
      return { video: v, aspect: vw / vh, key: `${active}:${s.gen}` };
    },
    primeAll() {
      primed = true;
      for (const s of slots) if (s.video) prime(s.video);
    },
    stats: () => ({ seeks, dropped, seekMs, seekMaxMs }),
    dispose() {
      disposed = true;
      for (const s of slots) {
        if (s.video) { s.video.src = ''; s.video = null; }
        if (s.url) URL.revokeObjectURL(s.url);
      }
    },
  };
}
