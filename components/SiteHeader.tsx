"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { nav } from "@/lib/site";

export function SiteHeader() {
  const pathname = usePathname();
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);

  // header background after scrolling
  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 30);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // mobile menu state lives on <body> so the existing CSS (.menu-open) applies
  useEffect(() => {
    document.body.classList.toggle("menu-open", open);
  }, [open]);
  useEffect(() => setOpen(false), [pathname]);

  const isOn = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  const links = nav.map((l) => (
    <Link key={l.href} href={l.href} className={isOn(l.href) ? "on" : undefined} aria-current={isOn(l.href) ? "page" : undefined}>
      {l.label}
    </Link>
  ));
  const cta = pathname === "/book" ? "#buy" : "/book#buy";

  return (
    <>
      <header className={solid ? "hdr solid" : "hdr"}>
        <div className="hdr__in">
          <Link href="/" className="brand" aria-label="Dr. Palema Cook home">
            <img className="brand__logo" src="/images/logo-mark.png" alt="" width={500} height={400} />
            <span className="brand__txt">
              <strong>Dr. Palema Cook</strong>
              <small>Think Big &amp; Live Abundantly</small>
            </span>
          </Link>
          <nav className="nav" aria-label="Main">
            {links}
          </nav>
          <a href={cta} className="pill pill--green hdr__cta">
            <svg><use href="#i-cart" /></svg> Buy the Book
          </a>
          <button className="burger" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen(!open)}>
            <span></span>
            <span></span>
            <span></span>
          </button>
        </div>
      </header>
      <div className="mnav" aria-hidden={!open}>
        {links}
        <a href={cta} className="pill pill--green" onClick={() => setOpen(false)}>
          <svg><use href="#i-cart" /></svg> Buy the Book
        </a>
      </div>
    </>
  );
}
