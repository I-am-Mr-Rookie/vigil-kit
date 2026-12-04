// Dengue Vigil routes (UI v2 U2-E01, design section 4). One HTML document; the path picks the page. Old links keep working:
// `/?lang=en` and `/?lang=bn` open the tool, `/?demo` opens the demo, an unknown path goes to `/`.
import type { AppRoutes } from "@vigil/core/ui";

export const HOME = "/";
export const WATCH = "/watch/";
export const DEMO = "/demo/";
export const HOSPITAL = "/hospital/";

export type DvRoute = "home" | "watch" | "demo" | "hospital";

export const ROUTES: AppRoutes = {
  paths: { [HOME]: "home", [WATCH]: "watch", [DEMO]: "demo", [HOSPITAL]: "hospital" } satisfies Record<string, DvRoute>,
  homePath: HOME,
  toolPath: WATCH,
  demoPath: DEMO,
  langOpensTool: true,
  isDemoQuery: (q) => q.has("demo"),
  demoParams: ["demo"],
};
