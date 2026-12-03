// DV-LANG: which language the app opens in.
import { describe, expect, it } from "vitest";
import { pickLang } from "../src/lang.js";

describe("pickLang", () => {
  it("?lang wins over a saved choice and is saved", () => {
    expect(pickLang("en", "bn", ["bn-BD"])).toEqual({ lang: "en", save: true });
    expect(pickLang("bn", "en", ["en-US"])).toEqual({ lang: "bn", save: true });
  });
  it("a saved choice wins over the browser and is not saved again", () => {
    expect(pickLang(null, "en", ["bn-BD"])).toEqual({ lang: "en", save: false });
    expect(pickLang("xx", "bn", ["en-US"])).toEqual({ lang: "bn", save: false });
  });
  it("first run: any bn* browser language gives Bangla, anything else English", () => {
    expect(pickLang(null, null, ["en-US", "bn-BD"])).toEqual({ lang: "bn", save: true });
    expect(pickLang(null, null, ["BN"])).toEqual({ lang: "bn", save: true });
    expect(pickLang(null, null, ["en-GB", "hi-IN"])).toEqual({ lang: "en", save: true });
    expect(pickLang(null, undefined, [])).toEqual({ lang: "en", save: true });
  });
});
