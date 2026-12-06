"use client";

import React from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "./ThemeContext";

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      role="switch"
      aria-checked={!isDark}
      aria-label={isDark ? "Switch to Pearl Glass Light Mode" : "Switch to Obsidian Glass Dark Mode"}
      className="liquid-pill group relative flex h-9 items-center gap-2 rounded-full px-3 text-xs font-semibold transition-all duration-300"
    >
      <span className="relative flex h-5 w-5 items-center justify-center overflow-hidden">
        <Sun
          className={`absolute h-4 w-4 text-amber-500 transition-all duration-300 ${
            isDark ? "scale-0 rotate-90 opacity-0" : "scale-100 rotate-0 opacity-100"
          }`}
        />
        <Moon
          className={`absolute h-4 w-4 text-[#00E5FF] transition-all duration-300 ${
            isDark ? "scale-100 rotate-0 opacity-100" : "scale-0 -rotate-90 opacity-0"
          }`}
        />
      </span>
      <span className="hidden sm:inline">{isDark ? "Obsidian" : "Pearl"}</span>
    </button>
  );
}
