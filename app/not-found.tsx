import Link from "next/link";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { Sprite } from "@/components/Sprite";

export default function NotFound() {
  return (
    <>
      <Sprite />
      <SiteHeader />
      <main>
        <section style={{ padding: "180px 20px 120px", textAlign: "center" }}>
          <h1>Page not found</h1>
          <p>The page you are looking for has moved or does not exist.</p>
          <p style={{ marginTop: 24 }}>
            <Link href="/" className="pill pill--green">
              Back to home
            </Link>
          </p>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
