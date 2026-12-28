
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

interface OwnerSession {
  treeSlug: string;
  ownerToken: string;
}

interface AuthContextValue {
  session: OwnerSession | null;
  isAuthenticated: boolean;
  setOwnerSession: (treeSlug: string, ownerToken: string) => void;
  getOwnerToken: (treeSlug: string) => string | null;
  logout: () => void;
}

interface AuthProviderProps {
  children: ReactNode;
}

const STORAGE_KEY = "mi-arbol-owner-session";

export const AuthContext = createContext<AuthContextValue | undefined>(
  undefined
);

/**
 * Valida la estructura de una sesión.
 */
function isValidSession(value: unknown): value is OwnerSession {
  if (
    typeof value !== "object" ||
    value === null ||
    !("treeSlug" in value) ||
    !("ownerToken" in value)
  ) {
    return false;
  }

  return (
    typeof value.treeSlug === "string" &&
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value.treeSlug) &&
    typeof value.ownerToken === "string" &&
    /^[A-Za-z0-9_-]{43}$/.test(value.ownerToken)
  );
}

/**
 * Recupera la sesión almacenada en la pestaña actual.
 */
function getStoredSession(): OwnerSession | null {
  try {
    const stored = sessionStorage.getItem(STORAGE_KEY);

    if (!stored) {
      return null;
    }

    const parsed: unknown = JSON.parse(stored);

    if (!isValidSession(parsed)) {
      sessionStorage.removeItem(STORAGE_KEY);
      return null;
    }

    return {
      treeSlug: parsed.treeSlug,
      ownerToken: parsed.ownerToken,
    };
  } catch {
    try {
      sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      // El almacenamiento puede estar bloqueado por el navegador.
    }

    return null;
  }
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [session, setSession] = useState<OwnerSession | null>(
    getStoredSession
  );

  /**
   * Guarda la sesión privada del propietario.
   */
  const setOwnerSession = useCallback(
    (treeSlug: string, ownerToken: string) => {
      const normalizedSlug = treeSlug.trim().toLowerCase();
      const normalizedToken = ownerToken.trim();

      const newSession: OwnerSession = {
        treeSlug: normalizedSlug,
        ownerToken: normalizedToken,
      };

      if (!isValidSession(newSession)) {
        throw new Error(
          "Los datos de acceso del árbol no son válidos."
        );
      }

      try {
        sessionStorage.setItem(
          STORAGE_KEY,
          JSON.stringify(newSession)
        );
      } catch {
        throw new Error(
          "No fue posible guardar la sesión. Revisa la configuración de almacenamiento de tu navegador."
        );
      }

      setSession(newSession);
    },
    []
  );

  /**
   * Recupera el token únicamente para el árbol correspondiente.
   */
  const getOwnerToken = useCallback(
    (treeSlug: string): string | null => {
      const normalizedSlug = treeSlug.trim().toLowerCase();

      if (!session || session.treeSlug !== normalizedSlug) {
        return null;
      }

      return session.ownerToken;
    },
    [session]
  );

  /**
   * Cierra la sesión del propietario.
   */
  const logout = useCallback(() => {
    try {
      sessionStorage.removeItem(STORAGE_KEY);
    } finally {
      setSession(null);
    }
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      isAuthenticated: session !== null,
      setOwnerSession,
      getOwnerToken,
      logout,
    }),
    [session, setOwnerSession, getOwnerToken, logout]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

/**
 * Hook para acceder al contexto de autenticación.
 */
export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth debe utilizarse dentro de un AuthProvider."
    );
  }

  return context;
}
