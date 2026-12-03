import { loadFont as loadFigtree } from "@remotion/google-fonts/Figtree";
import { loadFont as loadMono } from "@remotion/google-fonts/IBMPlexMono";

// Same type and palette as the product canvas (frontend/styles/theme.css), so footage and graphics read as one piece.
export const sans = loadFigtree("normal", { weights: ["400", "500", "600", "700", "800"], subsets: ["latin"] }).fontFamily;
export const mono = loadMono("normal", { weights: ["400", "500"], subsets: ["latin"] }).fontFamily;

export const C = {
  ink: "#1a1638",
  soft: "#6b6987",
  faint: "#a3a2b8",
  accent: "#5b47d6",
  accentAlt: "#8f7ff0",
  bolt: "#2f6bf0",
  green: "#17a673",
  red: "#d6455b",
  field: "#e8e8ee",
  glass: "rgba(255,255,255,0.62)",
  rim: "rgba(255,255,255,0.9)",
};

export const shadow = "0 1px 0 rgba(255,255,255,.8) inset, 0 18px 50px rgba(40,30,110,.14), 0 2px 8px rgba(40,30,110,.06)";
