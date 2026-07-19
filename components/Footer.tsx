import Link from 'next/link';
import { site } from '@/data/site';
import styles from './Footer.module.css';

export default function Footer() {
  return (
    <footer className={`band ${styles.footer}`}>
      <div className="container">
        <div className={styles.grid}>
          <div>
            <h3>The Science Club</h3>
            <p style={{ maxWidth: 320, color: 'rgb(199, 199, 199)', fontSize: '0.9rem' }}>{site.tagline}</p>
          </div>
          <div>
            <h3>Explore</h3>
            <ul>
              <li><Link href="/groups">Research Groups</Link></li>
              <li><Link href="/competitions">Competitions</Link></li>
              <li><Link href="/media">Media</Link></li>
            </ul>
          </div>
          <div>
            <h3>Club</h3>
            <ul>
              <li><Link href="/officers">Officers</Link></li>
              <li><Link href="/about">About & Join</Link></li>
              <li><a href={site.youtubeUrl} target="_blank" rel="noopener noreferrer">YouTube</a></li>
            </ul>
          </div>
        </div>
        <p className={styles.legal}>© {new Date().getFullYear()} The Science Club.</p>
      </div>
    </footer>
  );
}
