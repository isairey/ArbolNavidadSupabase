
import {
  createContext,
  useContext,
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

function getStoredSession(): OwnerSession | null {
  try {
    const stored = sessionStorage.getItem(STORAGE_KEY);

    if (!stored) return null;

    const parsed: unknown = JSON.parse(stored);

    if (
      typeof parsed !== "object" ||
      parsed === null ||
      !("treeSlug" in parsed) ||
      !("ownerToken" in parsed) ||
      typeof parsed.treeSlug !== "string" ||
      typeof parsed.ownerToken !== "string"
    ) {
      sessionStorage.removeItem(STORAGE_KEY);
      return null;
    }

    return {
      treeSlug: parsed.treeSlug,
      ownerToken: parsed.ownerToken,
    };
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [session, setSession] = useState<OwnerSession | null>(
    getStoredSession
  );

  const setOwnerSession = (
    treeSlug: string,
    ownerToken: string
  ) => {
    const normalizedSlug = treeSlug.trim().toLowerCase();
    const normalizedToken = ownerToken.trim();

    if (!normalizedSlug || !normalizedToken) {
      throw new Error("El árbol y el token son obligatorios.");
    }

    const newSession: OwnerSession = {
      treeSlug: normalizedSlug,
      ownerToken: normalizedToken,
    };

    sessionStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(newSession)
    );

    setSession(newSession);
  };

  const getOwnerToken = (treeSlug: string): string | null => {
    if (!session || session.treeSlug !== treeSlug) {
      return null;
    }

    return session.ownerToken;
  };

  const logout = () => {
    sessionStorage.removeItem(STORAGE_KEY);
    setSession(null);
  };

  const value: AuthContextValue = {
    session,
    isAuthenticated: session !== null,
    setOwnerSession,
    getOwnerToken,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth debe utilizarse dentro de un AuthProvider."
    );
  }

  return context;
}
