export const tokensDark = {
  black: {
    0: "#ffffff",
    100: "#e0e0e0",
    200: "#c0c0c0",
    300: "#a0a0a0",
    400: "#808080",
    500: "#606060",
    600: "#404040",
    700: "#303030",
    800: "#202020",
    900: "#101010",
    1000: "#000000",
  },
  purple: {
    50: "#ede7f6",
    100: "#d1c4e9",
    200: "#b39ddb",
    300: "#9575cd",
    400: "#7e57c2",
    500: "#673ab7",
    600: "#5e35b1",
    700: "#512da8",
    800: "#4527a0",
    900: "#311b92",
  },
};

function reverseTokens(tokens) {
  const reversedTokens = {};
  Object.entries(tokens).forEach(([key, val]) => {
    const keys = Object.keys(val);
    const values = Object.values(val);
    const length = keys.length;
    const reversedObj = {};
    for (let i = 0; i < length; i++) {
      reversedObj[keys[i]] = values[length - i - 1];
    }
    reversedTokens[key] = reversedObj;
  });
  return reversedTokens;
}

export const tokensLight = reverseTokens(tokensDark);

const colors = {
  dark: {
    primary: { main: "#7c5cfa", light: "rgba(124, 92, 250, 0.16)", dark: "#6344e0", contrastText: "#ffffff" },
    secondary: { main: "#a5b4fc" },
    neutral: { main: "#131624", light: "#1c2035" },
    accent: { main: "#8b6dff", light: "#b6a3ff" },
    background: { default: "#0a0c14", paper: "#111420", alt: "#181c2e" },
    text: { primary: "#f8fafc", secondary: "#94a3b8" },
    divider: "rgba(148, 163, 184, 0.14)",
    success: { main: "#10b981", dark: "#059669", contrastText: "#ffffff" },
    error: { main: "#f43f5e", dark: "#e11d48", contrastText: "#ffffff" },
    info: { main: "#38bdf8", dark: "#0284c7", contrastText: "#ffffff" },
  },
  light: {
    primary: { main: "#6344e0", light: "rgba(99, 68, 224, 0.10)", dark: "#4f32c7", contrastText: "#ffffff" },
    secondary: { main: "#475569" },
    neutral: { main: "#0f172a", light: "#1e293b" },
    accent: { main: "#6c4ef6", light: "#a78bfa" },
    background: { default: "#f4f6fb", paper: "#ffffff", alt: "#eef2ff" },
    text: { primary: "#0f172a", secondary: "#475569" },
    divider: "rgba(15, 23, 42, 0.09)",
    success: { main: "#059669", dark: "#047857", contrastText: "#ffffff" },
    error: { main: "#e11d48", dark: "#be123c", contrastText: "#ffffff" },
    info: { main: "#0284c7", dark: "#0369a1", contrastText: "#ffffff" },
  },
};

const font = ['"Plus Jakarta Sans"', '"Inter"', "system-ui", "sans-serif"].join(",");

export const themeSettings = (mode) => {
  const isDark = mode === "dark";
  const palette = colors[isDark ? "dark" : "light"];

  return {
    palette: { mode: isDark ? "dark" : "light", ...palette },
    shape: { borderRadius: 12 },
    typography: {
      fontFamily: font,
      fontSize: 13,
      h1: { fontSize: "2.5rem", fontWeight: 800, letterSpacing: "-0.03em" },
      h2: { fontSize: "2rem", fontWeight: 700, letterSpacing: "-0.02em" },
      h3: { fontSize: "1.5rem", fontWeight: 700, letterSpacing: "-0.02em" },
      h4: { fontSize: "1.2rem", fontWeight: 700, letterSpacing: "-0.01em" },
      h5: { fontSize: "1rem", fontWeight: 600 },
      h6: { fontSize: "0.9rem", fontWeight: 600 },
      button: { textTransform: "none", fontWeight: 600 },
    },
    components: {
      MuiCard: {
        styleOverrides: {
          root: {
            backgroundImage: "none",
            borderRadius: 16,
            border: `1px solid ${palette.divider}`,
            boxShadow: isDark
              ? "0 10px 30px rgba(0, 0, 0, 0.28)"
              : "0 6px 24px rgba(15, 23, 42, 0.05)",
          },
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: {
            backgroundImage: "none",
          },
        },
      },
      MuiButton: {
        styleOverrides: {
          root: {
            borderRadius: 10,
            fontWeight: 600,
          },
        },
      },
      MuiChip: {
        styleOverrides: {
          root: {
            fontWeight: 600,
          },
        },
      },
    },
  };
};
