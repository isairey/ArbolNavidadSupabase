
import { RouterProvider } from "react-router-dom";

import { router } from "./router";
import { AuthProvider } from "./providers/AuthProvider";
import { ThemeProvider } from "./providers/ThemeProvider";

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <RouterProvider
          router={router}
          fallbackElement={
            <main className="app-loading">
              <span className="app-loading__icon">🎄</span>
              <p>Preparando la magia navideña...</p>
            </main>
          }
        />
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
