// theme/theme.ts – all colours, text sizes and spacing in one place (D7).
// Screens and components never write colour codes themselves.
// Text sizes are the base sizes: React Native scales them with the
// phone's own font setting (Raili uses the largest one).

export type Theme = {
  name: "normal" | "highContrast";
  colors: {
    background: string; // screen background
    surface: string; // cards and rows
    text: string; // main text
    textMuted: string; // dates, explanations
    border: string;
    primary: string; // the main action (filled buttons)
    onPrimary: string; // text on primary
    danger: string; // Remove
    focusBar: string; // undo bar background
    onFocusBar: string;
    placeholder: string; // empty picture box
  };
  borderWidth: number;
  font: { small: number; body: number; title: number; heading: number };
  space: { xs: number; s: number; m: number; l: number; xl: number };
  touch: number; // minimum height of anything tappable
  radius: number;
};

const shared = {
  font: { small: 14, body: 17, title: 19, heading: 26 },
  space: { xs: 4, s: 8, m: 12, l: 16, xl: 24 },
  touch: 48, // Android guideline: 48 dp touch targets
  radius: 8,
};

// Normal: dark text on a warm white background. All text colours reach
// at least 7:1 contrast with the background (checked in the report, D7).
export const normalTheme: Theme = {
  ...shared,
  name: "normal",
  colors: {
    background: "#FAF8F5",
    surface: "#FFFFFF",
    text: "#1A1A1A",
    textMuted: "#4A4A4A",
    border: "#C9C4BC",
    primary: "#7A1F3D",
    onPrimary: "#FFFFFF",
    danger: "#A01818",
    focusBar: "#1A1A1A",
    onFocusBar: "#FFFFFF",
    placeholder: "#E9E5DF",
  },
  borderWidth: 1,
};

// High contrast (Raili): pure black on pure white, thicker borders,
// no grey text at all.
export const highContrastTheme: Theme = {
  ...shared,
  name: "highContrast",
  colors: {
    background: "#FFFFFF",
    surface: "#FFFFFF",
    text: "#000000",
    textMuted: "#000000",
    border: "#000000",
    primary: "#000000",
    onPrimary: "#FFFFFF",
    danger: "#000000",
    focusBar: "#000000",
    onFocusBar: "#FFFFFF",
    placeholder: "#FFFFFF",
  },
  borderWidth: 3,
};
