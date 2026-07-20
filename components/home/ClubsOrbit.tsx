'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { groups } from '@/data/groups';
import styles from './ClubsOrbit.module.css';

const CYCLE_MS = 2500;

export default function ClubsOrbit() {
  const [hovered, setHovered] = useState<string | null>(null);
  const [cycled, setCycled] = useState(0);
  const n = groups.length;

  // Idle: auto-cycle the statement through every club. Hover locks it.
  useEffect(() => {
    if (hovered) return;
    const id = setInterval(() => setCycled((c) => (c + 1) % n), CYCLE_MS);
    return () => clearInterval(id);
  }, [hovered, n]);

  const current = hovered
    ? groups.find((g) => g.slug === hovered)!
    : groups[cycled];

  return (
    <section className={`container section ${styles.wrap}`}>
      <div
        className={styles.orbit}
        style={{ ['--n' as string]: n }}
        data-paused={hovered ? 'true' : 'false'}
      >
        <div className={styles.ring}>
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

        <Link href="/groups" className={styles.center} aria-live="polite">
          <span className={styles.lead}>Hosting</span>
          <span key={current.slug} className={styles.clubName}>
            {current.name}
          </span>
          <span className={styles.centerArrow} aria-hidden="true">→</span>
        </Link>
      </div>
    </section>
  );
}
