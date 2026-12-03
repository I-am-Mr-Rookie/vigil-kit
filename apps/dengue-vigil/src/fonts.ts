// Self-hosted fonts (OFL-1.1, from @fontsource-variable, see docs/THIRD-PARTY.md). Vite emits each file into dist,
// so the service worker precaches it and the app reads the same in airplane mode. No remote font, no CDN.
// Only two files ship: Latin from Hanken Grotesk, Bangla from Anek Bangla. unicode-range sends each script to its face.
// The package file paths are aliases in vite.config.ts (build wiring lives there, not in screen code).
import hankenLatin from "dv-font-latin?url";
import anekBengali from "dv-font-bengali?url";

const LATIN =
  "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD";
const BENGALI = "U+0951-0952,U+0964-0965,U+0980-09FE,U+1CD0,U+1CD2,U+1CD5-1CD6,U+1CD8,U+1CE1,U+1CEA,U+1CED,U+1CF2,U+1CF5-1CF7,U+200C-200D,U+20B9,U+25CC,U+A8F1";

export const fontCss = `
@font-face{font-family:"DV Hanken";font-display:swap;font-weight:100 900;src:url(${hankenLatin}) format("woff2");unicode-range:${LATIN}}
@font-face{font-family:"DV Anek Bangla";font-display:swap;font-weight:100 800;src:url(${anekBengali}) format("woff2");unicode-range:${BENGALI}}
`;
