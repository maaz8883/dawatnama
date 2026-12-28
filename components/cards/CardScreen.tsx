"use client";

import { useEffect, useRef, useState } from "react";

/**
 * A card from the collection, running inside a phone screen. The card is laid out at a real phone's width (390px)
 * and scaled to fit, so it looks exactly as it does on a guest's phone. The card runs sandboxed: it cannot reach
 * the site's cookies or pages.
 */
const PHONE_W = 390;

export default function CardScreen({ src, title, eager = false }: { src: string; title: string; eager?: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<{ s: number; h: number } | null>(null);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const fit = () => el.clientWidth && setSize({ s: el.clientWidth / PHONE_W, h: el.clientHeight });
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div ref={box} className="card-screen">
      {size && (
        <iframe
          src={src}
          title={title}
          loading={eager ? "eager" : "lazy"}
          allow="autoplay; fullscreen"
          sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox allow-forms"
          style={{ width: PHONE_W, height: size.h / size.s, transform: `scale(${size.s})` }}
        />
      )}
    </div>
  );
}
