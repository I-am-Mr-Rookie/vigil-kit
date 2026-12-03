import { createHash } from "node:crypto";
import type { Plugin } from "vite";
import { buildServiceWorker } from "./sw.js";

export interface PwaIcon {
  /** Path relative to the app's public folder, for example "icon.svg". */
  readonly src: string;
  readonly sizes: string;
  readonly type: string;
  readonly purpose?: string;
}

/** What an app supplies: the manifest and icon slots. */
export interface PwaOptions {
  readonly appId: string;
  readonly name: string;
  readonly shortName: string;
  readonly themeColor: string;
  readonly backgroundColor: string;
  readonly icons: readonly PwaIcon[];
  /** Manifest language tag, for example "en". Optional. */
  readonly lang?: string;
  /** Short store-style description. Optional. */
  readonly description?: string;
}

/** Vite plugin: emits manifest.webmanifest and sw.js with a precache list built from the bundle. */
export function vigilPwa(o: PwaOptions): Plugin {
  return {
    name: "vigil-pwa",
    transformIndexHtml() {
      return [
        { tag: "link", attrs: { rel: "manifest", href: "./manifest.webmanifest" }, injectTo: "head" },
        { tag: "meta", attrs: { name: "theme-color", content: o.themeColor }, injectTo: "head" },
      ];
    },
    generateBundle(_opts, bundle) {
      const manifest = JSON.stringify(
        {
          name: o.name,
          short_name: o.shortName,
          id: o.appId,
          start_url: "./",
          scope: "./",
          display: "standalone",
          theme_color: o.themeColor,
          background_color: o.backgroundColor,
          ...(o.lang ? { lang: o.lang } : {}),
          ...(o.description ? { description: o.description } : {}),
          icons: o.icons,
        },
        null,
        2,
      );
      this.emitFile({ type: "asset", fileName: "manifest.webmanifest", source: manifest });
      // index.html is emitted by Vite after this hook runs, so it is listed by hand.
      const files = [
        ...new Set([
          ...Object.keys(bundle).map((f) => `./${f}`),
          ...o.icons.map((i) => `./${i.src}`),
          "./index.html",
          "./manifest.webmanifest",
          "./",
        ]),
      ].sort();
      const hash = createHash("sha256").update(files.join("\n")).update(manifest).digest("hex").slice(0, 12);
      this.emitFile({ type: "asset", fileName: "sw.js", source: buildServiceWorker(`vigil-${o.appId}-${hash}`, files) });
    },
  };
}
