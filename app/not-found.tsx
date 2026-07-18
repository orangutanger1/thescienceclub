import Button from '@/components/Button';

export default function NotFound() {
  return (
    <main className="container section" style={{ textAlign: 'center', paddingBlock: 120 }}>
      <span className="kicker">404</span>
      <h1>Lost in space.</h1>
      <p className="muted">That page doesn&apos;t exist.</p>
      <div style={{ marginTop: 24 }}>
        <Button href="/" arrow>Back home</Button>
      </div>
    </main>
  );
}
