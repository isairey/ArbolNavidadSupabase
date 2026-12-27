
import { useState } from "react";
import {
  Gift,
  Sparkles,
} from "lucide-react";

interface GiftBoxProps {
  color?: string;
  ribbonColor?: string;
  size?: number;
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
  showSparkles?: boolean;
}

export default function GiftBox({
  color = "#B94B45",
  ribbonColor = "#D6B875",
  size = 120,
  onClick,
  disabled = false,
  className = "",
  showSparkles = true,
}: GiftBoxProps) {
  const [isHovered, setIsHovered] = useState(false);

  const interactive = Boolean(onClick) && !disabled;

  return (
    <button
      type="button"
      className={`gift-box ${className}`.trim()}
      onClick={onClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      disabled={!interactive}
      aria-label="Regalo de Navidad"
      style={{
        width: size,
        height: size,
        position: "relative",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 0,
        border: 0,
        background: "transparent",
        cursor: interactive ? "pointer" : "default",
        transform: isHovered && interactive
          ? "translateY(-5px) rotate(-2deg)"
          : "translateY(0) rotate(0)",
        transition: "transform 180ms ease",
        opacity: disabled ? 0.55 : 1,
      }}
    >
      {showSparkles && (
        <>
          <Sparkles
            size={size * 0.18}
            color={ribbonColor}
            style={{
              position: "absolute",
              top: "2%",
              right: "3%",
              opacity: isHovered ? 1 : 0.65,
            }}
          />

          <Sparkles
            size={size * 0.13}
            color={ribbonColor}
            style={{
              position: "absolute",
              bottom: "12%",
              left: "2%",
              opacity: isHovered ? 1 : 0.45,
            }}
          />
        </>
      )}

      <svg
        width={size * 0.82}
        height={size * 0.82}
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <ellipse
          cx="60"
          cy="108"
          rx="43"
          ry="6"
          fill="#000000"
          opacity="0.10"
        />

        <path
          d="M17 47H103V101C103 104.314 100.314 107 97 107H23C19.6863 107 17 104.314 17 101V47Z"
          fill={color}
        />

        <path
          d="M17 47H103V56H17V47Z"
          fill="#000000"
          opacity="0.10"
        />

        <path
          d="M51 47H69V107H51V47Z"
          fill={ribbonColor}
        />

        <path
          d="M11 38C11 34.6863 13.6863 32 17 32H103C106.314 32 109 34.6863 109 38V51H11V38Z"
          fill={color}
        />

        <path
          d="M51 32H69V51H51V32Z"
          fill={ribbonColor}
        />

        <path
          d="M60 32C45 30 34 20 39 12C44 4 57 14 60 32Z"
          fill={ribbonColor}
        />

        <path
          d="M60 32C75 30 86 20 81 12C76 4 63 14 60 32Z"
          fill={ribbonColor}
        />

        <circle
          cx="60"
          cy="32"
          r="5"
          fill="#E8D39B"
        />

        <path
          d="M24 64H43"
          stroke="#FFFFFF"
          strokeOpacity="0.22"
          strokeWidth="2"
          strokeLinecap="round"
        />

        <path
          d="M77 64H96"
          stroke="#FFFFFF"
          strokeOpacity="0.22"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>

      <Gift
        size={size * 0.2}
        color="white"
        style={{
          position: "absolute",
          bottom: "23%",
          right: "19%",
          opacity: 0,
          pointerEvents: "none",
        }}
      />
    </button>
  );
}
