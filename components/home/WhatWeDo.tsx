import Reveal from '@/components/Reveal';
import styles from './WhatWeDo.module.css';

export default function WhatWeDo() {
  return (
    <section className={`container section`}>
      <Reveal>
        <div className={styles.grid}>
          <div>
            <span className="kicker">What we do</span>
            <h2>Real science, run by students.</h2>
            <p className="muted">
              Members meet online every week to dig into important scientific
              concepts and developments — then put them to work through
              research groups, competitions, writing, and video.
            </p>
            <p className={styles.meet}>
              <strong>Weekly meetings:</strong> Saturdays, 8:00 pm Pacific —
              open to middle and high school students everywhere.
            </p>
          </div>
          <img src="/images/about.jpg" alt="Club members during a meeting" />
        </div>
      </Reveal>
    </section>
  );
}
