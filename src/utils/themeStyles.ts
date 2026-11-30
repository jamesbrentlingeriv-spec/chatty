import type { CSSProperties } from "react";
import type { AppSettings } from "../types";

export interface ThemeVars {
  bg: string;
  surface: string;
  text: string;
  textMuted: string;
  border: string;
  hover: string;
}

export function getThemeVars(mode: "dark" | "light"): ThemeVars {
  if (mode === "dark") {
    return {
      bg: "#000000",
      surface: "#0D0D0D",
      text: "#FFFFFF",
      textMuted: "#A3A3A3",
      border: "#262626",
      hover: "#1A1A1A",
    };
  }
  return {
    bg: "#FFFFFF",
    surface: "#F4F4F5",
    text: "#0F172A",
    textMuted: "#52525B",
    border: "#E4E4E7",
    hover: "#F0F0F1",
  };
}

export function getAccentContrastText(hex: string): string {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return "#FFFFFF";
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  // Relative luminance
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.6 ? "#000000" : "#FFFFFF";
}

export function buildChatBackgroundStyle(settings: AppSettings, vars: ThemeVars): CSSProperties {
  if (settings.chatBackgroundType === "image" && settings.chatBackgroundImage) {
    const dim = settings.chatBackgroundDim / 100;
    return {
      backgroundImage: `linear-gradient(to bottom, rgba(0,0,0,${dim}), rgba(0,0,0,${dim})), url(${settings.chatBackgroundImage})`,
      backgroundSize: "cover",
      backgroundPosition: "center",
      backgroundAttachment: "fixed",
    };
  }
  if (settings.chatBackgroundType === "gradient") {
    return { background: "linear-gradient(to bottom, #000000, #0a0a12)" };
  }
  if (settings.chatBackgroundType === "obsidian") {
    return {
      background:
        "linear-gradient(135deg, #050505 0%, #111827 50%, #050505 100%)",
    };
  }
  if (settings.chatBackgroundType === "midnight") {
    return { background: "linear-gradient(to bottom, #000000, #12071f)" };
  }
  return { background: vars.bg };
}

export function buildCssVars(vars: ThemeVars, accent: string, accentContrast: string): CSSProperties {
  return {
    ["--background" as string]: vars.bg,
    ["--surface" as string]: vars.surface,
    ["--foreground" as string]: vars.text,
    ["--foreground-muted" as string]: vars.textMuted,
    ["--border-color" as string]: vars.border,
    ["--hover" as string]: vars.hover,
    ["--accent-color" as string]: accent,
    ["--accent-contrast-text" as string]: accentContrast,
  };
}