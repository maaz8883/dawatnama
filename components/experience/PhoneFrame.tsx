import { forwardRef } from "react";

/** A modern phone drawn in CSS. Children fill the screen. */
const PhoneFrame = forwardRef<HTMLDivElement, { children: React.ReactNode; className?: string; tone?: "dark" | "light" }>(
  function PhoneFrame({ children, className = "", tone = "dark" }, ref) {
    return (
      <div className={`phone phone-${tone} ${className}`}>
        <span className="phone-btn phone-btn-power" />
        <span className="phone-btn phone-btn-vol1" />
        <span className="phone-btn phone-btn-vol2" />
        <div className="phone-screen" ref={ref}>
          <span className="phone-island" aria-hidden />
          <div className="phone-status" aria-hidden>
            <span>9:41</span>
            <span className="phone-icons">
              <i className="sig" />
              <i className="bat" />
            </span>
          </div>
          {children}
        </div>
      </div>
    );
  },
);

export default PhoneFrame;
