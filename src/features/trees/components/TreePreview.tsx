
import TreeScene3D from "./TreeScene3D";
import type { TreeDecoration } from "./TreeDecorations";

interface TreePreviewProps {
  name?: string;
  decorations?: TreeDecoration[];
  backgroundColor?: string;
  title?: string;
  showTitle?: boolean;
  className?: string;
}

function TreePreview({
  name,
  decorations = [],
  backgroundColor = "#F8F6EF",
  title = "Vista previa",
  showTitle = true,
  className = "",
}: TreePreviewProps) {
  return (
    <section className={`tree-preview ${className}`.trim()}>
      {showTitle && (
        <div className="tree-preview__header">
          <span className="tree-preview__eyebrow">
            PERSONALIZACIÓN
          </span>

          <h2 className="tree-preview__title">{title}</h2>

          <p className="tree-preview__description">
            Así se verá tu árbol cuando compartas el enlace.
          </p>
        </div>
      )}

      <div className="tree-preview__canvas">
        <TreeScene3D
          name={name}
          decorations={decorations}
          backgroundColor={backgroundColor}
          showName
          className="tree-preview__scene"
        />
      </div>

      <p className="tree-preview__note">
        <span aria-hidden="true">✦</span>
        Los cambios se reflejarán en tu árbol.
      </p>
    </section>
  );
}

export default TreePreview;
