
import {
  createBrowserRouter,
  Link,
  Outlet,
  useLocation,
  useParams,
} from "react-router-dom";

import MainLayout from "../layouts/MainLayout";
import HomePage from "../features/trees/pages/HomePage";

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

function AppLayout() {
  return (
    <MainLayout>
      <Outlet />
    </MainLayout>
  );
}

export const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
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
    ],
  },
]);
