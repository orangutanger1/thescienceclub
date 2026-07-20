'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { groups } from '@/data/groups';
import Button from '@/components/Button';
import styles from './ClubsOrbit.module.css';

const PERIOD_MS = 32_000; // one full revolution
// Ellipse geometry - keep in sync with --rx/--ry/--tilt in the CSS module.
const RX = 430;
const RY = 225;
const TILT_DEG = -12;
// Screen-space y of a node is rx·cosα·sin(tilt) + ry·sinα·cos(tilt)
// = R·cos(α − φ) with φ = atan2(ry·cos t, rx·sin t); minimal (topmost)
// at α = φ + 180°.
const T = (TILT_DEG * Math.PI) / 180;
const TOP_DEG =
  (Math.atan2(RY * Math.cos(T), RX * Math.sin(T)) * 180) / Math.PI + 180;

export default function ClubsOrbit() {
  const [hovered, setHovered] = useState<string | null>(null);
  const [topIdx, setTopIdx] = useState(0);
  const ringRef = useRef<HTMLDivElement>(null);
  const angleRef = useRef(0);
  const n = groups.length;

  // One clock drives everything: node positions (via --a) and which club
  // is at the top of the ellipse. Hover freezes the clock.
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const step = 360 / n;

    if (reduced.matches) {
      // Static orbit; just cycle the center text.
      const id = setInterval(() => setTopIdx((i) => (i + 1) % n), 2500);
      return () => clearInterval(id);
    }

    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = now - last;
      last = now;
      angleRef.current = (angleRef.current + (dt / PERIOD_MS) * 360) % 360;
      ringRef.current?.style.setProperty('--a', `${angleRef.current}deg`);
      // node i sits at (a + i*step); find the one nearest TOP_DEG
      const idx =
        ((Math.round((TOP_DEG - angleRef.current) / step) % n) + n) % n;
      setTopIdx((prev) => (prev === idx ? prev : idx));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [n]);

  const current = hovered
    ? groups.find((g) => g.slug === hovered)!
    : groups[topIdx];

  return (
    <section className={`container section ${styles.wrap}`}>
      <div className={styles.orbit} style={{ ['--n' as string]: n }}>
        <div ref={ringRef} className={styles.ring}>
          {groups.map((g, i) => {
            const href = g.url ?? '/groups';
            const external = Boolean(g.url);
            return (
              <Link
                key={g.slug}
                href={href}
                target={external ? '_blank' : undefined}
                rel={external ? 'noreferrer' : undefined}
                className={styles.node}
                data-active={current.slug === g.slug ? 'true' : 'false'}
                style={{ ['--i' as string]: i }}
                onMouseEnter={() => setHovered(g.slug)}
                onMouseLeave={() => setHovered(null)}
                onFocus={() => setHovered(g.slug)}
                onBlur={() => setHovered(null)}
                aria-label={g.name}
              >
                <img className={styles.logo} src={g.logo} alt="" />
              </Link>
            );
          })}
        </div>

        <div className={styles.center} aria-live="polite">
          <span className={styles.lead}>Hosting</span>
          <div className={styles.nameBox}>
            <span key={current.slug} className={styles.clubName}>
              {current.name}
            </span>
          </div>
          <Button href="/groups" variant="outline" size="sm" arrow>
            See all groups
          </Button>
        </div>
      </div>
    </section>
  );
}
