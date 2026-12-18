import Link from "next/link";

export default function NotFound() {
  return (
    <section style={{ padding: "180px 20px 120px", textAlign: "center" }}>
      <h1>Page not found</h1>
      <p>The page you are looking for has moved or does not exist.</p>
      <p style={{ marginTop: 24 }}>
        <Link href="/" className="pill pill--green">
          Back to home
        </Link>
      </p>
    </section>
  );
}
