
import { useState } from "react";
import { Palette, RotateCcw } from "lucide-react";

import TreePreview from "./TreePreview";
import type { TreeDecoration } from "./TreeDecorations";

interface TreeCustomizerProps {
  initialName?: string;
  initialDecorations?: TreeDecoration[];
  initialBackgroundColor?: string;
  onChange?: (configuration: {
    name: string;
    decorations: TreeDecoration[];
    backgroundColor: string;
  }) => void;
}

const MAX_DECORATIONS = 30;
const GOLDEN_ANGLE = 137.508;

const backgroundOptions = [
  { name: "Marfil", color: "#F8F6EF" },
  { name: "Blanco", color: "#FFFFFF" },
  { name: "Verde suave", color: "#E8EFE8" },
  { name: "Noche navideña", color: "#17231B" },
  { name: "Rosa suave", color: "#F8ECEA" },
];

const decorationColors = [
  "#C6A45B",
  "#24543A",
  "#B94B45",
  "#D9D9D9",
  "#A8B8D0",
  "#E6A6A6",
];

const decorationTypes: {
  type: TreeDecoration["type"];
  label: string;
  symbol: string;
}[] = [
  { type: "ornament", label: "Esfera", symbol: "●" },
  { type: "star", label: "Estrella", symbol: "★" },
  { type: "snowflake", label: "Copo", symbol: "❄" },
  { type: "bell", label: "Campana", symbol: "♧" },
  { type: "candy", label: "Caramelo", symbol: "♢" },
  { type: "heart", label: "Corazón", symbol: "♥" },
];

function TreeCustomizer({
  initialName = "",
  initialDecorations = [],
  initialBackgroundColor = "#F8F6EF",
  onChange,
}: TreeCustomizerProps) {
  const [name, setName] = useState(initialName);

  const [decorations, setDecorations] =
    useState<TreeDecoration[]>(initialDecorations);

  const [backgroundColor, setBackgroundColor] =
    useState(initialBackgroundColor);

  const [selectedType, setSelectedType] =
    useState<TreeDecoration["type"]>("ornament");

  const [selectedColor, setSelectedColor] =
    useState(decorationColors[0]);

  function notifyChange(
    nextName: string,
    nextDecorations: TreeDecoration[],
    nextBackground: string
  ) {
    onChange?.({
      name: nextName,
      decorations: nextDecorations,
      backgroundColor: nextBackground,
    });
  }

  function handleNameChange(value: string) {
    setName(value);
    notifyChange(value, decorations, backgroundColor);
  }

  function handleBackgroundChange(color: string) {
    setBackgroundColor(color);
    notifyChange(name, decorations, color);
  }

  function addDecoration() {
    if (decorations.length >= MAX_DECORATIONS) {
      return;
    }

    const index = decorations.length;

    // Posición determinista: evita repetir posiciones aleatorias.
    const angle = (index * GOLDEN_ANGLE) % 360;

    const verticalPosition = 8 + (index / 29) * 84;

    const decoration: TreeDecoration = {
      id: crypto.randomUUID(),
      type: selectedType,
      color: selectedColor,
      size: 28,
      position: {
        x: (angle / 360) * 100,
        y: verticalPosition,
      },
    };

    const nextDecorations = [...decorations, decoration];

    setDecorations(nextDecorations);
    notifyChange(name, nextDecorations, backgroundColor);
  }

  function removeDecoration(id: string) {
    const nextDecorations = decorations.filter(
      (decoration) => decoration.id !== id
    );

    setDecorations(nextDecorations);
    notifyChange(name, nextDecorations, backgroundColor);
  }

  function resetDecorations() {
    setDecorations([]);
    notifyChange(name, [], backgroundColor);
  }

  return (
    <section className="tree-customizer">
      <div className="tree-customizer__editor">
        <header className="tree-customizer__header">
          <span className="tree-customizer__eyebrow">
            TU ÁRBOL
          </span>

          <h2>Personaliza tu Navidad</h2>

          <p>
            Dale un toque especial a tu árbol antes de compartirlo.
          </p>
        </header>

        <div className="tree-customizer__field">
          <label htmlFor="tree-customizer-name">
            Nombre de tu árbol
          </label>

          <input
            id="tree-customizer-name"
            type="text"
            value={name}
            onChange={(event) =>
              handleNameChange(event.target.value)
            }
            maxLength={60}
            placeholder="Ej. Navidad en familia"
          />

          <span className="tree-customizer__hint">
            {name.length}/60 caracteres
          </span>
        </div>

        <div className="tree-customizer__section">
          <div className="tree-customizer__section-heading">
            <Palette size={18} />
            <h3>Fondo del árbol</h3>
          </div>

          <div className="tree-customizer__backgrounds">
            {backgroundOptions.map((option) => (
              <button
                key={option.color}
                type="button"
                className={`tree-customizer__background ${
                  backgroundColor === option.color
                    ? "is-selected"
                    : ""
                }`}
                style={{ backgroundColor: option.color }}
                onClick={() =>
                  handleBackgroundChange(option.color)
                }
                aria-label={`Fondo ${option.name}`}
                aria-pressed={backgroundColor === option.color}
                title={option.name}
              />
            ))}
          </div>
        </div>

        <div className="tree-customizer__section">
          <h3>Tipo de decoración</h3>

          <div className="tree-customizer__decoration-types">
            {decorationTypes.map((item) => (
              <button
                key={item.type}
                type="button"
                className={`tree-customizer__decoration-type ${
                  selectedType === item.type
                    ? "is-selected"
                    : ""
                }`}
                onClick={() => setSelectedType(item.type)}
                aria-pressed={selectedType === item.type}
              >
                <span>{item.symbol}</span>
                <small>{item.label}</small>
              </button>
            ))}
          </div>
        </div>

        <div className="tree-customizer__section">
          <h3>Color de la decoración</h3>

          <div className="tree-customizer__colors">
            {decorationColors.map((color) => (
              <button
                key={color}
                type="button"
                className={`tree-customizer__color ${
                  selectedColor === color ? "is-selected" : ""
                }`}
                style={{ backgroundColor: color }}
                onClick={() => setSelectedColor(color)}
                aria-label={`Seleccionar color ${color}`}
                aria-pressed={selectedColor === color}
              />
            ))}
          </div>
        </div>

        <button
          type="button"
          className="tree-customizer__add"
          onClick={addDecoration}
          disabled={decorations.length >= MAX_DECORATIONS}
        >
          {decorations.length >= MAX_DECORATIONS
            ? "Límite de decoraciones alcanzado"
            : "+ Agregar decoración"}
        </button>

        <div className="tree-customizer__decoration-list">
          <div className="tree-customizer__list-heading">
            <h3>Mis decoraciones</h3>

            <button
              type="button"
              onClick={resetDecorations}
              disabled={decorations.length === 0}
              title="Eliminar todas las decoraciones"
            >
              <RotateCcw size={15} />
              Limpiar
            </button>
          </div>

          {decorations.length === 0 ? (
            <p className="tree-customizer__empty">
              Todavía no has agregado decoraciones.
            </p>
          ) : (
            <ul>
              {decorations.map((decoration) => (
                <li key={decoration.id}>
                  <span
                    className="tree-customizer__decoration-indicator"
                    style={{
                      backgroundColor: decoration.color,
                    }}
                  />

                  <span>
                    {decorationTypes.find(
                      (item) => item.type === decoration.type
                    )?.label ?? "Decoración"}
                  </span>

                  <button
                    type="button"
                    onClick={() =>
                      removeDecoration(decoration.id)
                    }
                    aria-label="Eliminar decoración"
                  >
                    ×
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="tree-customizer__preview">
        <TreePreview
          name={name}
          decorations={decorations}
          backgroundColor={backgroundColor}
        />
      </div>
    </section>
  );
}

export default TreeCustomizer;
