'use client';

import Link from 'next/link';
import { useState } from 'react';
import { groups } from '@/data/groups';
import styles from './ClubsOrbit.module.css';

export default function ClubsOrbit() {
  const [hovered, setHovered] = useState<string | null>(null);
  const n = groups.length;

  return (
    <section className={`container section ${styles.wrap}`}>
      <span className="kicker">Research Groups</span>
      <h2 className={styles.heading}>Twelve teams. One mission.</h2>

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
                style={{ ['--i' as string]: i }}
                onMouseEnter={() => setHovered(g.slug)}
                onMouseLeave={() => setHovered(null)}
                aria-label={g.name}
              >
                <img className={styles.logo} src={g.logo} alt="" />
                <span
                  className={styles.label}
                  data-show={hovered === g.slug ? 'true' : 'false'}
                >
                  {g.name}
                </span>
              </Link>
            );
          })}
        </div>

        <Link href="/groups" className={styles.center}>
          Explore Groups <span aria-hidden="true">→</span>
        </Link>
      </div>
    </section>
  );
}
