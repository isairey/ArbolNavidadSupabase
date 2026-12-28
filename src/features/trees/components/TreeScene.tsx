
import type { CSSProperties } from "react";
import { Gift } from "lucide-react";

import ChristmasTree from "./ChristmasTree";
import TreeDecorations, {
  type TreeDecoration,
} from "./TreeDecorations";

import type { PublicGift } from "../../../types/tree.types";

interface TreeSceneProps {
  name?: string;
  decorations?: TreeDecoration[];
  gifts?: PublicGift[];
  showName?: boolean;
  className?: string;
  backgroundColor?: string;
}

const GIFT_SHAPES = [
  "square",
  "rectangle",
  "bag",
  "cylinder",
] as const;

/**
 * Valida colores provenientes de Supabase.
 */
function getSafeColor(
  color: string | null | undefined,
  fallback: string
): string {
  if (
    typeof color === "string" &&
    /^#[0-9A-Fa-f]{6}$/.test(color)
  ) {
    return color;
  }

  return fallback;
}

/**
 * Convierte el diseño guardado en una clase visual permitida.
 */
function getGiftShape(shape: string | null | undefined): string {
  if (
    typeof shape === "string" &&
    GIFT_SHAPES.includes(
      shape as (typeof GIFT_SHAPES)[number]
    )
  ) {
    return shape;
  }

  return "square";
}

/**
 * Representación visual de un regalo cerrado.
 * No muestra información del remitente ni del mensaje.
 */
function TreeSceneGift({ gift }: { gift: PublicGift }) {
  const design = gift.gift_design;

  const giftColor = getSafeColor(
    design?.color,
    "#B94B45"
  );

  const ribbonColor = getSafeColor(
    design?.ribbon,
    "#D6B875"
  );

  const shape = getGiftShape(design?.shape);

  const giftStyle: CSSProperties = {
    backgroundColor: giftColor,
    borderColor: giftColor,
  };

  return (
    <div
      className={`tree-scene__gift tree-scene__gift--${shape}`}
      style={giftStyle}
      aria-label="Regalo cerrado"
      title="Un regalo bajo el árbol"
    >
      <span
        className="tree-scene__gift-ribbon"
        style={{ backgroundColor: ribbonColor }}
      />

      <span
        className="tree-scene__gift-bow"
        style={{ color: ribbonColor }}
      />

      <Gift
        className="tree-scene__gift-icon"
        size={17}
        strokeWidth={1.8}
        aria-hidden="true"
      />
    </div>
  );
}

function TreeScene({
  name,
  decorations = [],
  gifts = [],
  showName = true,
  className = "",
  backgroundColor,
}: TreeSceneProps) {
  const validBackgroundColor =
    backgroundColor && /^#[0-9A-Fa-f]{6}$/.test(backgroundColor)
      ? backgroundColor
      : undefined;

  const sceneStyle: CSSProperties = {
    ...(validBackgroundColor
      ? { backgroundColor: validBackgroundColor }
      : {}),
  };

  return (
    <section
      className={`tree-scene ${className}`.trim()}
      style={sceneStyle}
      aria-label={`Escenario del árbol de Navidad${name ? ` de ${name}` : ""}`}
    >
      <div className="tree-scene__background" aria-hidden="true">
        <span className="tree-scene__star tree-scene__star--one">
          ✦
        </span>

        <span className="tree-scene__star tree-scene__star--two">
          ✧
        </span>

        <span className="tree-scene__star tree-scene__star--three">
          ✦
        </span>
      </div>

      <div className="tree-scene__content">
        <div className="tree-scene__tree-wrapper">
          <ChristmasTree
            name={name}
            showName={false}
            className="tree-scene__tree"
          />

          <TreeDecorations
            decorations={decorations}
            className="tree-scene__decorations"
          />

          {gifts.length > 0 && (
            <div
              className="tree-scene__gifts"
              aria-label={`${gifts.length} regalos recibidos bajo el árbol`}
            >
              {gifts.map((gift) => (
                <TreeSceneGift
                  key={gift.id}
                  gift={gift}
                />
              ))}
            </div>
          )}
        </div>

        {showName && name && (
          <div className="tree-scene__caption">
            <h2>{name}</h2>
            <span>Un árbol lleno de buenos deseos</span>
          </div>
        )}
      </div>

      <div className="tree-scene__ground" aria-hidden="true" />
    </section>
  );
}

export default TreeScene;
