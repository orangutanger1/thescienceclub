import Button from '@/components/Button';
import { astroBowl } from '@/data/competitions';
import styles from './AstroBowlBand.module.css';

export default function AstroBowlBand() {
  return (
    <section className={`band section ${styles.band}`} style={{ marginBottom: 0 }}>
      <div className={`container ${styles.grid}`}>
        <div>
          <span className="kicker">Flagship competition</span>
          <h2>{astroBowl.name}</h2>
          <p className="muted">{astroBowl.pitch}</p>
          <ul className={styles.subjects}>
            {astroBowl.subjects.map((s) => <li key={s}>{s}</li>)}
          </ul>
          <Button href="/competitions" variant="outlineLight" arrow>
            Competition details
          </Button>
        </div>
        <div>
          <h3 style={{ color: '#8fa8ff', textTransform: 'uppercase', fontSize: '0.82rem', letterSpacing: '0.12em' }}>
            Regionals
          </h3>
          <ul className={styles.eventList}>
            {astroBowl.events.map((e) => (
              <li key={e.name}>
                <span>{e.name} — {e.city}</span>
                <span className={styles.status}>{e.status === 'tba' ? 'TBA' : e.date}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
