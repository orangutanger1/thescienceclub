import Button from '@/components/Button';
import styles from './Hero.module.css';

export default function Hero() {
  return (
    <section className={styles.hero}>
      <img
        className={styles.bg}
        src="/images/hero.jpg"
        alt="Science Club members at a club event"
      />
      <div className={styles.scrim} aria-hidden="true" />
      <div className={`container ${styles.inner}`}>
        <span className="kicker">For middle &amp; high school scientists</span>
        <h1>Sparking a supernova of scientific breakthroughs.</h1>
        <p className={`muted ${styles.sub}`}>
          The Science Club is a student community exploring biology, physics,
          astronomy, AI, and everything in between — through weekly meetings,
          research groups, and national competitions.
        </p>
        <div className={styles.ctas}>
          <Button href="/groups" arrow>Explore Groups</Button>
          <Button href="/competitions" variant="outline">National Astro Bowl</Button>
        </div>
      </div>
    </section>
  );
}
