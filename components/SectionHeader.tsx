type Props = { title: string; intro?: string; light?: boolean };

export default function SectionHeader({ title, intro, light }: Props) {
  return (
    <header style={{ maxWidth: 720, marginBottom: 48 }}>
      <h2>{title}</h2>
      {intro && (
        <p className="muted" style={{ fontSize: '1.05rem', marginBottom: 0, color: light ? undefined : undefined }}>
          {intro}
        </p>
      )}
    </header>
  );
}
