
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type ThemeMode = "light" | "dark";

export interface ThemeColors {
  background: string;
  surface: string;
  surfaceSecondary: string;
  primary: string;
  primaryHover: string;
  primarySoft: string;
  accent: string;
  text: string;
  textSecondary: string;
  border: string;
  success: string;
  danger: string;
  shadow: string;
}

interface ThemeContextValue {
  theme: ThemeMode;
  colors: ThemeColors;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
}

const lightColors: ThemeColors = {
  background: "#F8F6EF",
  surface: "#FFFFFF",
  surfaceSecondary: "#F1EFE6",
  primary: "#24543A",
  primaryHover: "#193F2B",
  primarySoft: "#E8EFE8",
  accent: "#C6A45B",
  text: "#25352B",
  textSecondary: "#747B70",
  border: "#E7E4D9",
  success: "#397A50",
  danger: "#B94C4C",
  shadow: "rgba(36, 84, 58, 0.08)",
};

const darkColors: ThemeColors = {
  background: "#17231B",
  surface: "#202D24",
  surfaceSecondary: "#29382D",
  primary: "#A8C9A8",
  primaryHover: "#C1DCC1",
  primarySoft: "#304536",
  accent: "#D6B875",
  text: "#F3F1E8",
  textSecondary: "#B0B9AE",
  border: "#39483D",
  success: "#83B98E",
  danger: "#E58A8A",
  shadow: "rgba(0, 0, 0, 0.20)",
};

const ThemeContext = createContext<ThemeContextValue | undefined>(
  undefined
);

interface ThemeProviderProps {
  children: ReactNode;
  initialTheme?: ThemeMode;
}

export function ThemeProvider({
  children,
  initialTheme = "light",
}: ThemeProviderProps) {
  const [theme, setTheme] = useState<ThemeMode>(initialTheme);

  const colors = useMemo(
    () => (theme === "light" ? lightColors : darkColors),
    [theme]
  );

  const toggleTheme = () => {
    setTheme((current) =>
      current === "light" ? "dark" : "light"
    );
  };

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
  }, [theme]);

  const value = useMemo(
    () => ({
      theme,
      colors,
      setTheme,
      toggleTheme,
    }),
    [theme, colors]
  );

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error(
      "useTheme debe utilizarse dentro de un ThemeProvider."
    );
  }

  return context;
}
