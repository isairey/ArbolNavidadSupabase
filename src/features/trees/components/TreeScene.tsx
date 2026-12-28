
import type { CSSProperties } from "react";

import ChristmasTree from "./ChristmasTree";
import TreeDecorations, {
  type TreeDecoration,
} from "./TreeDecorations";

interface TreeSceneProps {
  name?: string;
  decorations?: TreeDecoration[];
  showName?: boolean;
  className?: string;
  backgroundColor?: string;
}

function TreeScene({
  name,
  decorations = [],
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
