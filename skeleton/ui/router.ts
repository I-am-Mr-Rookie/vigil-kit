// Routes (UI v2 U2-E01, P-U2-17). One HTML document per app; the path picks what to draw. `resolveRoute` is pure: it returns
// what to render, or the address to replace the current one with. The app supplies the table; nothing here knows an app's pages.

/** The parts of an address the router reads. A `URL` fits. */
export interface RouteInput {
  readonly pathname: string;
  readonly search: string;
  readonly hash: string;
}

/** What an app supplies. Every path in `paths` starts and ends with "/". */
export interface AppRoutes {
  /** Path to route id. Must contain `homePath`, `toolPath` and `demoPath`. */
  readonly paths: Readonly<Record<string, string>>;
  readonly homePath: string;
  /** The working tool: the manifest start URL, and where an installed app opens. */
  readonly toolPath: string;
  readonly demoPath: string;
  /** On the home path, a `lang` query of `en` or `bn` opens the tool (old links keep working). */
  readonly langOpensTool: boolean;
  /** On the home path, true for the query that opened the demo before routes existed. */
  readonly isDemoQuery: (q: URLSearchParams) => boolean;
  /** The query parameter names removed when the demo query redirects. */
  readonly demoParams: readonly string[];
}

export interface RouteEnv {
  /** True when the app was opened from the home screen (display-mode: standalone). */
  readonly standalone: boolean;
}

export type RouteResult = { readonly render: string } | { readonly redirect: string };

const isLangValue = (v: string | null): boolean => v === "en" || v === "bn";

/** "/watch" and "/watch/index.html" give "/watch/". Anything else is returned with a closing slash. */
export function normalizePath(pathname: string): string {
  let p = pathname.startsWith("/") ? pathname : `/${pathname}`;
  p = p.replace(/\/index\.html$/, "/");
  return p.endsWith("/") ? p : `${p}/`;
}

const join = (path: string, params: URLSearchParams, hash: string): string => {
  const q = params.toString();
  return `${path}${q === "" ? "" : `?${q}`}${hash}`;
};

/** Rules in order: unknown path to home; missing slash added; on home, the demo query, then `lang`, then standalone; else render. */
export function resolveRoute(url: RouteInput, env: RouteEnv, routes: AppRoutes): RouteResult {
  const path = normalizePath(url.pathname);
  const params = new URLSearchParams(url.search);
  const known = routes.paths[path];
  if (known === undefined) return { redirect: routes.homePath };
  if (path !== routes.homePath) return path === url.pathname ? { render: known } : { redirect: join(path, params, url.hash) };
  if (routes.isDemoQuery(params)) {
    for (const k of routes.demoParams) params.delete(k);
    return { redirect: join(routes.demoPath, params, url.hash) };
  }
  if ((routes.langOpensTool && isLangValue(params.get("lang"))) || env.standalone) return { redirect: join(routes.toolPath, params, url.hash) };
  return url.pathname === path ? { render: known } : { redirect: join(path, params, url.hash) };
}

/** Follows redirects (at most 4) and returns the final address and route id. Used before the first paint. */
export function settleRoute(url: RouteInput, env: RouteEnv, routes: AppRoutes): { readonly href: string; readonly route: string } {
  let cur: RouteInput = url;
  for (let i = 0; i < 4; i++) {
    const r = resolveRoute(cur, env, routes);
    if ("render" in r) {
      // Serialise the way the browser does, so the result is already in the form it would read back from the address bar.
      const c = new URL(`${cur.pathname}${cur.search}${cur.hash}`, "http://x.invalid");
      return { href: `${c.pathname}${c.search}${c.hash}`, route: r.render };
    }
    const u = new URL(r.redirect, "http://x.invalid");
    cur = { pathname: u.pathname, search: u.search, hash: u.hash };
  }
  const home = routes.paths[routes.homePath] ?? "";
  return { href: routes.homePath, route: home };
}
