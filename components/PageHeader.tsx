type Props = { kicker: string; title: string; intro?: string };

export default function PageHeader({ kicker, title, intro }: Props) {
  return (
    <header className="container" style={{ paddingTop: 96, maxWidth: 'var(--container)' }}>
      <div style={{ maxWidth: 760 }}>
        <span className="kicker">{kicker}</span>
        <h1>{title}</h1>
        {intro && <p className="muted" style={{ fontSize: '1.1rem' }}>{intro}</p>}
      </div>
    </header>
  );
}
