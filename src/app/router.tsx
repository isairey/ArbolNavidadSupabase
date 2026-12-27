
import {
  createBrowserRouter,
  Link,
  useLocation,
  useParams,
} from "react-router-dom";

function HomePage() {
  return (
    <main className="app-placeholder">
      <span className="app-placeholder__icon">🎄</span>
      <h1>Mi Árbol de Navidad</h1>
      <p>Un lugar para compartir regalos y buenos deseos.</p>
      <Link to="/crear" className="app-placeholder__link">
        Crear mi árbol
      </Link>
    </main>
  );
}

function RoutePlaceholder({ title }: { title: string }) {
  const location = useLocation();

  return (
    <main className="app-placeholder">
      <span className="app-placeholder__icon">🎄</span>
      <h1>{title}</h1>
      <p>Estamos preparando esta experiencia navideña.</p>
      <small>{location.pathname}</small>
      <Link to="/" className="app-placeholder__link">
        Volver al inicio
      </Link>
    </main>
  );
}

function PublicTreeRoute() {
  const { slug } = useParams();

  return <RoutePlaceholder title={`Árbol de ${slug}`} />;
}

function AdminRoute() {
  const { slug } = useParams();

  return <RoutePlaceholder title={`Administración de ${slug}`} />;
}

export const router = createBrowserRouter([
  {
    path: "/",
    element: <HomePage />,
  },
  {
    path: "/crear",
    element: <RoutePlaceholder title="Crear mi árbol" />,
  },
  {
    path: "/arbol/:slug",
    element: <PublicTreeRoute />,
  },
  {
    path: "/arbol/:slug/regalo",
    element: <RoutePlaceholder title="Enviar un regalo" />,
  },
  {
    path: "/admin/:slug",
    element: <AdminRoute />,
  },
  {
    path: "/admin/:slug/regalos",
    element: <AdminRoute />,
  },
  {
    path: "/admin/:slug/configuracion",
    element: <AdminRoute />,
  },
  {
    path: "*",
    element: <RoutePlaceholder title="Página no encontrada" />,
  },
]);
