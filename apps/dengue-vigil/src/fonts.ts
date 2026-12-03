// Self-hosted fonts (OFL-1.1, from @fontsource-variable, see docs/THIRD-PARTY.md). Vite emits each file into dist,
// so the service worker precaches it and the app reads the same in airplane mode. No remote font, no CDN, no package CSS.
// Three files ship: Latin from Figtree, WHO and CDC quotes in Newsreader italic, Bangla from Noto Sans Bengali.
// unicode-range sends each script to its face. The package file paths are aliases in vite.config.ts.
import figtreeLatin from "dv-font-latin?url";
import newsreaderItalic from "dv-font-quote?url";
import notoBengali from "dv-font-bn-body?url";

const LATIN =
  "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD";
const BENGALI = "U+0951-0952,U+0964-0965,U+0980-09FE,U+1CD0,U+1CD2,U+1CD5-1CD6,U+1CD8,U+1CE1,U+1CEA,U+1CED,U+1CF2,U+1CF5-1CF7,U+200C-200D,U+20B9,U+25CC,U+A8F1";

/** CSS family names. Latin comes from Figtree; the Bangla face is the second family in each stack. */
export const FAMILY = { latin: "DV Figtree", quote: "DV Newsreader", bnBody: "DV Noto Sans Bengali" } as const;

export const fontCss = `
@font-face{font-family:"${FAMILY.latin}";font-display:swap;font-weight:300 800;src:url(${figtreeLatin}) format("woff2");unicode-range:${LATIN}}
@font-face{font-family:"${FAMILY.quote}";font-style:italic;font-display:swap;font-weight:200 800;src:url(${newsreaderItalic}) format("woff2");unicode-range:${LATIN}}
@font-face{font-family:"${FAMILY.bnBody}";font-display:swap;font-weight:100 900;src:url(${notoBengali}) format("woff2");unicode-range:${BENGALI}}
`;
