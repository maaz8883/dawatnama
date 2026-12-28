"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import CardScreen from "@/components/cards/CardScreen";
import PhoneFrame from "@/components/experience/PhoneFrame";
import type { Card } from "@/lib/card-types";
import { formatPrice } from "@/lib/site";

/** "Preview" button: opens the card running on a phone, with the sound and every touch working. */
export default function CardPreview({ card, className = "btn btn-ghost", label = "Preview" }: { card: Card; className?: string; label?: string }) {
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
        <div className="modal" role="dialog" aria-modal="true" aria-label={`${card.name} preview`} onClick={() => setOpen(false)}>
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setOpen(false)} aria-label="Close">
              ×
            </button>
            <div className="modal-phone">
              <PhoneFrame>
                <CardScreen src={card.src} title={`${card.name} invitation`} eager />
              </PhoneFrame>
            </div>
            <div className="modal-info">
              <p className="eyebrow">{card.occasion}</p>
              <h2>{card.name}</h2>
              <p className="price">
                <strong>{formatPrice(card.price)}</strong> {card.originalPrice > card.price && <s>{formatPrice(card.originalPrice)}</s>}
              </p>
              <div className="cta-row">
                <Link className="btn" href={`/designs/${card.slug}`}>
                  Choose this design
                </Link>
              </div>
              <ul className="modal-tips">
                <li>Tap the card to open it, then scroll</li>
                <li>Shown with sample names</li>
                <li>Exactly what your guests will see</li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
