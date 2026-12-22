/* eslint-disable @next/next/no-img-element -- small brand pictures from /public, no optimiser on cPanel */

/** The DawatBhejo "DB" monogram: an envelope with a heart seal between the letters. */
export function LogoMark({ size = 36, tone = "dark", className }: { size?: number; tone?: "dark" | "light"; className?: string }) {
  return (
    <img
      src={tone === "light" ? "/brand/mark-light.png" : "/brand/mark.png"}
      alt=""
      aria-hidden="true"
      height={size}
      width={Math.round(size * 1.6)}
      className={className}
      style={{ height: size, width: "auto" }}
    />
  );
}

/** The logo exactly as designed (monogram, name and star rule), for the header. */
export default function Logo({ size = 80, tone = "dark" }: { size?: number; tone?: "dark" | "light" }) {
  return (
    <span className="brand">
      <img src={tone === "light" ? "/brand/logo-light.png" : "/brand/logo.png"} alt="DawatBhejo" height={size} width={Math.round(size * 1.356)} className="brand-img" style={{ height: size, width: "auto" }} />
    </span>
  );
}

/** The full stacked logo: monogram, name and the star rule beneath. */
export function LogoFull({ width = 220, tone = "dark" }: { width?: number; tone?: "dark" | "light" }) {
  return (
    <img
      src={tone === "light" ? "/brand/logo-light.png" : "/brand/logo.png"}
      alt="DawatBhejo"
      width={width}
      height={Math.round(width * 0.738)}
      className="brand-full"
      style={{ width, height: "auto" }}
    />
  );
}
