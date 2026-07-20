import Link from 'next/link';
import styles from './Button.module.css';

type Props = {
  href: string;
  variant?: 'solid' | 'outline' | 'outlineLight';
  size?: 'md' | 'sm';
  arrow?: boolean;
  children: React.ReactNode;
};

export default function Button({ href, variant = 'solid', size = 'md', arrow = false, children }: Props) {
  const external = /^(https?:|mailto:)/.test(href);
  const cls = `${styles.btn} ${styles[variant]}${size === 'sm' ? ` ${styles.sm}` : ''}`;
  const inner = (
    <>
      {children}
      {arrow && <span className={styles.arrow} aria-hidden="true">→</span>}
    </>
  );
  return external ? (
    <a className={cls} href={href} target="_blank" rel="noopener noreferrer">{inner}</a>
  ) : (
    <Link className={cls} href={href}>{inner}</Link>
  );
}
