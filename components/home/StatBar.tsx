import { groups } from '@/data/groups';
import { officers } from '@/data/officers';
import styles from './StatBar.module.css';

const STATS = [
  [String(groups.length), 'Research Groups'],
  ['Weekly', 'Saturday Meetings'],
  ['4+', 'Competitions'],
  [String(officers.length), 'Student Officers'],
] as const;

export default function StatBar() {
  return (
    <div className="container" style={{ marginTop: 0 }}>
      <dl className={`hairgrid ${styles.grid}`} style={{ margin: 0 }}>
        {STATS.map(([num, label]) => (
          <div key={label} className={`haircell ${styles.cell}`}>
            <dt className={`${styles.label}`}>{label}</dt>
            <dd className={styles.num} style={{ margin: 0 }}>{num}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
