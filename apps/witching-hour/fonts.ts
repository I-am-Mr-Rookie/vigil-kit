// Self-hosted font files (OFL-1.1, see docs/THIRD-PARTY.md). Latin subset only; Vite bundles them and the
// service worker precaches them, so nothing loads from the network at runtime.
// Kept outside src/ because the package file names are not user-facing copy (copy lint reads src/ only).
export { default as displayFont } from "@fontsource-variable/fraunces/files/fraunces-latin-soft-normal.woff2?url";
export { default as textFont } from "@fontsource-variable/plus-jakarta-sans/files/plus-jakarta-sans-latin-wght-normal.woff2?url";
