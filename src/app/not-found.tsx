import { Button } from "@/components/Button";

export default function NotFound() {
  return (
    <section style={{ paddingBlock: "clamp(4rem, 10vw, 8rem)" }}>
      <div className="container" style={{ maxWidth: "44rem", textAlign: "center", display: "grid", gap: "1.25rem", justifyItems: "center" }}>
        <p className="eyebrow">Page not found</p>
        <h1 style={{ fontSize: "clamp(2.2rem, 5vw, 3.4rem)" }}>We couldn’t find that page.</h1>
        <p style={{ color: "var(--color-text-muted)" }}>The link may be old or mistyped. You can begin again from one of these places.</p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", justifyContent: "center" }}>
          <Button href="/start" arrow>
            Start Here
          </Button>
          <Button href="/" variant="secondary">
            Home
          </Button>
        </div>
      </div>
    </section>
  );
}
