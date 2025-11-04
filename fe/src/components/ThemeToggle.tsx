import React from "react";
import { useTheme } from "../contexts/ThemeContext";

export const ThemeToggle: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  return (
    <label
      className="theme-switch inline-flex items-center cursor-pointer select-none"
      aria-label={`Switch to ${isDark ? "light" : "dark"} mode`}
    >
      <input
        type="checkbox"
        className="theme-switch-input sr-only"
        checked={isDark}
        onChange={toggleTheme}
      />
      <span className="theme-switch-track">
        <span className="theme-switch-thumb" />
      </span>
    </label>
  );
};
