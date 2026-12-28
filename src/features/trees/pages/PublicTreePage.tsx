
import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import {
  Gift,
  Heart,
  TreePine,
  Snowflake,
} from "lucide-react";

import Loader from "../../../components/ui/Loader";
import Countdown from "../../../components/shared/Countdown";
import TreeScene from "../components/TreeScene";
import { useTree } from "../hooks/useTree";

import type { TreeDecoration } from "../../../types/tree.types";

interface TreeAppearance {
  backgroundColor?: string;
  decorations: TreeDecoration[];
}

const DECORATION_TYPES = [
  "ornament",
  "star",
  "snowflake",
  "bell",
  "candy",
  "heart",
] as const;

/**
 * Recupera y valida la apariencia guardada en Supabase.
 */
function getTreeAppearance(customizations: unknown): TreeAppearance {
  const fallback: TreeAppearance = {
    backgroundColor: "#F8F6EF",
    decorations: [],
  };

  if (
    !customizations ||
    typeof customizations !== "object" ||
    Array.isArray(customizations)
  ) {
    return fallback;
  }

  const appearance = (
    customizations as Record<string, unknown>
  ).appearance;

  if (
    !appearance ||
    typeof appearance !== "object" ||
    Array.isArray(appearance)
  ) {
    return fallback;
  }

  const data = appearance as Record<string, unknown>;

  const backgroundColor =
    typeof data.backgroundColor === "string" &&
    /^#[0-9A-Fa-f]{6}$/.test(data.backgroundColor)
      ? data.backgroundColor
      : fallback.backgroundColor;

  const decorations: TreeDecoration[] = [];

  if (Array.isArray(data.decorations)) {
    for (const item of data.decorations) {
      if (
        !item ||
        typeof item !== "object" ||
        Array.isArray(item)
      ) {
        continue;
      }

      const decoration = item as Record<string, unknown>;
      const position = decoration.position;

      if (
        typeof decoration.id !== "string" ||
        !DECORATION_TYPES.includes(
          decoration.type as (typeof DECORATION_TYPES)[number]
        ) ||
        typeof decoration.color !== "string" ||
        !/^#[0-9A-Fa-f]{6}$/.test(decoration.color) ||
        !position ||
        typeof position !== "object" ||
        Array.isArray(position)
      ) {
        continue;
      }

      const coordinates = position as Record<string, unknown>;

      if (
        typeof coordinates.x !== "number" ||
        !Number.isFinite(coordinates.x) ||
        coordinates.x < 0 ||
        coordinates.x > 100 ||
        typeof coordinates.y !== "number" ||
        !Number.isFinite(coordinates.y) ||
        coordinates.y < 0 ||
        coordinates.y > 100
      ) {
        continue;
      }

      const size =
        typeof decoration.size === "number" &&
        Number.isFinite(decoration.size) &&
        decoration.size >= 8 &&
        decoration.size <= 100
          ? decoration.size
          : 28;

      decorations.push({
        id: decoration.id,
        type: decoration.type as TreeDecoration["type"],
        color: decoration.color,
        size,
        position: {
          x: coordinates.x,
          y: coordinates.y,
        },
      });
    }
  }

  return {
    backgroundColor,
    decorations,
  };
}

function PublicTreePage() {
  const { slug } = useParams<{ slug: string }>();

  const {
    tree,
    loading,
    error,
    fetchTree,
  } = useTree();

  useEffect(() => {
    if (!slug) {
      return;
    }

    void fetchTree(slug).catch(() => {
      // El error se muestra desde el estado del hook.
    });
  }, [slug, fetchTree]);

  if (loading) {
    return (
      <main className="public-tree-page">
        <div className="public-tree-state">
          <Loader />
          <p>Estamos preparando algo especial...</p>
        </div>
      </main>
    );
  }

  if (error || !tree) {
    return (
      <main className="public-tree-page">
        <div className="public-tree-state public-tree-state-error">
          <TreePine size={44} />

          <h1>Este árbol no está disponible</h1>

          <p>
            {error ||
              "No encontramos el árbol que estás buscando."}
          </p>

          <Link to="/" className="public-tree-home-link">
            Volver al inicio
          </Link>
        </div>
      </main>
    );
  }

  const { tree: treeData, settings } = tree;

  const appearance = getTreeAppearance(settings.customizations);

  const giftsOpen = Boolean(treeData.gifts_opened_at);

  const releaseTimestamp = new Date(
    treeData.release_at
  ).getTime();

  const releasePending =
    Number.isFinite(releaseTimestamp) &&
    releaseTimestamp > Date.now();

  // Los regalos virtuales están disponibles.
  // Los pagos económicos permanecen en desarrollo.
  const giftsEnabled = settings.allow_virtual_gifts;

  return (
    <main className="public-tree-page">
      <div className="public-tree-container">
        <header className="public-tree-header">
          <Link to="/" className="public-tree-brand">
            <TreePine size={21} />
            <span>Mi Árbol de Navidad</span>
          </Link>

          <span className="public-tree-header-decoration">
            <Snowflake size={17} />
            Una Navidad para compartir
          </span>
        </header>

        <section className="public-tree-intro">
          <span className="public-tree-eyebrow">
            Un pequeño espacio lleno de cariño
          </span>

          <h1>
            ¡Bienvenido al árbol de
            <span> {treeData.name}!</span>
          </h1>

          <p>
            {treeData.description ||
              "La Navidad es más especial cuando compartimos momentos y buenos deseos."}
          </p>
        </section>

        <section className="public-tree-display">
          <TreeScene
            name={treeData.name}
            showName={false}
            backgroundColor={appearance.backgroundColor}
            decorations={appearance.decorations}
          />
        </section>

        <section className="public-tree-message">
          <Heart size={23} />

          <p>
            Cada regalo representa un detalle, un recuerdo o un
            mensaje de alguien que quiso estar presente en esta
            Navidad.
          </p>
        </section>

        {!giftsOpen && (
          <section className="public-tree-countdown">
            <span className="public-tree-section-label">
              EL MOMENTO ESPECIAL
            </span>

            {releasePending ? (
              <>
                <h2>Los regalos se abrirán pronto</h2>

                <p>
                  Los regalos podrán abrirse a partir de la fecha
                  establecida para este árbol, cuando su propietario
                  los habilite.
                </p>

                <Countdown
                  targetDate={treeData.release_at}
                  title="Tiempo restante"
                />
              </>
            ) : (
              <>
                <h2>Estamos esperando el momento especial</h2>

                <p>
                  La fecha de apertura ya llegó. El propietario todavía
                  debe abrir los regalos de este árbol.
                </p>
              </>
            )}
          </section>
        )}

        <section className="public-tree-gifts">
          <div className="public-tree-gifts-icon">
            <Gift size={25} />
          </div>

          <h2>¿Quieres dejar un regalo?</h2>

          <p>
            Comparte un detalle especial y acompáñalo con un mensaje
            para hacer esta Navidad inolvidable.
          </p>

          {giftsEnabled ? (
            <Link
              to={`/arbol/${treeData.slug}/regalo`}
              className="public-tree-gift-button"
            >
              <Gift size={19} />
              Enviar un regalo
            </Link>
          ) : (
            <div className="public-tree-gifts-disabled">
              Por el momento este árbol no está recibiendo regalos
              virtuales.
            </div>
          )}

          {settings.allow_virtual_gifts && (
            <span className="public-tree-gift-note">
              Los regalos virtuales están habilitados.
            </span>
          )}

          {settings.allow_money_gifts && (
            <span className="public-tree-gift-note">
              Los regalos económicos están en desarrollo y todavía
              no aceptan pagos.
            </span>
          )}
        </section>

        <footer className="public-tree-footer">
          <p>
            Hecho con cariño para compartir la magia de la Navidad.
          </p>

          <span>
            <TreePine size={15} />
            Mi Árbol de Navidad
          </span>
        </footer>
      </div>
    </main>
  );
}

export default PublicTreePage;
