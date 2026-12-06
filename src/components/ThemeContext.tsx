"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

export type ThemeMode = "dark" | "light";

interface ThemeContextValue {
  theme: ThemeMode;
  toggleTheme: () => void;
  setTheme: (mode: ThemeMode) => void;
  themeChangeCount: number;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: "dark",
  toggleTheme: () => {},
  setTheme: () => {},
  themeChangeCount: 0,
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<ThemeMode>("dark");
  const [themeChangeCount, setThemeChangeCount] = useState(0);

  useEffect(() => {
    const attr = document.documentElement.getAttribute("data-theme");
    if (attr === "light" || attr === "dark") {
      setThemeState(attr);
    } else {
      try {
        const stored = localStorage.getItem("rokon-theme");
        if (stored === "light" || stored === "dark") {
          setThemeState(stored);
          document.documentElement.setAttribute("data-theme", stored);
        }
      } catch {
        // Ignore storage errors
      }
    }
  }, []);

  const setTheme = (mode: ThemeMode) => {
    setThemeState(mode);
    setThemeChangeCount((c) => c + 1);
    document.documentElement.setAttribute("data-theme", mode);
    document.documentElement.style.colorScheme = mode;
    try {
      localStorage.setItem("rokon-theme", mode);
    } catch {
      // Ignore storage errors
    }
  };

  const toggleTheme = () => {
    setTheme(theme === "dark" ? "light" : "dark");
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, setTheme, themeChangeCount }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
