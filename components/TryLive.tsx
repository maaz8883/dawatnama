"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import GuestDemo from "@/components/experience/GuestDemo";
import type { Design } from "@/lib/designs";
import { formatPrice } from "@/lib/site";

/** "Try it live" button: opens the design on a phone, playing by itself until touched. */
export default function TryLive({ design, className = "btn btn-ghost", label = "Try it live" }: { design: Design; className?: string; label?: string }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <button type="button" className={className} onClick={() => setOpen(true)}>
        {label}
      </button>
      {open && (
        <div className="modal" role="dialog" aria-modal="true" aria-label={`${design.name} live preview`} onClick={() => setOpen(false)}>
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setOpen(false)} aria-label="Close">
              ×
            </button>
            <div className="modal-phone">
              <GuestDemo designs={[design]} />
            </div>
            <div className="modal-info">
              <p className="eyebrow">{design.tier} design</p>
              <h2>{design.name}</h2>
              <p className="muted">{design.summary}</p>
              <p className="price">
                <strong>{formatPrice(design.price)}</strong> {design.originalPrice > design.price && <s>{formatPrice(design.originalPrice)}</s>}
              </p>
              <div className="cta-row">
                <Link className="btn" href={`/designs/${design.slug}`}>
                  Use this design
                </Link>
              </div>
              <ul className="modal-tips">
                <li>Press and hold the seal to open</li>
                <li>Scroll for events, directions and the countdown</li>
                <li>Exactly what your guests will see</li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
