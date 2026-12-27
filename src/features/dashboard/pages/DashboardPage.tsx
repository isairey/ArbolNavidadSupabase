
import { useEffect, useMemo } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  Gift,
  Settings,
  ExternalLink,
  Share2,
  LogOut,
  TreePine,
  RefreshCw,
} from "lucide-react";

import { useAuth } from "../../auth/hooks/useAuth";
import { useDashboard } from "../hooks/useDashboard";

import GiftsReceived from "../components/GiftsReceived";
import GiftList from "../components/GiftList";
import TreeSettings from "../components/TreeSettings";
import TreeStatistics from "../components/TreeStatistics";

import { useTree } from "../../trees/hooks/useTree";
import { getOwnerToken } from "../../../utils/security.utils";

export default function DashboardPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();

  const { logout } = useAuth();
  const {
    tree,
    loading: treeLoading,
    error: treeError,
    fetchTree,
  } = useTree();

  const {
    gifts,
    statistics,
    isLoading,
    error,
    refresh,
    clearDashboard,
    setError,
  } = useDashboard();

  useEffect(() => {
    if (!slug) {
      navigate("/", { replace: true });
      return;
    }

    void fetchTree(slug);
  }, [slug, fetchTree, navigate]);

  const publicTreeUrl = useMemo(() => {
    if (!slug) return "";
    return `${window.location.origin}/arbol/${slug}`;
  }, [slug]);

  const handleLogout = () => {
    clearDashboard();
    logout();
    navigate("/", { replace: true });
  };

  const handleRefresh = async () => {
    await refresh();
  };

  const handleSaveSettings = async () => {
    setError(
      "La actualización de configuraciones estará disponible cuando se conecte el servicio seguro del propietario."
    );
  };

  const handleSelectGift = () => {
    setError(
      "La administración individual de regalos estará disponible próximamente."
    );
  };

  const handleShare = async () => {
    if (!publicTreeUrl) return;

    try {
      await navigator.clipboard.writeText(publicTreeUrl);
      window.alert("Enlace del árbol copiado correctamente.");
    } catch {
      window.prompt("Copia el enlace de tu árbol:", publicTreeUrl);
    }
  };

  if (!slug) {
    return null;
  }

  if (treeLoading) {
    return (
      <main className="dashboard-page">
        <div className="dashboard-loading">
          <span className="dashboard-loading__spinner" />
          <p>Cargando tu árbol...</p>
        </div>
      </main>
    );
  }

  if (treeError || !tree) {
    return (
      <main className="dashboard-page">
        <section className="dashboard-error">
          <TreePine size={36} />

          <h1>No encontramos tu árbol</h1>

          <p>
            Comprueba el enlace o intenta acceder nuevamente.
          </p>

          <Link to="/" className="ui-button ui-button--primary">
            Volver al inicio
          </Link>
        </section>
      </main>
    );
  }

  return (
    <main className="dashboard-page">
      <div className="dashboard-container">
        <header className="dashboard-header">
          <div className="dashboard-header__brand">
            <span className="dashboard-header__icon">
              <TreePine size={25} />
            </span>

            <div>
              <span className="dashboard-header__eyebrow">
                MI ÁRBOL DE NAVIDAD
              </span>

              <h1>Panel de administración</h1>
            </div>
          </div>

          <div className="dashboard-header__actions">
            <button
              type="button"
              className="dashboard-action"
              onClick={handleShare}
            >
              <Share2 size={17} />
              Compartir
            </button>

            <Link
              to={`/arbol/${slug}`}
              target="_blank"
              className="dashboard-action"
            >
              <ExternalLink size={17} />
              Ver árbol
            </Link>

            <button
              type="button"
              className="dashboard-action dashboard-action--logout"
              onClick={handleLogout}
            >
              <LogOut size={17} />
              Salir
            </button>
          </div>
        </header>

        <section className="dashboard-welcome">
          <div>
            <span className="dashboard-welcome__eyebrow">
              TU ESPACIO NAVIDEÑO
            </span>

            <h2>{tree.tree.name}</h2>

            <p>
              Administra tu árbol y consulta los regalos que
              recibas.
            </p>
          </div>

          <button
            type="button"
            className="dashboard-refresh"
            onClick={handleRefresh}
            disabled={isLoading}
          >
            <RefreshCw
              size={17}
              className={isLoading ? "is-spinning" : ""}
            />
            Actualizar
          </button>
        </section>

        {(error || treeError) && (
          <div className="dashboard-alert" role="alert">
            {error || treeError}
          </div>
        )}

        <section className="dashboard-section">
          <div className="dashboard-section__heading">
            <div>
              <h2>Resumen</h2>
              <p>Actividad registrada en tu árbol.</p>
            </div>
          </div>

          <GiftsReceived
            total={statistics.totalGifts}
            virtualGifts={statistics.virtualGifts}
            moneyGifts={statistics.moneyGifts}
            unreadMessages={0}
            loading={isLoading}
          />

          <TreeStatistics
            totalGifts={statistics.totalGifts}
            virtualGifts={statistics.virtualGifts}
            moneyGifts={statistics.moneyGifts}
            totalVisitors={statistics.totalVisitors}
            loading={isLoading}
          />
        </section>

        <section className="dashboard-section">
          <div className="dashboard-section__heading">
            <div>
              <h2>Regalos recibidos</h2>
              <p>Consulta los mensajes de tus visitantes.</p>
            </div>

            <span className="dashboard-section__count">
              {statistics.totalGifts}
            </span>
          </div>

          <GiftList
            gifts={gifts}
            loading={isLoading}
            onSelect={handleSelectGift}
          />
        </section>

        <section className="dashboard-section">
          <div className="dashboard-section__heading">
            <div>
              <h2>Configuración del árbol</h2>
              <p>
                Controla qué tipos de regalos pueden enviarte.
              </p>
            </div>

            <Settings size={21} />
          </div>

          <TreeSettings
            initialSettings={{
              allow_anonymous: tree.settings.allow_anonymous,
              allow_named_gifts: tree.settings.allow_named_gifts,
              allow_virtual_gifts: tree.settings.allow_virtual_gifts,
              allow_money_gifts: tree.settings.allow_money_gifts,
            }}
            onSave={handleSaveSettings}
          />
        </section>

        <section className="dashboard-payment-notice">
          <div className="dashboard-payment-notice__icon">
            <Gift size={22} />
          </div>

          <div>
            <h3>Regalos económicos</h3>

            <p>
              La integración de pagos se encuentra en desarrollo.
              No se aceptan ni procesan pagos por el momento.
            </p>

            <span>En desarrollo</span>
          </div>
        </section>

        <footer className="dashboard-footer">
          <span>Mi Árbol de Navidad</span>
          <span>Un espacio para compartir la magia navideña.</span>
        </footer>
      </div>
    </main>
  );
}
