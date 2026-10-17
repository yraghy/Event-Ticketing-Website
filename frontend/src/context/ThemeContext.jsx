import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { ThemeProvider as MuiThemeProvider, createTheme } from "@mui/material/styles";

const STORAGE_KEY = "theme";
const ThemeContext = createContext(null);

function readStoredTheme() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === "light" || stored === "dark") return stored;
  } catch {
    // Storage can be unavailable (private mode); fall back to the OS setting.
  }
  return null;
}

function systemTheme() {
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

// MUI pages (event list, forms, admin tables) share the same palette as the Tailwind pages.
function buildMuiTheme(mode) {
  const dark = mode === "dark";
  return createTheme({
    palette: {
      mode,
      primary: dark
        ? { main: "#ffb020", contrastText: "#0e0e10" }
        : { main: "#9a5800", contrastText: "#ffffff" },
      background: dark
        ? { default: "#0e0e10", paper: "#1a1a1f" }
        : { default: "#f7f5f0", paper: "#ffffff" },
      text: dark
        ? { primary: "#f4f1ea", secondary: "#a7a39a" }
        : { primary: "#16151a", secondary: "#5e5a52" },
      divider: dark ? "#2a2a30" : "#e2ded4",
    },
    typography: {
      fontFamily: '"IBM Plex Sans", system-ui, sans-serif',
      button: { textTransform: "none", fontWeight: 600 },
    },
    shape: { borderRadius: 8 },
  });
}

export function ThemeProvider({ children }) {
  const [userTheme, setUserTheme] = useState(readStoredTheme);
  const [osTheme, setOsTheme] = useState(systemTheme);
  const theme = userTheme || osTheme;

  // Track the OS setting until the user picks a theme themselves.
  useEffect(() => {
    const media = window.matchMedia?.("(prefers-color-scheme: dark)");
    if (!media) return undefined;
    const onChange = (event) => setOsTheme(event.matches ? "dark" : "light");
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setUserTheme(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Not persisted; the choice still applies for this visit.
    }
  };

  const muiTheme = useMemo(() => buildMuiTheme(theme), [theme]);

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      <MuiThemeProvider theme={muiTheme}>{children}</MuiThemeProvider>
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);
