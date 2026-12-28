
import type { CSSProperties } from "react";

import type {
  DecorationType,
  TreeDecoration,
} from "../../../types/tree.types";

// Reexportar tipos para mantener compatibilidad
// con los componentes que los importan desde este archivo.
export type { DecorationType, TreeDecoration };

// =====================================================
// PROPS
// =====================================================

interface TreeDecorationsProps {
  decorations?: TreeDecoration[];
  className?: string;
}

// =====================================================
// FORMAS SVG
// =====================================================

interface DecorationShapeProps {
  type: DecorationType;
  color: string;
}

function DecorationShape({
  type,
  color,
}: DecorationShapeProps) {
  switch (type) {
    // -------------------------------------------------
    // ESTRELLA
    // -------------------------------------------------

    case "star":
      return (
        <path
          d="M12 1.5 L15 8.5 L22.5 9 L17 14 L18.5 21.5 L12 17.5 L5.5 21.5 L7 14 L1.5 9 L9 8.5 Z"
          fill={color}
        />
      );

    // -------------------------------------------------
    // COPO DE NIEVE
    // -------------------------------------------------

    case "snowflake":
      return (
        <g
          stroke={color}
          strokeWidth="2"
          strokeLinecap="round"
          fill="none"
        >
          <path d="M12 2 V22 M3.3 7 L20.7 17 M3.3 17 L20.7 7" />

          <path d="M12 2 L9 5 M12 2 L15 5 M12 22 L9 19 M12 22 L15 19" />
        </g>
      );

    // -------------------------------------------------
    // CAMPANA
    // -------------------------------------------------

    case "bell":
      return (
        <g fill={color}>
          <path d="M5 17 C6 14 6 13 6 10 C6 6 8.5 4 12 4 C15.5 4 18 6 18 10 C18 13 18 14 19 17 Z" />

          <circle cx="12" cy="20" r="2" />

          <path
            d="M10 3 Q12 0 14 3"
            fill="none"
            stroke={color}
            strokeWidth="1.5"
          />
        </g>
      );

    // -------------------------------------------------
    // CARAMELO
    // -------------------------------------------------

    case "candy":
      return (
        <g fill={color}>
          <path d="M3 12 L0 7 L5 8 L7 10 Z" />

          <path d="M21 12 L24 7 L19 8 L17 10 Z" />

          <rect
            x="5"
            y="5"
            width="14"
            height="14"
            rx="7"
          />

          <path
            d="M8 7 L15 17 M13 6 L17 12"
            stroke="#FFFFFF"
            strokeWidth="2"
            fill="none"
          />
        </g>
      );

    // -------------------------------------------------
    // CORAZÓN
    // -------------------------------------------------

    case "heart":
      return (
        <path
          d="M12 21 C10 19 2 14 2 8 C2 2 10 1 12 7 C14 1 22 2 22 8 C22 14 14 19 12 21 Z"
          fill={color}
        />
      );

    // -------------------------------------------------
    // ESFERA
    // -------------------------------------------------

    case "ornament":
    default:
      return (
        <g>
          <path
            d="M9 4 V2 H15 V4"
            stroke={color}
            strokeWidth="1.5"
            fill="none"
          />

          <circle
            cx="12"
            cy="13"
            r="9"
            fill={color}
          />

          <ellipse
            cx="9"
            cy="9"
            rx="2.5"
            ry="4"
            fill="#FFFFFF"
            opacity="0.45"
            transform="rotate(-35 9 9)"
          />
        </g>
      );
  }
}

// =====================================================
// COMPONENTE PRINCIPAL
// =====================================================

function TreeDecorations({
  decorations = [],
  className = "",
}: TreeDecorationsProps) {
  if (decorations.length === 0) {
    return null;
  }

  return (
    <div
      className={`tree-decorations ${className}`.trim()}
      aria-label="Decoraciones del árbol"
    >
      {decorations.map((decoration) => {
        // Limitar posiciones para evitar que una decoración
        // se dibuje fuera del área del árbol.
        const x = Math.min(
          100,
          Math.max(0, decoration.position.x)
        );

        const y = Math.min(
          100,
          Math.max(0, decoration.position.y)
        );

        // Evitar tamaños inválidos.
        const size = Math.min(
          100,
          Math.max(8, decoration.size ?? 28)
        );

        const style: CSSProperties = {
          left: `${x}%`,
          top: `${y}%`,
          width: `${size}px`,
          height: `${size}px`,
        };

        return (
          <div
            key={decoration.id}
            className="tree-decorations__item"
            style={style}
            title={`Decoración ${decoration.type}`}
          >
            <svg
              viewBox="0 0 24 24"
              width="100%"
              height="100%"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
              focusable="false"
            >
              <DecorationShape
                type={decoration.type}
                color={decoration.color}
              />
            </svg>
          </div>
        );
      })}
    </div>
  );
}

export default TreeDecorations;
