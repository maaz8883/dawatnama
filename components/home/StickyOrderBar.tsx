"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { formatPrice } from "@/lib/site";

/** Phones only: once the banner is scrolled past, a slim bar keeps "choose a design" one tap away. */
export default function StickyOrderBar({ from }: { from: number }) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    let endInView = false;
    const update = () => {
      const on = window.scrollY > window.innerHeight * 0.9 && !endInView;
      setShow(on);
      document.body.classList.toggle("bar-on", on);
    };
    // Hide again near the end of the page, where the order section and footer already have buttons.
    const io = new IntersectionObserver((es) => {
      endInView = es.some((e) => e.isIntersecting);
      update();
    });
    const ends = [document.getElementById("order"), document.querySelector(".site-footer")].filter(Boolean) as Element[];
    ends.forEach((el) => io.observe(el));
    window.addEventListener("scroll", update, { passive: true });
    update();
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", update);
      document.body.classList.remove("bar-on");
    };
  }, []);

  return (
    <div className={`sob ${show ? "on" : ""}`} aria-hidden={!show}>
      <div>
        <b>Try any design free</b>
        <small>Pay only when you love it · from {formatPrice(from)}</small>
      </div>
      <Link className="sob-btn" href="/designs" tabIndex={show ? 0 : -1}>
        Choose a design
      </Link>
    </div>
  );
}
