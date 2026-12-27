
import { Check } from "lucide-react";

interface RibbonColorOption {
  name: string;
  value: string;
}

interface GiftRibbonSelectorProps {
  value: string;
  onChange: (color: string) => void;
  className?: string;
}

const RIBBON_COLORS: RibbonColorOption[] = [
  {
    name: "Dorado",
    value: "#C6A45B",
  },
  {
    name: "Rojo",
    value: "#9F3535",
  },
  {
    name: "Verde",
    value: "#356B4C",
  },
  {
    name: "Marfil",
    value: "#F2E9D4",
  },
  {
    name: "Plateado",
    value: "#AEB7B5",
  },
  {
    name: "Rosa",
    value: "#C98291",
  },
  {
    name: "Azul",
    value: "#536B91",
  },
];

function GiftRibbonSelector({
  value,
  onChange,
  className = "",
}: GiftRibbonSelectorProps) {
  const selectedColor = RIBBON_COLORS.find(
    (color) =>
      color.value.toLowerCase() === value.toLowerCase()
  );

  return (
    <section
      className={`gift-ribbon-selector ${className}`.trim()}
    >
      <div className="gift-ribbon-selector__header">
        <h3 className="gift-ribbon-selector__title">
          Color del listón
        </h3>

        <span className="gift-ribbon-selector__selected">
          {selectedColor?.name ?? "Personalizado"}
        </span>
      </div>

      <div
        className="gift-ribbon-selector__options"
        role="radiogroup"
        aria-label="Selecciona el color del listón"
      >
        {RIBBON_COLORS.map((color) => {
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
              className={`gift-ribbon-selector__option ${
                isSelected
                  ? "gift-ribbon-selector__option--selected"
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

export default GiftRibbonSelector;
