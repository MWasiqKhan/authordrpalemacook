"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

// Same behaviour as ../ui/js/main.js: hero entrance, reveal on scroll, leaf fade, reviews slider, book tilt.
// Re-runs on every route change because the page content is swapped without a reload.
export function Effects() {
  const pathname = usePathname();

  useEffect(() => {
    const t = setTimeout(() => document.body.classList.add("is-loaded"), 60);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const hasIO = "IntersectionObserver" in window && !reduce;
    const cleanups: (() => void)[] = [];

    // Reveal on scroll
    const items = document.querySelectorAll<HTMLElement>(".rv");
    if (hasIO) {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((e) => {
            if (e.isIntersecting) {
              e.target.classList.add("in");
              io.unobserve(e.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: "0px 0px -40px 0px" },
      );
      items.forEach((el) => {
        const siblings = el.parentElement ? Array.from(el.parentElement.children) : [];
        el.style.transitionDelay = Math.min(siblings.indexOf(el), 4) * 0.1 + "s";
        io.observe(el);
      });
      cleanups.push(() => io.disconnect());
    } else {
      items.forEach((el) => el.classList.add("in"));
    }

    // Leaf branches fade in while on screen and out again when they leave
    const leaves = document.querySelectorAll(".leaves");
    if (hasIO) {
      const lio = new IntersectionObserver(
        (entries) => entries.forEach((e) => e.target.classList.toggle("lf-in", e.isIntersecting)),
        { threshold: 0.2 },
      );
      leaves.forEach((el) => lio.observe(el));
      cleanups.push(() => lio.disconnect());
    } else {
      leaves.forEach((el) => el.classList.add("lf-in"));
    }

    // Fading reviews slider
    const tst = document.querySelector<HTMLElement>("[data-tst]");
    if (tst) {
      const slides = tst.querySelectorAll(".tst__item");
      let i = 0;
      let timer: ReturnType<typeof setInterval> | undefined;
      const go = (n: number) => {
        slides[i].classList.remove("is-on");
        i = (n + slides.length) % slides.length;
        slides[i].classList.add("is-on");
      };
      const stop = () => clearInterval(timer);
      const restart = () => {
        if (reduce) return;
        stop();
        timer = setInterval(() => go(i + 1), 7000);
      };
      const offs = [-1, 1].map((dir) => {
        const b = tst.querySelector(`[data-dir="${dir}"]`);
        const on = () => {
          go(i + dir);
          restart();
        };
        b?.addEventListener("click", on);
        return () => b?.removeEventListener("click", on);
      });
      tst.addEventListener("mouseenter", stop);
      tst.addEventListener("mouseleave", restart);
      restart();
      cleanups.push(() => {
        stop();
        offs.forEach((off) => off());
        tst.removeEventListener("mouseenter", stop);
        tst.removeEventListener("mouseleave", restart);
      });
    }

    // 3D tilt on the big book (book page)
    const tilt = document.querySelector<HTMLElement>("[data-tilt]");
    if (tilt && !reduce && window.matchMedia("(hover: hover)").matches) {
      const move = (e: MouseEvent) => {
        const r = tilt.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        tilt.style.transform = `rotateY(${x * 20}deg) rotateX(${-y * 12}deg)`;
      };
      const leave = () => {
        tilt.style.transform = "";
      };
      tilt.addEventListener("mousemove", move);
      tilt.addEventListener("mouseleave", leave);
      cleanups.push(() => {
        tilt.removeEventListener("mousemove", move);
        tilt.removeEventListener("mouseleave", leave);
      });
    }

    return () => cleanups.forEach((c) => c());
  }, [pathname]);

  return null;
}
