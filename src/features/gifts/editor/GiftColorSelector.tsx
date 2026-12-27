
import { Check } from "lucide-react";

interface GiftColorOption {
  name: string;
  value: string;
}

interface GiftColorSelectorProps {
  value: string;
  onChange: (color: string) => void;
  className?: string;
}

const GIFT_COLORS: GiftColorOption[] = [
  {
    name: "Rojo navideño",
    value: "#B94B45",
  },
  {
    name: "Verde bosque",
    value: "#24543A",
  },
  {
    name: "Dorado",
    value: "#C6A45B",
  },
  {
    name: "Marfil",
    value: "#F2E9D4",
  },
  {
    name: "Azul noche",
    value: "#536B91",
  },
  {
    name: "Ciruela",
    value: "#8A5574",
  },
  {
    name: "Verde oliva",
    value: "#A3A36B",
  },
];

function GiftColorSelector({
  value,
  onChange,
  className = "",
}: GiftColorSelectorProps) {
  return (
    <section
      className={`gift-color-selector ${className}`.trim()}
    >
      <div className="gift-color-selector__header">
        <h3 className="gift-color-selector__title">
          Color del regalo
        </h3>

        <span className="gift-color-selector__selected">
          {GIFT_COLORS.find(
            (color) => color.value === value
          )?.name ?? "Personalizado"}
        </span>
      </div>

      <div
        className="gift-color-selector__options"
        role="radiogroup"
        aria-label="Selecciona el color del regalo"
      >
        {GIFT_COLORS.map((color) => {
          const isSelected =
            color.value.toLowerCase() ===
            value.toLowerCase();

          return (
            <button
              key={color.value}
              type="button"
              role="radio"
              aria-checked={isSelected}
              aria-label={color.name}
              title={color.name}
              className={`gift-color-selector__option ${
                isSelected
                  ? "gift-color-selector__option--selected"
                  : ""
              }`}
              style={{
                backgroundColor: color.value,
              }}
              onClick={() => onChange(color.value)}
            >
              {isSelected && (
                <Check
                  size={17}
                  strokeWidth={2.5}
                  color={
                    color.value.toLowerCase() ===
                    "#f2e9d4"
                      ? "#25352B"
                      : "#FFFFFF"
                  }
                />
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
}

export default GiftColorSelector;
