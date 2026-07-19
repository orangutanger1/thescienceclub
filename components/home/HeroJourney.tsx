'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import Button from '@/components/Button';
import styles from './HeroJourney.module.css';
import { HERO_SCENES, STATIC_FALLBACK_SRC } from './heroScenes';
import {
  progressToZ,
  layerScale,
  layerOpacity,
  headlineOpacity,
  captionOpacity,
  finaleOpacity,
  ZOOM_STEP,
} from './heroTimeline';
import { createDitherRenderer, type DitherRenderer } from './ditherRenderer';

const INK = '#10192e';

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`hero image failed: ${src}`));
    img.src = src;
  });
}

export default function HeroJourney() {
  const [mode, setMode] = useState<'journey' | 'static'>('journey');
  const wrapRef = useRef<HTMLElement>(null);
  const posterRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const headlineRef = useRef<HTMLDivElement>(null);
  const finaleRef = useRef<HTMLDivElement>(null);
  const captionRefs = useRef<(HTMLAnchorElement | null)[]>([]);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setMode('static');
      return;
    }

    const wrap = wrapRef.current;
    const poster = posterRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !poster || !canvas) return;

    let disposed = false;
    let renderer: DitherRenderer | null = null;
    let rafId = 0;
    let inView = true;
    let lastZ = -1;
    let images: HTMLImageElement[] = [];

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const scene = document.createElement('canvas');
    const ctx = scene.getContext('2d', { alpha: false });
    if (!ctx) {
      setMode('static');
      return;
    }

    let stageW = 0;
    let stageH = 0;
    const syncSize = () => {
      const rect = poster.getBoundingClientRect();
      stageW = Math.max(1, Math.round(rect.width * dpr));
      stageH = Math.max(1, Math.round(rect.height * dpr));
      scene.width = stageW;
      scene.height = stageH;
      renderer?.resize(stageW, stageH);
      lastZ = -1; // force redraw
    };

    const composite = (z: number) => {
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      ctx.fillStyle = INK;
      ctx.fillRect(0, 0, stageW, stageH);
      ctx.globalCompositeOperation = 'screen';
      const base = Math.max(stageW, stageH) * 1.06;
      for (let i = 0; i < images.length; i++) {
        const o = layerOpacity(i, z);
        if (o <= 0.01) continue;
        const s = layerScale(i, z);
        if (s > ZOOM_STEP * 1.25 || s < 0.04) continue;
        const img = images[i];
        const d = base * s;
        // cover a d×d square while preserving the image's aspect ratio
        const dw = d * Math.max(1, img.naturalWidth / img.naturalHeight);
        const dh = d * Math.max(1, img.naturalHeight / img.naturalWidth);
        ctx.globalAlpha = o;
        ctx.drawImage(img, (stageW - dw) / 2, (stageH - dh) / 2, dw, dh);
      }
    };

    const setOpacity = (el: HTMLElement | null, o: number) => {
      if (!el) return;
      el.style.opacity = String(o);
      el.style.pointerEvents = o > 0.05 ? 'auto' : 'none';
    };

    const frame = () => {
      rafId = 0;
      if (disposed || !renderer) return;
      const vh = window.innerHeight;
      const rect = wrap.getBoundingClientRect();
      const scrollable = rect.height - vh;
      const progress = scrollable > 0 ? -rect.top / scrollable : 0;
      const z = progressToZ(progress);
      if (z !== lastZ) {
        lastZ = z;
        composite(z);
        renderer.render(scene);
        setOpacity(headlineRef.current, headlineOpacity(z));
        setOpacity(finaleRef.current, finaleOpacity(z));
        for (let i = 0; i < HERO_SCENES.length; i++) {
          const el = captionRefs.current[i];
          if (el) setOpacity(el, captionOpacity(i, z));
        }
      }
      if (inView) rafId = requestAnimationFrame(frame);
    };

    const kick = () => {
      if (!rafId && !disposed && renderer) rafId = requestAnimationFrame(frame);
    };

    const io = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      if (inView) kick();
    });
    const ro = new ResizeObserver(() => {
      if (!renderer) return;
      syncSize();
      kick();
    });

    Promise.all(HERO_SCENES.map((s) => loadImage(s.src)))
      .then((loaded) => {
        if (disposed) return;
        images = loaded;
        renderer = createDitherRenderer(canvas, dpr);
        if (!renderer) {
          setMode('static');
          return;
        }
        syncSize();
        io.observe(wrap);
        ro.observe(poster);
        kick();
      })
      .catch(() => {
        if (!disposed) setMode('static');
      });

    return () => {
      disposed = true;
      if (rafId) cancelAnimationFrame(rafId);
      io.disconnect();
      ro.disconnect();
      renderer?.dispose();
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
            <img
              className={styles.staticBg}
              src={STATIC_FALLBACK_SRC}
              alt=""
              aria-hidden="true"
            />
          ) : (
            <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />
          )}
          <div className={styles.scrim} aria-hidden="true" />

          <div ref={headlineRef} className={styles.headline}>
            <span className={styles.kicker}>
              For middle &amp; high school scientists
            </span>
            <h1 className={styles.title}>
              Sparking a supernova of scientific breakthroughs.
            </h1>
            <p className={styles.sub}>
              The Science Club is a student community exploring biology,
              physics, astronomy, AI, and everything in between — through
              weekly meetings, research groups, and national competitions.
            </p>
            <div className={styles.ctas}>
              <Button href="/groups" arrow>Explore Groups</Button>
              <Button href="/competitions" variant="outlineLight">
                National Astro Bowl
              </Button>
            </div>
            {!isStatic && <span className={styles.cornerMarker}>10⁻¹⁰ m</span>}
            {!isStatic && <span className={styles.hint}>Scroll ↓</span>}
          </div>

          {!isStatic &&
            HERO_SCENES.map(
              (s, i) =>
                s.statement && (
                  <Link
                    key={s.id}
                    href="/groups"
                    className={styles.caption}
                    ref={(el) => {
                      captionRefs.current[i] = el;
                    }}
                  >
                    <span className={styles.marker}>{s.marker}</span>
                    <span className={styles.statement}>{s.statement}</span>
                    <span className={styles.groups}>{s.groups}</span>
                  </Link>
                ),
            )}

          {!isStatic && (
            <div ref={finaleRef} className={styles.finale}>
              <p className={styles.finaleTitle}>
                Sparking a supernova of scientific breakthroughs in the age of
                AI.
              </p>
              <div className={styles.ctas}>
                <Button href="/groups" arrow>Explore Groups</Button>
                <Button href="/competitions" variant="outlineLight">
                  National Astro Bowl
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
