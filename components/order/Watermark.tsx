/** "PREVIEW · DawatBhejo" repeated across a free preview, so screenshots of it can't pass as the paid card. */
export default function Watermark({ fixed = false }: { fixed?: boolean }) {
  return <div className={`wm ${fixed ? "wm-fixed" : ""}`} aria-hidden />;
}
