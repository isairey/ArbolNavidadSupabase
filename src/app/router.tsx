
import { createBrowserRouter } from "react-router-dom";

function HomePage() {
  return (
    <main style={{ padding: "40px", textAlign: "center" }}>
      <h1>Mi Árbol de Navidad 🎄</h1>
      <p>Un lugar para compartir regalos y buenos deseos.</p>
    </main>
  );
}

export const router = createBrowserRouter([
  {
    path: "/",
    element: <HomePage />,
  },
]);
