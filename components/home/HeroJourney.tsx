'use client';

import { useEffect, useRef, useState } from 'react';
import Button from '@/components/Button';
import styles from './HeroJourney.module.css';
import { STATIC_FALLBACK_SRC } from './heroParticles';
import {
  progressToCameraZ,
  headlineOpacity,
  finaleOpacity,
  LERP_K,
} from './heroTimeline';
import { createParticleRenderer, type ParticleRenderer } from './particleRenderer';
import { createDitherRenderer, type DitherRenderer } from './ditherRenderer';

export default function HeroJourney() {
  const [mode, setMode] = useState<'journey' | 'static'>('journey');
  const wrapRef = useRef<HTMLElement>(null);
  const posterRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const headlineRef = useRef<HTMLDivElement>(null);
  const finaleRef = useRef<HTMLDivElement>(null);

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

    const particles = createParticleRenderer(offscreen, dpr);
    const dither = createDitherRenderer(canvas, dpr);
    if (!particles || !dither) {
      setMode('static');
      return;
    }

    let disposed = false;
    let rafId = 0;
    let inView = true;
    let target = 0; // target scroll progress 0..1
    let current = 0; // eased progress

    const syncSize = () => {
      const rect = poster.getBoundingClientRect();
      const w = Math.max(1, Math.round(rect.width * dpr));
      const h = Math.max(1, Math.round(rect.height * dpr));
      offscreen.width = w;
      offscreen.height = h;
      particles.resize(w, h);
      dither.resize(w, h);
    };

    const setOpacity = (el: HTMLElement | null, o: number) => {
      if (!el) return;
      el.style.opacity = String(o);
      el.style.pointerEvents = o > 0.05 ? 'auto' : 'none';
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
      // Ease current toward target (deceleration = the scale.com feel).
      current += (target - current) * LERP_K;
      if (Math.abs(target - current) < 0.0002) current = target;

      particles.render(progressToCameraZ(current));
      dither.render(offscreen);
      setOpacity(headlineRef.current, headlineOpacity(current));
      setOpacity(finaleRef.current, finaleOpacity(current));

      // Graceful handoff: fade + slightly shrink the poster as the pin releases.
      const release = Math.max(0, (current - 0.92) / 0.08);
      poster.style.opacity = String(1 - release * 0.35);
      poster.style.transform = `scale(${1 - release * 0.04})`;

      // Idle at rest: once fully converged to target, stop rescheduling RAF
      // (the frame above still rendered, so the initial mount paints fine —
      // current is pre-set equal to target before the first kick()).
      // onScroll/ResizeObserver call kick() to restart the loop on demand.
      if (current === target) return;
      if (inView) rafId = requestAnimationFrame(frame);
    };

    const kick = () => {
      if (!rafId && !disposed) rafId = requestAnimationFrame(frame);
    };
    const onScroll = () => {
      readTarget();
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
    kick();

    return () => {
      disposed = true;
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      io.disconnect();
      ro.disconnect();
      particles.dispose();
      dither.dispose();
    };
  }, []);

  const isStatic = mode === 'static';

  return (
    <section
      ref={wrapRef}
      className={isStatic ? styles.wrapStatic : styles.wrap}
      aria-label="The Science Club — every scale of science"
    >
      <div className={styles.sticky}>
        <div ref={posterRef} className={styles.poster}>
          {isStatic ? (
            <img className={styles.staticBg} src={STATIC_FALLBACK_SRC} alt="" aria-hidden="true" />
          ) : (
            <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />
          )}
          <div className={styles.scrim} aria-hidden="true" />

          <div ref={headlineRef} className={styles.headline}>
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

          {!isStatic && (
            <div ref={finaleRef} className={styles.finale}>
              <p className={styles.finaleTitle}>
                Sparking a supernova of scientific breakthroughs in the age of AI.
              </p>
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
