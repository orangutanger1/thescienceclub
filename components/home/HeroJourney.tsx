'use client';

import { useEffect, useRef, useState } from 'react';
import Button from '@/components/Button';
import styles from './HeroJourney.module.css';
import {
  LEGS,
  LERP_K,
  CAPTIONS,
  captionOpacity,
  STATIC_FALLBACK_SRC,
} from './heroFilm';
import { createFilmScrubber } from './filmScrubber';
import { createDitherRenderer } from './ditherRenderer';

export default function HeroJourney() {
  const [mode, setMode] = useState<'journey' | 'static'>('journey');
  const wrapRef = useRef<HTMLElement>(null);
  const posterRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const captionRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setMode('static');
      return;
    }
    const wrap = wrapRef.current;
    const poster = posterRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !poster || !canvas) return;

    // The dither pass quantizes to ~3 CSS-px dots, so rendering above 1x buys
    // nothing visible and costs fragments quadratically.
    const dpr = 1;
    const dither = createDitherRenderer(canvas, dpr);
    if (!dither) {
      setMode('static');
      return;
    }
    const scrubber = createFilmScrubber(
      LEGS,
      () => setMode('static'),
      () => kick(), // decoder presented a frame — repaint even if converged
    );

    // ?perf — on-page HUD so lag can be measured in the real browser instead
    // of guessed at. Remove once the scrub is tuned.
    const perf = new URLSearchParams(window.location.search).has('perf');
    let hud: HTMLDivElement | null = null;
    let hudAt = 0;
    let rafCount = 0;
    let rafWindowStart = 0;
    let fps = 0;
    let uploads = 0;
    if (perf) {
      hud = document.createElement('div');
      hud.style.cssText =
        'position:fixed;top:8px;left:8px;z-index:9999;background:#000c;color:#0f0;' +
        'font:11px/1.45 monospace;padding:8px 10px;border-radius:6px;white-space:pre;' +
        'pointer-events:none';
      document.body.appendChild(hud);
    }

    let disposed = false;
    let rafId = 0;
    let inView = true;
    let target = 0;
    let current = 0;
    let painted = false; // first film frame has reached the dither canvas
    let lastKey = ''; // last frame uploaded to the GPU
    const lastOpacity: number[] = [];

    const syncSize = () => {
      // offset* (not getBoundingClientRect) — immune to the release-scale
      // transform, which would otherwise resize the buffer every frame.
      const w = Math.max(1, Math.round(poster.offsetWidth * dpr));
      const h = Math.max(1, Math.round(poster.offsetHeight * dpr));
      dither.resize(w, h);
      lastKey = ''; // force a redraw into the resized buffer
    };

    const readTarget = () => {
      const vh = window.innerHeight;
      const rect = wrap.getBoundingClientRect();
      const scrollable = rect.height - vh;
      target = scrollable > 0 ? Math.min(1, Math.max(0, -rect.top / scrollable)) : 0;
    };

    let lastT = 0;
    const frame = () => {
      rafId = 0;
      if (disposed) return;
      // Time-based easing so the trail is identical on 60Hz and 120Hz displays
      // (per-frame lerp settled twice as slow on 60Hz).
      const now = performance.now();
      const dt = lastT ? Math.min(100, now - lastT) : 16.7;
      lastT = now;
      const alpha = 1 - Math.pow(1 - LERP_K, dt / 16.7);
      current += (target - current) * alpha;
      if (Math.abs(target - current) < 0.0002) current = target;

      // Upload BEFORE issuing the next seek: setProgress writes currentTime,
      // which flips the decoder into `seeking` and drops readyState — doing it
      // first discarded almost every decoded frame mid-scroll (uploads only
      // landed once scroll settled, i.e. the film visibly trailed).
      const f = scrubber.currentFrame();
      // Upload only when the decoder actually produced a new frame — the
      // texImage2D is the single most expensive op in this loop.
      if (f && f.key !== lastKey) {
        lastKey = f.key;
        uploads++;
        dither.upload(f.video, f.aspect);
        if (!painted) {
          painted = true;
          canvas.style.opacity = '1';
        }
      }
      scrubber.setProgress(current);

      for (let i = 0; i < LEGS.length; i++) {
        const el = captionRefs.current[i];
        if (!el) continue;
        const o = Math.round(captionOpacity(current, i) * 100) / 100;
        if (o === lastOpacity[i]) continue;
        lastOpacity[i] = o;
        el.style.opacity = String(o);
        el.style.pointerEvents = o > 0.5 ? 'auto' : 'none';
      }

      // Graceful handoff: fade + shrink slightly as the pin releases.
      const release = Math.max(0, (current - 0.92) / 0.08);
      poster.style.opacity = String(1 - release * 0.35);
      poster.style.transform = `scale(${1 - release * 0.04})`;

      if (hud) {
        const now = performance.now();
        rafCount++;
        if (!rafWindowStart) rafWindowStart = now;
        if (now - rafWindowStart >= 500) {
          fps = (rafCount * 1000) / (now - rafWindowStart);
          rafCount = 0;
          rafWindowStart = now;
        }
        if (now - hudAt > 100) {
          hudAt = now;
          const s = scrubber.stats();
          const gap = target - current;
          // Frames for the lerp to close the current gap to 0.5% of the range.
          const settle = Math.abs(gap) > 0.0002
            ? Math.log(0.005 / Math.abs(gap)) / Math.log(1 - LERP_K)
            : 0;
          hud.textContent =
            `raf fps    ${fps.toFixed(0)}\n` +
            `target     ${target.toFixed(4)}\n` +
            `current    ${current.toFixed(4)}\n` +
            `gap        ${gap.toFixed(4)}  (${(gap * 760).toFixed(0)} vh-units)\n` +
            `settle     ${Math.max(0, settle).toFixed(0)} frames  ~${Math.max(0, settle * 16.7).toFixed(0)} ms\n` +
            `seeks      ${s.seeks}\n` +
            `dropped    ${s.dropped}  (${((s.dropped / Math.max(1, s.seeks + s.dropped)) * 100).toFixed(0)}%)\n` +
            `seek lat   ${s.seekMs.toFixed(1)} ms avg / ${s.seekMaxMs.toFixed(0)} max\n` +
            `uploads    ${uploads}`;
        }
      }

      // Keep the loop alive until eased progress converges AND a frame painted
      // (video decode is async — a converged target can still be frame-less).
      if (current === target && painted) return;
      if (inView) rafId = requestAnimationFrame(frame);
    };

    const kick = () => {
      if (!rafId && !disposed) rafId = requestAnimationFrame(frame);
    };
    const onScroll = () => {
      readTarget();
      kick();
    };
    const onFirstGesture = () => {
      scrubber.primeAll();
      kick();
    };

    const io = new IntersectionObserver(([e]) => {
      inView = e.isIntersecting;
      if (inView) kick();
    });
    const ro = new ResizeObserver(() => {
      syncSize();
      kick();
    });

    syncSize();
    readTarget();
    current = target;
    io.observe(wrap);
    ro.observe(poster);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointerdown', onFirstGesture, { once: true, passive: true });
    window.addEventListener('touchstart', onFirstGesture, { once: true, passive: true });
    kick();

    return () => {
      disposed = true;
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointerdown', onFirstGesture);
      window.removeEventListener('touchstart', onFirstGesture);
      io.disconnect();
      ro.disconnect();
      scrubber.dispose();
      dither.dispose();
      hud?.remove();
    };
  }, []);

  const isStatic = mode === 'static';
  const setCaptionRef = (i: number) => (el: HTMLDivElement | null) => {
    captionRefs.current[i] = el;
  };

  return (
    <section
      ref={wrapRef}
      className={isStatic ? styles.wrapStatic : styles.wrap}
      aria-label="The Science Club — every scale of science"
    >
      <div className={styles.sticky}>
        <div ref={posterRef} className={styles.poster}>
          {/* Poster underlay: visible until the film's first frame paints
              (and permanently in static mode). */}
          <img
            className={styles.staticBg}
            src={STATIC_FALLBACK_SRC}
            alt=""
            aria-hidden="true"
          />
          {!isStatic && (
            <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />
          )}
          <div className={styles.scrim} aria-hidden="true" />

          {/* Caption 0: opening headline */}
          <div ref={setCaptionRef(0)} className={styles.headline}>
            <span className={styles.kicker}>For middle &amp; high school scientists</span>
            <h1 className={styles.title}>Sparking a supernova of scientific breakthroughs.</h1>
            <p className={styles.sub}>
              The Science Club is a student community exploring biology, physics, astronomy,
              AI, and everything in between — through weekly meetings, research groups, and
              national competitions.
            </p>
            <div className={styles.ctas}>
              <Button href="/groups" arrow>Explore Groups</Button>
              <Button href="/competitions" variant="outlineLight">Competitions</Button>
            </div>
            {!isStatic && <span className={styles.hint}>Scroll ↓</span>}
          </div>

          {/* Captions 1–4: scale stops */}
          {!isStatic &&
            CAPTIONS.map((c, i) =>
              c ? (
                <div key={i} ref={setCaptionRef(i)} className={styles.caption}>
                  <span className={styles.eyebrow}>{c.eyebrow}</span>
                  <p className={styles.captionTitle}>{c.title}</p>
                  <p className={styles.captionBody}>{c.body}</p>
                  <div className={styles.tags}>
                    {c.tags.map((t) => (
                      <span key={t} className={styles.tag}>{t}</span>
                    ))}
                  </div>
                </div>
              ) : null,
            )}

          {/* Caption 5: finale */}
          {!isStatic && (
            <div ref={setCaptionRef(5)} className={styles.finale}>
              <p className={styles.finaleTitle}>
                Sparking a supernova of scientific breakthroughs in the age of AI.
              </p>
              <div className={styles.tags}>
                <span className={styles.tag}>Astrophysics Club</span>
              </div>
              <div className={styles.ctas}>
                <Button href="/groups" arrow>Explore Groups</Button>
                <Button href="/competitions" variant="outlineLight">Competitions</Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
