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

// Status colours as soft tinted pills/alerts, matching the Tailwind tokens in index.css.
const TONES = {
  success: { bg: "var(--success-bg)", fg: "var(--success)" },
  error: { bg: "var(--danger-bg)", fg: "var(--danger)" },
  warning: { bg: "var(--warning-bg)", fg: "var(--warning)" },
  info: { bg: "var(--info-bg)", fg: "var(--info)" },
  primary: { bg: "var(--warning-bg)", fg: "var(--accent-text)" },
};

const DISPLAY_FONT = '"Anton", "Impact", sans-serif';
const MONO_FONT = '"IBM Plex Mono", ui-monospace, monospace';

// MUI pages (event list, forms, admin) share the palette and component look of the Tailwind pages.
function buildMuiTheme(mode) {
  const dark = mode === "dark";
  return createTheme({
    palette: {
      mode,
      // primary.main is used for text/links/focus, so it is the readable accent;
      // contained buttons get the bright amber fill via the overrides below.
      primary: dark
        ? { main: "#ffb020", contrastText: "#0e0e10" }
        : { main: "#9a5800", contrastText: "#ffffff" },
      success: dark ? { main: "#5fd39a", contrastText: "#0e0e10" } : { main: "#1f7a4d" },
      error: dark ? { main: "#ff8a7a", contrastText: "#0e0e10" } : { main: "#b42318" },
      warning: { main: "#ffb020", contrastText: "#16151a" },
      info: dark ? { main: "#9bb8ff", contrastText: "#0e0e10" } : { main: "#1d4ed8" },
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
      button: { textTransform: "none", fontWeight: 600, letterSpacing: 0 },
      // Page titles use the display face, like the home and event pages.
      h3: { fontFamily: DISPLAY_FONT, fontWeight: 400, textTransform: "uppercase", letterSpacing: "0.01em" },
      h4: { fontFamily: DISPLAY_FONT, fontWeight: 400, textTransform: "uppercase", letterSpacing: "0.01em", fontSize: "2.6rem", lineHeight: 1.05 },
      h5: { fontWeight: 600, letterSpacing: "-0.01em" },
      h6: { fontWeight: 600, letterSpacing: "-0.005em" },
      overline: { fontFamily: MONO_FONT, letterSpacing: "0.12em" },
    },
    shape: { borderRadius: 12 },
    components: {
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: {
          root: {
            borderRadius: 999,
            minHeight: 44,
            padding: "10px 22px",
            fontSize: "0.95rem",
            transition: "background-color .15s, border-color .15s, filter .15s, transform .15s, box-shadow .15s",
            "&:active": { transform: "translateY(1px)" },
          },
          sizeSmall: { minHeight: 34, padding: "6px 14px", fontSize: "0.85rem" },
          sizeLarge: { minHeight: 52, padding: "12px 28px", fontSize: "1.05rem" },
          containedPrimary: {
            backgroundColor: "var(--accent)",
            color: "var(--accent-fg)",
            boxShadow: "0 6px 18px rgba(255, 176, 32, 0.28)",
            "&:hover": {
              backgroundColor: "var(--accent)",
              filter: "brightness(0.95)",
              boxShadow: "0 8px 22px rgba(255, 176, 32, 0.36)",
            },
            "&.Mui-disabled": { backgroundColor: "var(--surface-2)", color: "var(--subtle)", boxShadow: "none" },
          },
          outlinedPrimary: {
            color: "var(--fg)",
            borderColor: "var(--line-strong)",
            "&:hover": { borderColor: "var(--fg)", backgroundColor: "transparent" },
          },
          textPrimary: {
            color: "var(--fg)",
            "&:hover": { backgroundColor: "var(--surface-2)" },
          },
        },
      },
      MuiButtonGroup: {
        defaultProps: { disableElevation: true },
        // Render grouped actions as separate pills rather than a fused bar.
        styleOverrides: {
          root: { gap: 8, boxShadow: "none" },
          grouped: { borderRadius: "999px !important", border: "none !important", minWidth: 0 },
        },
      },
      MuiIconButton: {
        styleOverrides: {
          root: { "&:hover": { backgroundColor: "var(--surface-2)" } },
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: { backgroundImage: "none" },
          rounded: { borderRadius: 20 },
          elevation: { border: "1px solid var(--line)", boxShadow: "var(--elev-card)" },
        },
      },
      MuiCard: {
        defaultProps: { elevation: 0 },
        styleOverrides: {
          root: {
            borderRadius: 20,
            border: "1px solid var(--line)",
            backgroundColor: "var(--surface)",
            boxShadow: "none",
            transition: "box-shadow .2s, transform .2s, border-color .2s",
            "&:hover": { boxShadow: "var(--elev-card)", borderColor: "var(--line-strong)" },
          },
        },
      },
      MuiCardContent: {
        styleOverrides: { root: { padding: 20, "&:last-child": { paddingBottom: 20 } } },
      },
      MuiCardActions: {
        styleOverrides: { root: { padding: "0 20px 20px" } },
      },
      MuiChip: {
        styleOverrides: {
          root: ({ ownerState }) => {
            const tone = TONES[ownerState.color];
            const base = { borderRadius: 999, fontWeight: 600 };
            if (ownerState.variant === "outlined") {
              return { ...base, borderColor: "var(--line-strong)", color: "var(--fg-dim)" };
            }
            return tone
              ? { ...base, backgroundColor: tone.bg, color: tone.fg }
              : { ...base, backgroundColor: "var(--surface-2)", color: "var(--fg-dim)" };
          },
          // Sentence case: status values arrive lowercase ("pending"), counts don't need Title Case.
          label: { paddingLeft: 10, paddingRight: 10, "&::first-letter": { textTransform: "uppercase" } },
        },
      },
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            borderRadius: 12,
            backgroundColor: "var(--surface)",
            "& .MuiOutlinedInput-notchedOutline": { borderColor: "var(--line-strong)" },
            "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "var(--fg-dim)" },
            "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: "var(--accent)", borderWidth: 2 },
            "&.Mui-focused": { boxShadow: "var(--ring)" },
          },
        },
      },
      MuiInputLabel: {
        styleOverrides: { root: { "&.Mui-focused": { color: "var(--accent-text)" } } },
      },
      MuiMenu: {
        styleOverrides: {
          paper: { borderRadius: 14, border: "1px solid var(--line)", boxShadow: "var(--elev-pop)", marginTop: 6 },
          list: { padding: 6 },
        },
      },
      MuiMenuItem: {
        styleOverrides: {
          root: {
            borderRadius: 8,
            minHeight: 40,
            "&.Mui-selected, &.Mui-selected:hover": { backgroundColor: "var(--warning-bg)", color: "var(--accent-text)" },
          },
        },
      },
      MuiBackdrop: {
        styleOverrides: {
          root: {
            "&:not(.MuiBackdrop-invisible)": { backgroundColor: "rgba(8, 8, 10, 0.55)", backdropFilter: "blur(4px)" },
          },
        },
      },
      MuiDialog: {
        styleOverrides: {
          paper: { borderRadius: 24, border: "1px solid var(--line)", boxShadow: "var(--elev-pop)", backgroundColor: "var(--surface)" },
        },
      },
      MuiDialogTitle: {
        styleOverrides: {
          root: { fontFamily: DISPLAY_FONT, fontWeight: 400, textTransform: "uppercase", fontSize: "1.9rem", lineHeight: 1.1, padding: "24px 24px 12px" },
        },
      },
      MuiDialogContent: { styleOverrides: { root: { padding: "8px 24px" } } },
      MuiDialogActions: {
        styleOverrides: { root: { padding: "16px 24px 24px", gap: 8, "& > :not(style) ~ :not(style)": { marginLeft: 0 } } },
      },
      MuiAlert: {
        styleOverrides: {
          root: ({ ownerState }) => {
            const tone = TONES[ownerState.severity === "error" ? "error" : ownerState.severity] || TONES.info;
            return {
              borderRadius: 14,
              alignItems: "center",
              ...(ownerState.variant === "standard" && {
                backgroundColor: tone.bg,
                color: tone.fg,
                "& .MuiAlert-icon": { color: tone.fg },
              }),
            };
          },
        },
      },
      MuiPaginationItem: {
        styleOverrides: {
          root: {
            borderRadius: 999,
            fontWeight: 600,
            "&.Mui-selected, &.Mui-selected:hover": { backgroundColor: "var(--accent)", color: "var(--accent-fg)" },
          },
        },
      },
      MuiTableCell: {
        styleOverrides: {
          root: { borderColor: "var(--line)" },
          head: { fontFamily: MONO_FONT, fontSize: "0.75rem", letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--subtle)" },
        },
      },
      MuiTabs: {
        styleOverrides: { indicator: { height: 3, borderRadius: 3, backgroundColor: "var(--accent)" } },
      },
      MuiTab: {
        styleOverrides: { root: { textTransform: "none", fontWeight: 600, "&.Mui-selected": { color: "var(--fg)" } } },
      },
      MuiTooltip: {
        styleOverrides: { tooltip: { backgroundColor: "var(--fg)", color: "var(--bg)", borderRadius: 8, fontSize: "0.8rem" } },
      },
      MuiLinearProgress: {
        styleOverrides: { root: { borderRadius: 999, height: 6, backgroundColor: "var(--surface-2)" }, bar: { borderRadius: 999 } },
      },
    },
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
