
import { useEffect, useMemo, useState } from "react";
import {
  Link,
  useNavigate,
  useParams,
} from "react-router-dom";
import {
  ExternalLink,
  LogOut,
  RefreshCw,
  Share2,
  TreePine,
} from "lucide-react";

import { useAuth } from "../../auth/hooks/useAuth";
import { useDashboard } from "../hooks/useDashboard";
import { useTree } from "../../trees/hooks/useTree";

import GiftList from "../components/GiftList";
import TreeSettings from "../components/TreeSettings";
import TreeStatistics from "../components/TreeStatistics";

export default function DashboardPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();

  const {
    session,
    isAuthenticated,
    getOwnerToken,
    logout,
  } = useAuth();

  const {
    tree,
    loading: treeLoading,
    error: treeError,
    fetchTree,
    clearTree,
  } = useTree();

  const {
    gifts,
    statistics,
    isLoading: giftsLoading,
    error: dashboardError,
    refresh,
    clearDashboard,
    setError,
  } = useDashboard();

  const [copied, setCopied] = useState(false);

  const hasValidSession = Boolean(
    slug &&
    isAuthenticated &&
    session &&
    session.treeSlug === slug
  );

  useEffect(() => {
    if (!slug || !hasValidSession) {
      clearTree();
      clearDashboard();

      navigate(import.meta.env.BASE_URL, {
        replace: true,
      });
      return;
    }

    void fetchTree(slug);
  }, [
    slug,
    hasValidSession,
    fetchTree,
    clearTree,
    clearDashboard,
    navigate,
  ]);

  useEffect(() => {
    if (!slug || !hasValidSession || !tree) return;

    if (tree.tree.slug !== slug) return;

    const ownerToken = getOwnerToken(slug);

    if (!ownerToken) {
      clearDashboard();

      navigate(import.meta.env.BASE_URL, {
        replace: true,
      });
      return;
    }

    void refresh(slug, ownerToken);
  }, [
    slug,
    hasValidSession,
    tree,
    getOwnerToken,
    refresh,
    clearDashboard,
    navigate,
  ]);

  const publicTreeUrl = useMemo(() => {
    if (!slug) return "";

    return `${window.location.origin}${import.meta.env.BASE_URL}arbol/${encodeURIComponent(slug)}`;
  }, [slug]);

  const handleCopyLink = async () => {
    if (!publicTreeUrl) return;

    try {
      await navigator.clipboard.writeText(publicTreeUrl);

      setCopied(true);

      window.setTimeout(() => {
        setCopied(false);
      }, 2500);
    } catch {
      setError(
        "No fue posible copiar el enlace. Inténtalo nuevamente."
      );
    }
  };

  const handleRefresh = async () => {
    if (!slug || !hasValidSession) return;

    const ownerToken = getOwnerToken(slug);

    if (!ownerToken) {
      setError("La sesión del propietario no es válida.");
      return;
    }

    await Promise.all([
      fetchTree(slug),
      refresh(slug, ownerToken),
    ]);
  };

  const handleLogout = () => {
    clearDashboard();
    clearTree();
    logout();

    navigate(import.meta.env.BASE_URL, {
      replace: true,
    });
  };

  const handleSaveSettings = async (
    _settings: {
      allow_anonymous: boolean;
      allow_named_gifts: boolean;
      allow_virtual_gifts: boolean;
      allow_money_gifts: boolean;
    }
  ) => {
    setError(
      "La configuración todavía no está conectada al servicio de guardado."
    );
  };

  const errorMessage = dashboardError || treeError;

  if (!hasValidSession) {
    return (
      <main className="dashboard-page">
        <div className="dashboard-page__container">
          <div className="dashboard-page__error">
            <TreePine size={36} />

            <h1>Acceso no autorizado</h1>

            <p>
              Necesitas la sesión privada del propietario de este
              árbol para acceder al panel de administración.
            </p>

            <Link
              to={import.meta.env.BASE_URL}
              className="dashboard-page__button"
            >
              Volver al inicio
            </Link>
          </div>
        </div>
      </main>
    );
  }

  if (treeLoading && !tree) {
    return (
      <main className="dashboard-page">
        <div className="dashboard-page__container">
          <div className="dashboard-page__loading">
            <RefreshCw
              size={28}
              className="dashboard-page__spinner"
            />

            <p>Cargando tu árbol de Navidad...</p>
          </div>
        </div>
      </main>
    );
  }

  if (!tree) {
    return (
      <main className="dashboard-page">
        <div className="dashboard-page__container">
          <div className="dashboard-page__error">
            <TreePine size={36} />

            <h1>No se pudo cargar tu árbol</h1>

            <p>
              {treeError ||
                "No encontramos el árbol solicitado."}
            </p>

            <Link
              to={import.meta.env.BASE_URL}
              className="dashboard-page__button"
            >
              Volver al inicio
            </Link>
          </div>
        </div>
      </main>
    );
  }

  // Evita mostrar accidentalmente datos de otro árbol.
  if (tree.tree.slug !== slug) {
    return (
      <main className="dashboard-page">
        <div className="dashboard-page__container">
          <div className="dashboard-page__loading">
            <RefreshCw
              size={28}
              className="dashboard-page__spinner"
            />

            <p>Verificando el árbol...</p>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="dashboard-page">
      <div className="dashboard-page__container">
        <header className="dashboard-page__header">
          <div className="dashboard-page__brand">
            <span className="dashboard-page__brand-icon">
              <TreePine size={25} />
            </span>

            <div>
              <span className="dashboard-page__eyebrow">
                MI ÁRBOL DE NAVIDAD
              </span>

              <h1 className="dashboard-page__heading">
                Panel de administración
              </h1>
            </div>
          </div>

          <div className="dashboard-page__header-actions">
            <button
              type="button"
              className="dashboard-page__icon-button"
              onClick={handleRefresh}
              disabled={treeLoading || giftsLoading}
              aria-label="Actualizar panel"
              title="Actualizar panel"
            >
              <RefreshCw
                size={18}
                className={
                  treeLoading || giftsLoading
                    ? "dashboard-page__spinner"
                    : ""
                }
              />
            </button>

            <button
              type="button"
              className="dashboard-page__logout"
              onClick={handleLogout}
            >
              <LogOut size={17} />
              Cerrar sesión
            </button>
          </div>
        </header>

        <section className="dashboard-page__welcome">
          <div className="dashboard-page__welcome-content">
            <span className="dashboard-page__eyebrow">
              TU ESPACIO NAVIDEÑO
            </span>

            <h2>
              ¡Hola! Este es tu árbol,
              <br />
              <span>{tree.tree.name}</span>
            </h2>

            <p>
              Administra tus regalos y comparte la alegría de la
              Navidad con las personas que más quieres.
            </p>

            <div className="dashboard-page__welcome-actions">
              <a
                href={publicTreeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="dashboard-page__button"
              >
                <ExternalLink size={17} />
                Ver árbol público
              </a>

              <button
                type="button"
                className="dashboard-page__button dashboard-page__button--secondary"
                onClick={handleCopyLink}
              >
                <Share2 size={17} />
                {copied ? "Enlace copiado" : "Compartir árbol"}
              </button>
            </div>
          </div>
        </section>

        {errorMessage && (
          <div
            className="dashboard-page__alert"
            role="alert"
          >
            <p>{errorMessage}</p>

            <button
              type="button"
              onClick={() => setError(null)}
              aria-label="Cerrar mensaje"
            >
              ×
            </button>
          </div>
        )}

        <section className="dashboard-page__section">
          <div className="dashboard-page__section-header">
            <div>
              <h2>Resumen de actividad</h2>

              <p>
                Consulta los regalos registrados en tu árbol.
              </p>
            </div>
          </div>

          <TreeStatistics
            totalGifts={statistics.totalGifts}
            virtualGifts={statistics.virtualGifts}
            moneyGifts={statistics.moneyGifts}
            totalVisitors={statistics.totalVisitors}
            loading={giftsLoading}
          />
        </section>

        <section className="dashboard-page__section">
          <div className="dashboard-page__section-header">
            <div>
              <h2>Regalos recibidos</h2>

              <p>
                Aquí podrás consultar los regalos y mensajes que
                te envíen.
              </p>
            </div>
          </div>

          <GiftList
            gifts={gifts}
            loading={giftsLoading}
          />
        </section>

        <section className="dashboard-page__section">
          <TreeSettings
            initialSettings={{
              allow_anonymous:
                tree.settings.allow_anonymous,
              allow_named_gifts:
                tree.settings.allow_named_gifts,
              allow_virtual_gifts:
                tree.settings.allow_virtual_gifts,
              allow_money_gifts:
                tree.settings.allow_money_gifts,
            }}
            onSave={handleSaveSettings}
          />
        </section>

        <footer className="dashboard-page__footer">
          <p>
            Mi Árbol de Navidad · Un espacio para compartir
            momentos especiales.
          </p>

          <Link to={import.meta.env.BASE_URL}>
            Volver al inicio
          </Link>
        </footer>
      </div>
    </main>
  );
}
