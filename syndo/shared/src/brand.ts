/** SEND — shared product identity. */
export const BRAND = {
  name: "SEND",
  tagline: "Talk together. Belong together.",
  description:
    "SEND is a free place for friends and communities to chat, call, share their screens and hang out: every feature, for everyone.",
  /** Shown in email footers and the about panel. */
  publisher: "SEND",
  supportEmail: "support@send.local",

  colors: {
    /** SEND Yellow: the S, the main interactive colour of the default look. */
    yellow: "#F7BA00",
    yellowDeep: "#C99700",
    /** Ink: the app icon and the default surfaces. White: text on Ink. */
    ink: "#0E0E0D",
    white: "#FFFFFF",
    /** Blue: kept for avatars without a picture and other varied, non-brand colour. */
    blue: "#3D6BFF",
    blueDeep: "#2547C9",
    /** A soft coral used for the second voice and for warmth, never for errors. */
    coral: "#FF8A6B",
    /** Status colours (independent of brand colours so meaning never drifts). */
    online: "#2FBF71",
    idle: "#F2B33D",
    dnd: "#E5484D",
    offline: "#7C8597",
    danger: "#E5484D",
    success: "#2FBF71",
  },

  /** Default dark ("Night") and light ("Day") surfaces. Themes override these. */
  surfaces: {
    dark: {
      bg0: "#0E0E0D", // app frame / server rail
      bg1: "#151514", // sidebars
      bg2: "#1B1B19", // main content
      bg3: "#262623", // raised: inputs, cards
      line: "#34342F",
      text: "#FFFFFF",
      textMuted: "#B8B8B1",
      textFaint: "#85857E",
    },
    light: {
      bg0: "#E6EAF4",
      bg1: "#F1F3F9",
      bg2: "#FFFFFF",
      bg3: "#F3F5FA",
      line: "#D5DBEA",
      text: "#141A2B",
      textMuted: "#4A5470",
      textFaint: "#6B7590",
    },
  },

  /** Typography — system stacks, so there is no third-party font request. */
  fonts: {
    ui: `"Inter", "Segoe UI", system-ui, -apple-system, "Helvetica Neue", Arial, sans-serif`,
    mono: `"JetBrains Mono", "Cascadia Code", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`,
  },

  assets: {
    logo: "/brand/send-icon.svg",
    appIconSvg: "/brand/send-app-icon.svg",
    appIcon256: "/brand/send-icon-256.png",
    wordmark: "/brand/send-wordmark.svg",
    appIcon: "/brand/send-icon.svg",
    appIcon192: "/brand/send-icon-192.png",
    appIcon512: "/brand/send-icon-512.png",
  },

  /** Loading-screen copy. Rotates; kept warm and short. */
  loadingLines: [
    "Gathering your friends…",
    "Warming up the conversation…",
    "Saving you a seat…",
    "Finding your people…",
  ],
} as const;

export type Brand = typeof BRAND;

/** Page title helper so every route names the product the same way. */
export const pageTitle = (section?: string) => (section ? `${section} · ${BRAND.name}` : BRAND.name);
