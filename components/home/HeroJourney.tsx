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

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const offscreen = document.createElement('canvas');
    const offctx = offscreen.getContext('2d');
    const dither = createDitherRenderer(canvas, dpr);
    if (!offctx || !dither) {
      setMode('static');
      return;
    }
    const scrubber = createFilmScrubber(LEGS, () => setMode('static'));

    let disposed = false;
    let rafId = 0;
    let inView = true;
    let target = 0;
    let current = 0;
    let painted = false; // first film frame has reached the dither canvas

    const syncSize = () => {
      const rect = poster.getBoundingClientRect();
      const w = Math.max(1, Math.round(rect.width * dpr));
      const h = Math.max(1, Math.round(rect.height * dpr));
      offscreen.width = w;
      offscreen.height = h;
      dither.resize(w, h);
    };

    const readTarget = () => {
      const vh = window.innerHeight;
      const rect = wrap.getBoundingClientRect();
      const scrollable = rect.height - vh;
      target = scrollable > 0 ? Math.min(1, Math.max(0, -rect.top / scrollable)) : 0;
    };

    const frame = () => {
      rafId = 0;
      if (disposed) return;
      current += (target - current) * LERP_K;
      if (Math.abs(target - current) < 0.0002) current = target;

      scrubber.setProgress(current);
      if (scrubber.drawCurrentFrame(offctx, offscreen.width, offscreen.height)) {
        dither.render(offscreen);
        if (!painted) {
          painted = true;
          canvas.style.opacity = '1';
        }
      }

      for (let i = 0; i < LEGS.length; i++) {
        const el = captionRefs.current[i];
        if (!el) continue;
        const o = captionOpacity(current, i);
        el.style.opacity = String(o);
        el.style.pointerEvents = o > 0.5 ? 'auto' : 'none';
      }

      // Graceful handoff: fade + shrink slightly as the pin releases.
      const release = Math.max(0, (current - 0.92) / 0.08);
      poster.style.opacity = String(1 - release * 0.35);
      poster.style.transform = `scale(${1 - release * 0.04})`;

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
