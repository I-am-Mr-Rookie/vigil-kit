// Self-hosted font files (OFL-1.1, see docs/THIRD-PARTY.md). Latin subset only; Vite bundles them and the
// service worker precaches them, so nothing loads from the network at runtime.
// Figtree for all UI text, Newsreader italic for NHS and RCH quotes only, Fredoka for the big elapsed numbers only.
// Kept outside src/ because the package file names are not user-facing copy (copy lint reads src/ only).
export { default as textFont } from "@fontsource-variable/figtree/files/figtree-latin-wght-normal.woff2?url";
export { default as quoteFont } from "@fontsource-variable/newsreader/files/newsreader-latin-wght-italic.woff2?url";
export { default as numberFont } from "@fontsource-variable/fredoka/files/fredoka-latin-wght-normal.woff2?url";
