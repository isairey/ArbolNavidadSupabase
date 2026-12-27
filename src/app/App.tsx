
import { RouterProvider } from "react-router-dom";
import { router } from "./router";

function App() {
  return (
    <RouterProvider
      router={router}
      fallbackElement={
        <main className="app-loading">
          <span className="app-loading__icon">🎄</span>
          <p>Preparando la magia navideña...</p>
        </main>
      }
    />
  );
}

export default App;
