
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

  const giftsEnabled =
    settings.allow_virtual_gifts || settings.allow_money_gifts;

  const giftsOpen = Boolean(settings.gifts_opened_at);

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
            backgroundColor="#F8F6EF"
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

        {settings.gifts_open_at && !giftsOpen && (
          <section className="public-tree-countdown">
            <span className="public-tree-section-label">
              EL MOMENTO ESPECIAL SE ACERCA
            </span>

            <h2>Los regalos se abrirán pronto</h2>

            <p>
              El propietario del árbol todavía no ha abierto los
              regalos.
            </p>

            <Countdown
              targetDate={settings.gifts_open_at}
              title="Tiempo restante"
            />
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
              Por el momento este árbol no está recibiendo regalos.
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
