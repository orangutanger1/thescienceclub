import Button from '@/components/Button';
import Reveal from '@/components/Reveal';
import { site } from '@/data/site';
import styles from './JoinCta.module.css';

export default function JoinCta() {
  return (
    <section className={`container section ${styles.wrap}`}>
      <Reveal>
        <span className="kicker">Join us</span>
        <h2>Your breakthrough starts on a Saturday night.</h2>
        <p className="muted">
          Open to middle and high school students everywhere. Show up curious.
        </p>
        <div className={styles.btn}>
          <Button href={site.joinUrl} arrow>Join The Science Club</Button>
        </div>
      </Reveal>
    </section>
  );
}
