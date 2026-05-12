import { createContext, useContext, useEffect, useState, ReactNode } from "react";

type Theme = "enterprise" | "glassmorphic" | "funky";

interface ThemeContextType {
  theme: Theme;
  setTheme: (theme: Theme) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>("enterprise");

  useEffect(() => {
    const savedTheme = localStorage.getItem("worksphere-theme") as Theme;
    if (savedTheme && ["enterprise", "glassmorphic", "funky"].includes(savedTheme)) {
      setTheme(savedTheme);
    }
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove("theme-enterprise", "theme-glassmorphic", "theme-funky");
    root.classList.add(`theme-${theme}`);
    localStorage.setItem("worksphere-theme", theme);
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useTheme must be used within ThemeProvider");
  return context;
}
