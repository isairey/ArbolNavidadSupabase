/*
import {
  createBrowserRouter,
  Link,
  Outlet,
  useLocation,
} from "react-router-dom";

import MainLayout from "../layouts/MainLayout";

import HomePage from "../features/trees/pages/HomePage";
import CreateTreePage from "../features/trees/pages/CreateTreePage";
import PublicTreePage from "../features/trees/pages/PublicTreePage";

import SendGiftPage from "../features/gifts/pages/SendGiftPage";
import DashboardPage from "../features/dashboard/pages/DashboardPage";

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
        element: <CreateTreePage />,
      },
      {
        path: "/arbol/:slug",
        element: <PublicTreePage />,
      },
      {
        path: "/arbol/:slug/regalo",
        element: <SendGiftPage />,
      },
      {
        path: "/admin/:slug",
        element: <DashboardPage />,
      },
      {
        path: "/admin/:slug/regalos",
        element: (
          <RoutePlaceholder title="Regalos recibidos" />
        ),
      },
      {
        path: "/admin/:slug/configuracion",
        element: (
          <RoutePlaceholder title="Configuración del árbol" />
        ),
      },
      {
        path: "*",
        element: <RoutePlaceholder title="Página no encontrada" />,
      },
    ],
  },
]);
*/





import {
  createBrowserRouter,
  Link,
  Outlet,
  useLocation,
} from "react-router-dom";

import MainLayout from "../layouts/MainLayout";

import HomePage from "../features/trees/pages/HomePage";
import CreateTreePage from "../features/trees/pages/CreateTreePage";
import PublicTreePage from "../features/trees/pages/PublicTreePage";

import SendGiftPage from "../features/gifts/pages/SendGiftPage";
import DashboardPage from "../features/dashboard/pages/DashboardPage";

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

function AppLayout() {
  return (
    <MainLayout>
      <Outlet />
    </MainLayout>
  );
}

export const router = createBrowserRouter(
  [
    {
      element: <AppLayout />,
      children: [
        {
          path: "/",
          element: <HomePage />,
        },
        {
          path: "/crear",
          element: <CreateTreePage />,
        },
        {
          path: "/arbol/:slug",
          element: <PublicTreePage />,
        },
        {
          path: "/arbol/:slug/regalo",
          element: <SendGiftPage />,
        },
        {
          path: "/admin/:slug",
          element: <DashboardPage />,
        },
        {
          path: "/admin/:slug/regalos",
          element: <RoutePlaceholder title="Regalos recibidos" />,
        },
        {
          path: "/admin/:slug/configuracion",
          element: <RoutePlaceholder title="Configuración del árbol" />,
        },
        {
          path: "*",
          element: <RoutePlaceholder title="Página no encontrada" />,
        },
      ],
    },
  ],
  {
    basename: import.meta.env.BASE_URL,
  }
);
