
import type { ReactNode } from "react";

interface TooltipProps {
  content: string;
  children: ReactNode;
  position?: "top" | "bottom" | "left" | "right";
  className?: string;
}

function Tooltip({
  content,
  children,
  position = "top",
  className = "",
}: TooltipProps) {
  return (
    <span
      className={[
        "ui-tooltip",
        `ui-tooltip--${position}`,
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <span className="ui-tooltip__trigger">
        {children}
      </span>

      <span
        className="ui-tooltip__content"
        role="tooltip"
      >
        {content}
      </span>
    </span>
  );
}

export default Tooltip;
