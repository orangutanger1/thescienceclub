'use client';

import Link from 'next/link';
import { useState } from 'react';
import Button from './Button';
import { site } from '@/data/site';
import styles from './Nav.module.css';

const LINKS = [
  ['Groups', '/groups'],
  ['Competitions', '/competitions'],
  ['Media', '/media'],
  ['Officers', '/officers'],
  ['About', '/about'],
] as const;

export default function Nav() {
  const [open, setOpen] = useState(false);
  return (
    <nav className={styles.nav}>
      <div className={`container ${styles.inner}`}>
        <Link href="/" className={styles.brand}>
          <img src="/images/logo.png" alt="" />
          The Science Club
        </Link>
        <ul className={`${styles.links} ${open ? styles.open : ''}`}>
          {LINKS.map(([label, href]) => (
            <li key={href}>
              <Link href={href} onClick={() => setOpen(false)}>{label}</Link>
            </li>
          ))}
        </ul>
        <div className={styles.joinWrap}>
          <Button href={site.joinUrl} size="sm">Join</Button>
          <button
            className={styles.burger}
            aria-expanded={open}
            aria-label="Toggle navigation"
            onClick={() => setOpen(!open)}
          >
            ☰
          </button>
        </div>
      </div>
    </nav>
  );
}
