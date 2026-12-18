export type FingerState = { x: number; y: number; visible: boolean; pressing: boolean; ms: number };

export const fingerHidden: FingerState = { x: 70, y: 92, visible: false, pressing: false, ms: 0 };

/** A translucent fingertip that shows where the demo is touching the screen. x and y are percentages of the screen. */
export default function Finger({ f }: { f: FingerState }) {
  return (
    <span
      className={`finger ${f.visible ? "on" : ""} ${f.pressing ? "press" : ""}`}
      style={{ left: `${f.x}%`, top: `${f.y}%`, transitionDuration: `${f.ms}ms, ${f.ms}ms, 250ms, 200ms` }}
      aria-hidden
    >
      <i />
    </span>
  );
}
