import type { Metadata } from 'next';
import Button from '@/components/Button';
import PageHeader from '@/components/PageHeader';
import { site } from '@/data/site';
import styles from './about.module.css';

export const metadata: Metadata = {
  title: 'About & Join — The Science Club',
  description: 'What The Science Club is, how weekly meetings work, and how to join.',
};

export default function AboutPage() {
  return (
    <main>
      <PageHeader
        kicker="About"
        title="A club for the scientifically obsessed."
        intro={site.tagline}
      />
      <div className="container">
        <p style={{ maxWidth: 720 }}>
          The Science Club welcomes middle and high school students passionate
          about biology, chemistry, physics, astronomy, earth science,
          environmental science, computer science, engineering, medicine, and
          AI. Members discuss important scientific concepts and developments
          each week, then put ideas into practice through research groups,
          competitions, writing, and video.
        </p>
        <div className={`hairgrid ${styles.facts}`}>
          <div className="haircell">
            <h3>When we meet</h3>
            <p>Every Saturday, 8:00 pm Pacific, online.</p>
          </div>
          <div className="haircell">
            <h3>Who can join</h3>
            <p>Any middle or high school student, anywhere.</p>
          </div>
          <div className="haircell">
            <h3>What it costs</h3>
            <p>Nothing — just curiosity and a Saturday evening.</p>
          </div>
        </div>
      </div>
      <section className={`band ${styles.joinBand}`}>
        <div className="container">
          <span className="kicker">Ready?</span>
          <h2>Join the next meeting.</h2>
          <div style={{ marginTop: 24 }}>
            <Button href={site.joinUrl} arrow>Join The Science Club</Button>
          </div>
          {site.email && (
            <p className="muted" style={{ marginTop: 24, marginBottom: 0 }}>
              Questions? <a href={`mailto:${site.email}`} style={{ color: '#8fa8ff' }}>{site.email}</a>
            </p>
          )}
        </div>
      </section>
    </main>
  );
}
