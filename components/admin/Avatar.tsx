/** Initials in a soft circle, for customers and admins. */
export default function Avatar({ name, size = "sm" }: { name: string; size?: "xs" | "sm" | "md" }) {
  const base = name.includes("@") ? name.split("@")[0] : name;
  const parts = base.replace(/[^A-Za-z0-9 ._-]/g, "").split(/[ ._-]+/).filter(Boolean);
  const initials = ((parts[0]?.[0] ?? "?") + (parts[1]?.[0] ?? parts[0]?.[1] ?? "")).toUpperCase();
  return (
    <span className={`avatar avatar-${size} admin-avatar`} aria-hidden="true">
      {initials}
    </span>
  );
}
