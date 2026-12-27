
import {
  Check,
  Circle,
  Flower2,
  Grid2X2,
  Minus,
  Sparkles,
} from "lucide-react";

export type GiftTexture =
  | "smooth"
  | "stripes"
  | "dots"
  | "grid"
  | "floral"
  | "sparkles";

interface GiftTextureOption {
  name: string;
  value: GiftTexture;
  description: string;
  icon: typeof Circle;
}

interface GiftTextureSelectorProps {
  value: GiftTexture;
  onChange: (texture: GiftTexture) => void;
  className?: string;
}

const GIFT_TEXTURES: GiftTextureOption[] = [
  {
    name: "Liso",
    value: "smooth",
    description: "Acabado elegante",
    icon: Circle,
  },
  {
    name: "Rayas",
    value: "stripes",
    description: "Líneas decorativas",
    icon: Minus,
  },
  {
    name: "Puntos",
    value: "dots",
    description: "Pequeños lunares",
    icon: Circle,
  },
  {
    name: "Cuadrícula",
    value: "grid",
    description: "Patrón geométrico",
    icon: Grid2X2,
  },
  {
    name: "Floral",
    value: "floral",
    description: "Detalles naturales",
    icon: Flower2,
  },
  {
    name: "Brillante",
    value: "sparkles",
    description: "Destellos festivos",
    icon: Sparkles,
  },
];

function GiftTextureSelector({
  value,
  onChange,
  className = "",
}: GiftTextureSelectorProps) {
  const selectedTexture = GIFT_TEXTURES.find(
    (texture) => texture.value === value
  );

  return (
    <section
      className={`gift-texture-selector ${className}`.trim()}
    >
      <div className="gift-texture-selector__header">
        <h3 className="gift-texture-selector__title">
          Textura del papel
        </h3>

        <span className="gift-texture-selector__selected">
          {selectedTexture?.name ?? "Liso"}
        </span>
      </div>

      <div
        className="gift-texture-selector__options"
        role="radiogroup"
        aria-label="Selecciona la textura del regalo"
      >
        {GIFT_TEXTURES.map((texture) => {
          const isSelected = texture.value === value;
          const Icon = texture.icon;

          return (
            <button
              key={texture.value}
              type="button"
              role="radio"
              aria-checked={isSelected}
              className={`gift-texture-selector__option ${
                isSelected
                  ? "gift-texture-selector__option--selected"
                  : ""
              }`}
              onClick={() => onChange(texture.value)}
            >
              <span className="gift-texture-selector__icon">
                <Icon size={23} strokeWidth={1.7} />
              </span>

              <span className="gift-texture-selector__info">
                <span className="gift-texture-selector__name">
                  {texture.name}
                </span>

                <span className="gift-texture-selector__description">
                  {texture.description}
                </span>
              </span>

              {isSelected && (
                <Check
                  className="gift-texture-selector__check"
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

export default GiftTextureSelector;
