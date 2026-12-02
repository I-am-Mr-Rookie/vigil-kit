export interface ThemeTokens {
  readonly id: string;
  readonly color: {
    readonly bg: string;
    readonly surface: string;
    readonly text: string;
    readonly textDim: string;
    readonly accent: string;
    readonly urgent: string;
    readonly due: string;
    readonly info: string;
    readonly focus: string;
    readonly border: string;
  };
  /** System or bundled fonts only. No remote fonts. */
  readonly font: { readonly body: string; readonly display: string; readonly numeric: string; readonly scale: number };
  readonly radius: number;
  readonly spacing: number;
  /** `reduced` overrides motion to 0. */
  readonly motion: { readonly slow: number; readonly reduced: boolean };
  /** Icon id to inline SVG path; app-owned. */
  readonly glyphs: Readonly<Record<string, string>>;
}
