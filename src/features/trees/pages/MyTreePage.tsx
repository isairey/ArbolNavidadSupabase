
import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Check,
  Copy,
  ExternalLink,
  Gift,
  Heart,
  Share2,
  TreePine,
} from "lucide-react";

import Button from "../../../components/ui/Button";
import Loader from "../../../components/ui/Loader";
import TreeScene3D from "../components/TreeScene3D";
import { useTree } from "../hooks/useTree";

interface TreeAppearance {
  backgroundColor?: string;
}

function getTreeAppearance(customizations: unknown): TreeAppearance {
  if (
    !customizations ||
    typeof customizations !== "object" ||
    Array.isArray(customizations)
  ) {
    return {};
  }

  const appearance = (customizations as Record<string, unknown>)
    .appearance;

  if (
    !appearance ||
    typeof appearance !== "object" ||
    Array.isArray(appearance)
  ) {
    return {};
  }

  const backgroundColor = (
    appearance as Record<string, unknown>
  ).backgroundColor;

  if (
    typeof backgroundColor !== "string" ||
    !/^#[0-9A-Fa-f]{6}$/.test(backgroundColor)
  ) {
    return {};
  }

  return { backgroundColor };
}

function MyTreePage() {
  const { slug } = useParams<{ slug: string }>();

  const {
    tree,
    loading,
    error,
    fetchTree,
  } = useTree();

  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState<string | null>(null);

  useEffect(() => {
    if (!slug) {
      return;
    }

    void fetchTree(slug).catch(() => {
      // El error se administra desde useTree.
    });
  }, [slug, fetchTree]);

  const publicUrl = slug
    ? `${window.location.origin}/arbol/${encodeURIComponent(slug)}`
    : "";

  const handleCopyLink = useCallback(async () => {
    if (!publicUrl) {
      return;
    }

    try {
      await navigator.clipboard.writeText(publicUrl);

      setCopied(true);
      setCopyError(null);

      window.setTimeout(() => {
        setCopied(false);
      }, 2500);
    } catch {
      setCopied(false);
      setCopyError(
        "No fue posible copiar el enlace. Puedes copiarlo manualmente."
      );
    }
  }, [publicUrl]);

  if (loading) {
    return (
      <main className="my-tree-page">
        <div className="my-tree-state">
          <Loader />
          <p>Preparando tu árbol navideño...</p>
        </div>
      </main>
    );
  }

  if (error || !tree) {
    return (
      <main className="my-tree-page">
        <div className="my-tree-state my-tree-state-error">
          <TreePine size={42} />

          <h1>No encontramos tu árbol</h1>

          <p>
            {error ||
              "El árbol solicitado no existe o no está disponible."}
          </p>

          <Link to="/crear" className="my-tree-back-link">
            <ArrowLeft size={17} />
            Crear un árbol
          </Link>
        </div>
      </main>
    );
  }

  const { tree: treeData, settings } = tree;

  const appearance = getTreeAppearance(settings.customizations);

  const backgroundColor =
    appearance.backgroundColor ?? "#F8F6EF";

  const isActive = treeData.status === "active";

  return (
    <main className="my-tree-page">
      <div className="my-tree-container">
        <header className="my-tree-header">
          <div>
            <span className="my-tree-eyebrow">
              <TreePine size={16} />
              Mi Árbol de Navidad
            </span>

            <h1>¡Tu árbol está listo!</h1>

            <p>
              Este es el espacio donde tus seres queridos podrán
              dejarte mensajes y regalos navideños.
            </p>
          </div>

          <span
            className={`my-tree-status ${isActive ? "active" : "inactive"}`}
          >
            <span />
            {isActive ? "Activo" : "Inactivo"}
          </span>
        </header>

        <section className="my-tree-preview">
          <div className="my-tree-preview-heading">
            <div>
              <span className="my-tree-section-label">
                TU ÁRBOL
              </span>

              <h2>{treeData.name}</h2>

              {treeData.description && (
                <p>{treeData.description}</p>
              )}
            </div>
          </div>

          <TreeScene3D
            name={treeData.name}
            showName={false}
            backgroundColor={backgroundColor}
          />
        </section>

        <section className="my-tree-share">
          <div className="my-tree-share-icon">
            <Share2 size={22} />
          </div>

          <div className="my-tree-share-content">
            <h2>Comparte tu árbol</h2>

            <p>
              Envía este enlace a tus amigos y familiares para que
              puedan visitarlo.
            </p>

            <div className="my-tree-link">
              <span>{publicUrl}</span>

              <button
                type="button"
                onClick={handleCopyLink}
                aria-label="Copiar enlace del árbol"
                disabled={!publicUrl}
              >
                {copied ? (
                  <Check size={18} />
                ) : (
                  <Copy size={18} />
                )}
              </button>
            </div>

            {copied && (
              <span className="my-tree-copy-success">
                Enlace copiado correctamente.
              </span>
            )}

            {copyError && (
              <span className="my-tree-copy-error" role="alert">
                {copyError}
              </span>
            )}

            <div className="my-tree-share-actions">
              <Button
                type="button"
                onClick={handleCopyLink}
                variant="primary"
              >
                <Copy size={17} />
                Copiar enlace
              </Button>

              <a
                href={publicUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="my-tree-visit-link"
              >
                <ExternalLink size={17} />
                Ver árbol público
              </a>
            </div>
          </div>
        </section>

        <section className="my-tree-settings-summary">
          <div className="my-tree-summary-heading">
            <h2>Configuración de regalos</h2>

            <p>
              Así está preparado tu árbol para recibir regalos.
            </p>
          </div>

          <div className="my-tree-settings-grid">
            <article className="my-tree-setting-card">
              <div className="my-tree-setting-icon">
                <Gift size={20} />
              </div>

              <div>
                <h3>Regalos virtuales</h3>

                <p>
                  {settings.allow_virtual_gifts
                    ? "Habilitados"
                    : "Deshabilitados"}
                </p>
              </div>
            </article>

            <article className="my-tree-setting-card">
              <div className="my-tree-setting-icon">
                <Heart size={20} />
              </div>

              <div>
                <h3>Regalos económicos</h3>

                <p>
                  {settings.allow_money_gifts
                    ? "Habilitados"
                    : "Deshabilitados"}
                </p>

                <span>
                  Los pagos están en desarrollo.
                </span>
              </div>
            </article>
          </div>
        </section>

        <footer className="my-tree-footer">
          <Link to="/">
            <ArrowLeft size={17} />
            Volver al inicio
          </Link>
        </footer>
      </div>
    </main>
  );
}

export default MyTreePage;
