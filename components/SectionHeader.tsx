type Props = { kicker: string; title: string; intro?: string; light?: boolean };

export default function SectionHeader({ kicker, title, intro, light }: Props) {
  return (
    <header style={{ maxWidth: 720, marginBottom: 48 }}>
      <span className="kicker">{kicker}</span>
      <h2>{title}</h2>
      {intro && (
        <p className="muted" style={{ fontSize: '1.05rem', marginBottom: 0, color: light ? undefined : undefined }}>
          {intro}
        </p>
      )}
    </header>
  );
}
