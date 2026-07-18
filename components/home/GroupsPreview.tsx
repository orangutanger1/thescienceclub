import Link from 'next/link';
import Button from '@/components/Button';
import Reveal from '@/components/Reveal';
import SectionHeader from '@/components/SectionHeader';
import { groups } from '@/data/groups';
import styles from './GroupsPreview.module.css';

export default function GroupsPreview() {
  return (
    <section className="container section">
      <Reveal>
        <SectionHeader
          kicker="Research Groups"
          title="Twelve teams. One mission."
          intro="Student-led groups affiliated with the club, each digging deep into its own corner of science."
        />
        <div className={`hairgrid ${styles.grid}`}>
          {groups.slice(0, 6).map((g) => (
            <Link key={g.slug} href="/groups" className={`haircell ${styles.cell}`}>
              <img className={styles.logo} src={g.logo} alt="" />
              <h3>{g.name}</h3>
              <p className="muted">{g.tagline}</p>
              <span className={styles.arrow} aria-hidden="true">→</span>
            </Link>
          ))}
        </div>
        <div className={styles.more}>
          <Button href="/groups" variant="outline" arrow>View all {groups.length} groups</Button>
        </div>
      </Reveal>
    </section>
  );
}
