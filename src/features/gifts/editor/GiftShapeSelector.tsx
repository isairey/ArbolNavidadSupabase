
import {
  Check,
  Gift,
  Package,
  PackageOpen,
} from "lucide-react";

export type GiftShape = "classic" | "square" | "premium";

interface GiftShapeOption {
  name: string;
  value: GiftShape;
  description: string;
  icon: typeof Gift;
}

interface GiftShapeSelectorProps {
  value: GiftShape;
  onChange: (shape: GiftShape) => void;
  className?: string;
}

const GIFT_SHAPES: GiftShapeOption[] = [
  {
    name: "Clásica",
    value: "classic",
    description: "Caja tradicional",
    icon: Gift,
  },
  {
    name: "Cuadrada",
    value: "square",
    description: "Diseño sencillo",
    icon: Package,
  },
  {
    name: "Premium",
    value: "premium",
    description: "Presentación especial",
    icon: PackageOpen,
  },
];

function GiftShapeSelector({
  value,
  onChange,
  className = "",
}: GiftShapeSelectorProps) {
  return (
    <section
      className={`gift-shape-selector ${className}`.trim()}
    >
      <div className="gift-shape-selector__header">
        <h3 className="gift-shape-selector__title">
          Forma del regalo
        </h3>

        <span className="gift-shape-selector__selected">
          {GIFT_SHAPES.find(
            (shape) => shape.value === value
          )?.name ?? "Clásica"}
        </span>
      </div>

      <div
        className="gift-shape-selector__options"
        role="radiogroup"
        aria-label="Selecciona la forma del regalo"
      >
        {GIFT_SHAPES.map((shape) => {
          const isSelected = shape.value === value;
          const Icon = shape.icon;

          return (
            <button
              key={shape.value}
              type="button"
              role="radio"
              aria-checked={isSelected}
              className={`gift-shape-selector__option ${
                isSelected
                  ? "gift-shape-selector__option--selected"
                  : ""
              }`}
              onClick={() => onChange(shape.value)}
            >
              <span className="gift-shape-selector__icon">
                <Icon size={25} strokeWidth={1.7} />
              </span>

              <span className="gift-shape-selector__info">
                <span className="gift-shape-selector__name">
                  {shape.name}
                </span>

                <span className="gift-shape-selector__description">
                  {shape.description}
                </span>
              </span>

              {isSelected && (
                <Check
                  className="gift-shape-selector__check"
                  size={18}
                />
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
}

export default GiftShapeSelector;
