// P-U2-17 (U2-R54, U2-R55, U2-R56.2): the Dengue Vigil route table. Old links keep working, unknown paths go home, a missing
// slash is added, an installed app opens the tool, and every address settles on a known page in at most four steps.
import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { resolveRoute, settleRoute } from "@vigil/core/ui";
import { DEMO, HOME, HOSPITAL, ROUTES, WATCH } from "../src/router.js";

const RUNS = Number(process.env["FC_RUNS"] ?? 50);
const web = { standalone: false };
const app = { standalone: true };
const at = (path: string, search = "", hash = "") => ({ pathname: path, search, hash });

describe("worked examples (U2-R55)", () => {
  it("/?lang=en and /?lang=bn go to the tool and keep the language", () => {
    expect(resolveRoute(at("/", "?lang=en"), web, ROUTES)).toEqual({ redirect: "/watch/?lang=en" });
    expect(resolveRoute(at("/", "?lang=bn"), web, ROUTES)).toEqual({ redirect: "/watch/?lang=bn" });
  });
  it("/?demo goes to /demo/ and keeps the hash and the other parameters", () => {
    expect(resolveRoute(at("/", "?demo"), web, ROUTES)).toEqual({ redirect: "/demo/" });
    expect(resolveRoute(at("/", "?demo=1&lang=bn", "#x"), web, ROUTES)).toEqual({ redirect: "/demo/?lang=bn#x" });
  });
  it("an unknown path goes to /", () => {
    for (const p of ["/nope/", "/watch/x/", "/assets", "/sources/"]) expect(resolveRoute(at(p, "?lang=en"), web, ROUTES)).toEqual({ redirect: HOME });
  });
  it("a path without its closing slash gets one", () => {
    expect(resolveRoute(at("/watch"), web, ROUTES)).toEqual({ redirect: "/watch/" });
    expect(resolveRoute(at("/hospital", "?a=1"), web, ROUTES)).toEqual({ redirect: "/hospital/?a=1" });
    expect(resolveRoute(at("/index.html"), web, ROUTES)).toEqual({ redirect: "/" });
  });
  it("each known path renders its own page", () => {
    expect(resolveRoute(at(HOME), web, ROUTES)).toEqual({ render: "home" });
    expect(resolveRoute(at(WATCH), web, ROUTES)).toEqual({ render: "watch" });
    expect(resolveRoute(at(DEMO), web, ROUTES)).toEqual({ render: "demo" });
    expect(resolveRoute(at(HOSPITAL), web, ROUTES)).toEqual({ render: "hospital" });
  });
  it("standalone: / goes straight to the tool; the demo query still wins; other routes are unchanged (U2-R56.2)", () => {
    expect(resolveRoute(at("/"), app, ROUTES)).toEqual({ redirect: "/watch/" });
    expect(resolveRoute(at("/", "?demo"), app, ROUTES)).toEqual({ redirect: "/demo/" });
    expect(resolveRoute(at(DEMO), app, ROUTES)).toEqual({ render: "demo" });
  });
  it("a language other than en or bn does not open the tool", () => {
    expect(resolveRoute(at("/", "?lang=fr"), web, ROUTES)).toEqual({ render: "home" });
  });
});

describe("P-U2-17 properties", () => {
  const path = fc.oneof(fc.constantFrom("/", "/watch/", "/demo/", "/hospital/", "/watch", "/demo", "/index.html", "/x/"), fc.webPath().map((p) => `/${p}`));
  const search = fc.oneof(fc.constant(""), fc.constantFrom("?lang=en", "?lang=bn", "?demo", "?demo=1&lang=bn", "?lang=xx"), fc.webQueryParameters().filter((q) => q !== "").map((q) => `?${q}`));
  const hash = fc.constantFrom("", "#a", "#/demo/x?t=1");
  const env = fc.record({ standalone: fc.boolean() });

  it("every address settles on a known page, and settling again changes nothing", () => {
    fc.assert(
      fc.property(path, search, hash, env, (p, s, h, e) => {
        const a = settleRoute(at(p, s, h), e, ROUTES);
        expect(Object.values(ROUTES.paths)).toContain(a.route);
        const u = new URL(a.href, "http://x.invalid");
        expect(ROUTES.paths[u.pathname]).toBe(a.route);
        const b = settleRoute(at(u.pathname, u.search, u.hash), e, ROUTES);
        expect(b).toEqual(a);
      }),
      { numRuns: RUNS },
    );
  });

  it("a redirect never points at the address it came from", () => {
    fc.assert(
      fc.property(path, search, hash, env, (p, s, h, e) => {
        const r = resolveRoute(at(p, s, h), e, ROUTES);
        if ("redirect" in r) expect(r.redirect).not.toBe(`${p}${s}${h}`);
      }),
      { numRuns: RUNS },
    );
  });

  it("outside the home path, the query and hash are kept on a slash redirect", () => {
    fc.assert(
      fc.property(fc.constantFrom("/watch", "/demo", "/hospital"), fc.constantFrom("", "?a=1", "?lang=bn"), hash, (p, s, h) => {
        expect(resolveRoute(at(p, s, h), web, ROUTES)).toEqual({ redirect: `${p}/${s}${h}` });
      }),
      { numRuns: RUNS },
    );
  });
});
