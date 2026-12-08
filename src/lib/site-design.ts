import type { CSSProperties } from "react";
import { getSettings, saveSetting } from "@/lib/cms";

/** Chiave in site_settings: nessuna nuova tabella, il design vive con le altre impostazioni. */
export const DESIGN_KEY = "design";

export type DesignSettings = {
  preset: string;
  background: string;
  surface: string;
  foreground: string;
  muted: string;
  accent: string;
  border: string;
  headingFont: string;
  bodyFont: string;
  backgroundStyle:
    | "plain"
    | "paper"
    | "lines"
    | "dots"
    | "grid"
    | "velluto"
    | "marmo"
    | "fumo"
    | "tramonto"
    | "chiaroscuro";
  backgroundImage: string;
  logoUrl: string;
};

export const DESIGN_DEFAULTS: DesignSettings = {
  preset: "trattoria",
  background: "#0c0a09",
  surface: "#1c1917",
  foreground: "#f5f5f4",
  muted: "#a8a29e",
  accent: "#fbbf24",
  border: "#44403c",
  headingFont: "Playfair Display",
  bodyFont: "Inter",
  backgroundStyle: "plain",
  backgroundImage: "",
  logoUrl: "",
};

export const DESIGN_PRESETS: Record<string, Partial<DesignSettings>> = {
  trattoria: {
    background: "#0c0a09", surface: "#1c1917", foreground: "#f5f5f4", muted: "#a8a29e",
    accent: "#fbbf24", border: "#44403c", headingFont: "Playfair Display", bodyFont: "Inter", backgroundStyle: "plain",
  },
  classico: {
    background: "#faf7f1", surface: "#fdfbf7", foreground: "#302824", muted: "#75685e",
    accent: "#c79e63", border: "#ded8cf", headingFont: "Cormorant Garamond", bodyFont: "Lora", backgroundStyle: "plain",
  },
  editoriale: {
    background: "#f4f5f2", surface: "#ffffff", foreground: "#24342c", muted: "#5f7067",
    accent: "#a45339", border: "#cbd4ca", headingFont: "Libre Baskerville", bodyFont: "Lora", backgroundStyle: "paper",
  },
  contemporaneo: {
    background: "#f3f5f6", surface: "#ffffff", foreground: "#202d38", muted: "#657581",
    accent: "#a34c46", border: "#d4dde1", headingFont: "Montserrat", bodyFont: "Inter", backgroundStyle: "lines",
  },
  lounge: {
    background: "#16171b", surface: "#202127", foreground: "#ece6da", muted: "#a59c8c",
    accent: "#c9a45c", border: "#33343b", headingFont: "Playfair Display", bodyFont: "Montserrat", backgroundStyle: "plain",
  },
  enoteca: {
    background: "#1a0f13", surface: "#241419", foreground: "#f6efe9", muted: "#b59aa2",
    accent: "#c9687c", border: "#3d2830", headingFont: "Cinzel", bodyFont: "Lora", backgroundStyle: "dots",
  },
  moderna: {
    background: "#fafafa", surface: "#ffffff", foreground: "#1d1d1f", muted: "#6e6e73",
    accent: "#c0703a", border: "#e2e2e5", headingFont: "Oswald", bodyFont: "Inter", backgroundStyle: "grid",
  },
  mediterraneo: {
    background: "#f7f2e7", surface: "#fffdf8", foreground: "#1f3438", muted: "#5f757a",
    accent: "#c1583f", border: "#e0d5c3", headingFont: "Cormorant Garamond", bodyFont: "Lora", backgroundStyle: "fumo",
  },
  osteria: {
    background: "#14100d", surface: "#1f1915", foreground: "#f4ead9", muted: "#b5a189",
    accent: "#d18b46", border: "#3c2f25", headingFont: "Libre Baskerville", bodyFont: "Lora", backgroundStyle: "velluto",
  },
  carta: {
    background: "#f6f1e4", surface: "#fffcf3", foreground: "#2a2419", muted: "#7b6f5b",
    accent: "#8a5a2b", border: "#e2d8c3", headingFont: "Cormorant Garamond", bodyFont: "Inter", backgroundStyle: "paper",
  },
};

export const PRESET_LABELS: Record<string, string> = {
  trattoria: "Trattoria (predefinito)",
  classico: "Classico",
  editoriale: "Editoriale",
  contemporaneo: "Contemporaneo",
  lounge: "Cocktail Lounge",
  enoteca: "Enoteca Nobile",
  moderna: "Caffetteria Moderna",
  mediterraneo: "Sicilia di Sale",
  osteria: "Osteria di Campagna",
  carta: "Carta & Inchiostro",
};

type Palette = {
  name: string;
  colors: Pick<DesignSettings, "background" | "surface" | "foreground" | "muted" | "accent" | "border">;
};

const pal = (
  name: string,
  background: string,
  surface: string,
  foreground: string,
  muted: string,
  accent: string,
  border: string,
): Palette => ({ name, colors: { background, surface, foreground, muted, accent, border } });

export const PALETTE_GROUPS: { group: string; palettes: Palette[] }[] = [
  {
    group: "Trattoria & Sicilia",
    palettes: [
      pal("Notte & Oro (attuale)", "#0c0a09", "#1c1917", "#f5f5f4", "#a8a29e", "#fbbf24", "#44403c"),
      pal("Pietra & Zafferano", "#1c1917", "#292524", "#f5f5f4", "#a8a29e", "#eab308", "#3f3a37"),
      pal("Terracotta & Crema", "#fdf8f3", "#ffffff", "#2f221b", "#7c6353", "#c2603b", "#e2d3c6"),
    ],
  },
  {
    group: "Vini & Cantina",
    palettes: [
      pal("Borgogna & Amarone", "#1a0f13", "#241419", "#f6efe9", "#b59aa2", "#c9687c", "#3d2830"),
      pal("Borgogna chiaro", "#f7f0ea", "#fcf8f4", "#3b1620", "#7d5560", "#8c2a3c", "#e3d2cc"),
      pal("Salvia & Ulivo", "#1b211c", "#242b24", "#eef1e8", "#9fae9c", "#c9a45c", "#38423a"),
    ],
  },
  {
    group: "Serale & Lounge",
    palettes: [
      pal("Cocktail Lounge", "#16171b", "#202127", "#ece6da", "#a59c8c", "#c9a45c", "#33343b"),
      pal("Midnight Blue", "#121a2b", "#1a2438", "#ebeef4", "#9aa5b8", "#d2b06a", "#2c3850"),
    ],
  },
  {
    group: "Minimal & Chiaro",
    palettes: [
      pal("Classico chiaro", "#faf7f1", "#fdfbf7", "#302824", "#75685e", "#c79e63", "#ded8cf"),
      pal("Nordic Slate", "#f2f4f5", "#ffffff", "#232b31", "#69737a", "#4d6b7a", "#d7dde0"),
      pal("Monocromo", "#ffffff", "#fafafa", "#111111", "#6b6b6b", "#3a3a3a", "#e3e3e3"),
    ],
  },
];

export const DESIGN_FONTS = [
  "Playfair Display",
  "Cormorant Garamond",
  "Lora",
  "Libre Baskerville",
  "Cinzel",
  "Georgia",
  "Inter",
  "Montserrat",
  "Raleway",
  "Josefin Sans",
  "Oswald",
  "Dancing Script",
  "Great Vibes",
  "Pacifico",
];

const colorOk = (value: unknown): value is string => typeof value === "string" && /^#[0-9a-fA-F]{6}$/.test(value);
const imageOk = (value: unknown): value is string =>
  typeof value === "string" && (value === "" || /^https:\/\//.test(value));

export function normalizeDesign(input: unknown): DesignSettings {
  const raw = input && typeof input === "object" ? (input as Partial<DesignSettings>) : {};
  const result: DesignSettings = { ...DESIGN_DEFAULTS };
  for (const key of ["background", "surface", "foreground", "muted", "accent", "border"] as const) {
    if (colorOk(raw[key])) result[key] = raw[key];
  }
  if (typeof raw.preset === "string" && raw.preset in DESIGN_PRESETS) result.preset = raw.preset;
  if (raw.backgroundStyle && ["plain", "paper", "lines", "dots", "grid", "velluto", "marmo", "fumo", "tramonto", "chiaroscuro"].includes(raw.backgroundStyle)) {
    result.backgroundStyle = raw.backgroundStyle;
  }
  if (raw.headingFont && DESIGN_FONTS.includes(raw.headingFont)) result.headingFont = raw.headingFont;
  if (raw.bodyFont && DESIGN_FONTS.includes(raw.bodyFont)) result.bodyFont = raw.bodyFont;
  if (imageOk(raw.backgroundImage)) result.backgroundImage = raw.backgroundImage;
  if (imageOk(raw.logoUrl)) result.logoUrl = raw.logoUrl;
  return result;
}

export async function fetchDesign(): Promise<DesignSettings> {
  const settings = await getSettings();
  const raw = settings[DESIGN_KEY];
  if (!raw) return { ...DESIGN_DEFAULTS };
  try {
    return normalizeDesign(JSON.parse(raw));
  } catch {
    return { ...DESIGN_DEFAULTS };
  }
}

export async function saveDesign(settings: DesignSettings): Promise<void> {
  await saveSetting(DESIGN_KEY, JSON.stringify(normalizeDesign(settings)));
}

/** Variabili CSS da applicare al guscio del sito pubblico. */
export function designCssVars(settings: DesignSettings): CSSProperties {
  const image = settings.backgroundImage ? `url("${settings.backgroundImage.replace(/["\\]/g, "")}")` : "none";
  return {
    "--site-bg": settings.background,
    "--site-bg-soft": settings.surface,
    "--site-panel": settings.surface,
    "--site-panel-strong": settings.border,
    "--site-text": settings.foreground,
    "--site-text-soft": settings.foreground,
    "--site-muted": settings.muted,
    "--site-muted-dim": settings.muted,
    "--site-accent": settings.accent,
    "--site-accent-strong": settings.accent,
    "--site-border": settings.border,
    "--site-border-soft": settings.border,
    "--site-heading-font": `"${settings.headingFont}", Georgia, serif`,
    "--site-body-font": `"${settings.bodyFont}", system-ui, sans-serif`,
    "--site-design-image": image,
  } as CSSProperties;
}
