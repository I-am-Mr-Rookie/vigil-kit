// Dengue Vigil look (brief: docs/design/dengue-vigil.md). Colors come from the theme variables; derived tints are
// color-mix() of them, so day and night follow the theme switch. Red (--vk-urgent) is only for warning signs, urgent
// alerts and the hospital action. Every icon is our own 24x24 line drawing, used as a CSS mask so it takes currentColor.
import { fontCss } from "./fonts.js";

const ICON: Readonly<Record<string, string>> = {
  home: "M4 10.5L12 4l8 6.5V19a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z",
  shield: "M12 3l7 3v5.5c0 4.4-3 7.9-7 9.5-4-1.6-7-5.1-7-9.5V6zM9 12l2.2 2.2L15.5 10",
  pill: "M10.6 19.4a4.6 4.6 0 0 1-6.5-6.5l6.3-6.3a4.6 4.6 0 0 1 6.5 6.5zM7.3 9.7l7 7",
  card: "M5 5h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zM7 10h6M7 14h9",
  handoff: "M4 8h13l-3.5-3.5M20 16H7l3.5 3.5",
  transfer: "M12 4v11M8 11l4 4 4-4M5 16v2a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-2",
  settings: "M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4",
  hospital: "M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4zM12 8v8M8 12h8",
  phone: "M6 4h2.5l1.8 4.5-2 1.4a10 10 0 0 0 5.8 5.8l1.4-2L20 15.5V18a2 2 0 0 1-2 2C10.3 20 4 13.7 4 6a2 2 0 0 1 2-2z",
  drop: "M12 3.5c3 4 6 7 6 10.8a6 6 0 0 1-12 0C6 10.5 9 7.5 12 3.5z",
  bowl: "M3.5 11h17a8.5 8.5 0 0 1-17 0zM9 7.5c0-1.4.8-2.4 1.8-3M13.5 7.5c0-1.4.8-2.4 1.8-3",
  dropPlus: "M12 3.5c3 4 6 7 6 10.8a6 6 0 0 1-12 0C6 10.5 9 7.5 12 3.5zM12 11.5v5M9.5 14h5",
  thermo: "M10 5a2 2 0 0 1 4 0v8.6a4 4 0 1 1-4 0zM12 10v6",
  moon: "M19.5 14.5A7.5 7.5 0 0 1 9.5 4.5a7.5 7.5 0 1 0 10 10z",
  check: "M5 12.5l4.5 4.5L19 7.5",
  dash: "M6 12h12",
  child: "M12 7.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM8 21v-6l-2-4 6-1 6 1-2 4v6",
  adult: "M12 7a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6.5 22v-7.5a5.5 5.5 0 0 1 11 0V22",
  undo: "M9 7L5 11l4 4M5 11h9a5 5 0 0 1 0 10h-2",
  pencil: "M4 20l4.5-1L19 8.5 15.5 5 5 15.5zM13.5 7l3.5 3.5",
  hourglass: "M7 3h10M7 21h10M8 3c0 5 4 6 4 9s-4 4-4 9M16 3c0 5-4 6-4 9s4 4 4 9",
};
const svg = (d: string): string =>
  `url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'><path d='${d}'/></svg>`,
  )}")`;
const iconVars = Object.entries(ICON)
  .map(([k, d]) => `--dv-i-${k}:${svg(d)};`)
  .join("");

export const appCss = `
${fontCss}
:root{${iconVars}
--dv-tint:color-mix(in oklab,var(--vk-accent) 12%,var(--vk-surface));
--dv-tint-2:color-mix(in oklab,var(--vk-accent) 20%,var(--vk-surface));
--dv-line:color-mix(in oklab,var(--vk-text) 12%,var(--vk-surface));
--dv-line-2:color-mix(in oklab,var(--vk-text) 24%,var(--vk-surface));
--dv-raise:color-mix(in oklab,var(--vk-text) 4%,var(--vk-surface));
--dv-red-tint:color-mix(in oklab,var(--vk-urgent) 13%,var(--vk-surface));
--dv-shadow:0 1px 2px rgb(12 14 32 / .06),0 10px 28px -16px rgb(12 14 32 / .28);
--dv-r-lg:calc(var(--vk-radius) + 8px);--dv-r:var(--vk-radius);--dv-r-sm:calc(var(--vk-radius) - 4px);
--dv-ease:cubic-bezier(.2,.7,.2,1);
color-scheme:light dark;-webkit-text-size-adjust:100%;text-size-adjust:100%}
html,body{font-family:var(--vk-font-body);line-height:1.5;-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale;text-rendering:optimizeLegibility;font-feature-settings:"kern" 1}
:lang(bn){line-height:1.62}
body{background:var(--vk-bg);-webkit-tap-highlight-color:transparent}
::selection{background:var(--dv-tint-2);color:var(--vk-text)}
*{scrollbar-width:thin;scrollbar-color:var(--dv-line-2) transparent}
::-webkit-scrollbar{width:8px;height:8px}::-webkit-scrollbar-track{background:transparent}
::-webkit-scrollbar-thumb{background:var(--dv-line-2);border-radius:8px;border:2px solid var(--vk-bg)}
h1,h2,h3{font-family:var(--vk-font-display);color:var(--vk-text);margin:0;text-wrap:balance}
h1{font-size:1.75rem;line-height:1.2;font-weight:700}
h2{font-size:1.2rem;line-height:1.3;font-weight:650}
h3{font-size:.8rem;line-height:1.4;font-weight:650;color:var(--vk-textDim);text-transform:uppercase;letter-spacing:.08em}
:lang(bn) h3,h3:lang(bn){text-transform:none;letter-spacing:0;font-size:.92rem}
:lang(en) h1{letter-spacing:-.015em}
p{margin:0;text-wrap:pretty}
a{color:var(--vk-accent);text-decoration-thickness:1px;text-underline-offset:3px;border-radius:6px}
a:hover{text-decoration-thickness:2px}
:focus-visible{outline:3px solid var(--vk-focus);outline-offset:3px}
ul,ol{padding-inline-start:1.2em;margin:0}
li+li{margin-top:6px}
strong{font-weight:700}
pre{font-family:var(--vk-font-body)!important;margin:0;line-height:1.65}

/* Layout. The page scrolls only inside main; banner (people, alerts), notices, tabs and the hospital bar never cover a control. */
/* Top bar (DV-LANG): app name and the EN | Bangla switch, above the shell on every screen. Fixed height, so the shell subtracts it. */
:root{--dv-top-h:64px}
.dv-top{box-sizing:border-box;height:var(--dv-top-h);max-width:480px;margin:0 auto;display:flex;flex-wrap:wrap;align-content:center;align-items:center;justify-content:space-between;gap:6px 10px;padding:8px 12px 8px 16px;background:var(--vk-surface);border-bottom:1px solid var(--dv-line)}
/* DV-POL3: in Bangla the top bar grows by one slim row for the draft mark, so the mark is on every Bangla screen. */
html[lang="bn"]{--dv-top-h:102px}
.dv-draftmark{flex:1 0 100%;order:3;box-sizing:border-box;display:flex;align-items:center;gap:8px;min-height:30px;margin:0;padding:2px 12px;border:1.5px dashed var(--dv-line-2);border-radius:999px;color:var(--vk-text);font-size:.8rem;font-weight:600;line-height:1.3}
.dv-draftmark::before{content:"";flex:none;width:16px;height:16px;background:currentColor;-webkit-mask:var(--dv-i-pencil) center/contain no-repeat;mask:var(--dv-i-pencil) center/contain no-repeat}
.dv-top-name{font-weight:700;font-size:1.02rem;color:var(--vk-text);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
/* Pill track with a raised thumb on the chosen side, and a check mark in the thumb, so the state is a shape, not only a color (refs: docs/design/references.md). */
.dv-lang{display:flex;flex:none;gap:2px;padding:3px;border-radius:999px;background:var(--dv-line);box-shadow:inset 0 0 0 1px var(--vk-border)}
.dv-lang>.vk-btn{min-height:48px;min-width:56px;padding:0 14px;gap:6px;border:0;border-radius:999px;background:transparent;color:var(--vk-textDim);font-weight:600;transition:background-color .16s,color .16s}
.dv-lang>.vk-btn:hover{color:var(--vk-text);background:transparent}
.dv-lang>.vk-btn[aria-pressed="true"]{background:var(--vk-surface);color:var(--vk-text);font-weight:700;box-shadow:var(--dv-shadow),inset 0 0 0 1.5px var(--vk-accent)}
.dv-lang-check{flex:none;color:var(--vk-accent)}
.vk-shell.vk-shell{height:calc(100dvh - var(--vk-bar-h,0px) - var(--dv-top-h));min-height:0;overflow:hidden;display:flex;flex-direction:column;background:var(--vk-bg)}
.vk-shell>.vk-subjects,.vk-shell>.vk-stack,.vk-shell>section{flex:none}
.vk-shell>.vk-stack{position:static;max-height:38dvh;overflow-y:auto;padding:10px 16px 18px;-webkit-mask-image:linear-gradient(to bottom,#000 calc(100% - 18px),transparent);mask-image:linear-gradient(to bottom,#000 calc(100% - 18px),transparent)}
/* DV-POL3: on a short screen (360x640) the alert list gives way first (it scrolls inside), so main keeps room and the
   two-row tab bar is never pushed under the hospital bar. */
.vk-shell>.vk-stack{flex:0 1 auto;min-height:min(88px,38dvh)}
.vk-shell .vk-main.vk-main{min-height:64px}
.vk-shell .vk-main{flex:1 1 auto;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:20px 16px 28px;display:flex;flex-direction:column;gap:16px}
.vk-shell .vk-main>*{flex:none;margin:0}
.vk-shell>section[aria-label]{padding:4px 16px;display:flex;flex-direction:column;gap:6px}
@media (min-width:600px){
 html,body{background:color-mix(in oklab,var(--vk-bg) 93%,var(--vk-text))}
 .vk-shell.vk-shell,.dv-top{border-inline:1px solid var(--dv-line)}
}
/* Desktop context panel (DV-POL3), left of the phone-width app: a bone or ink paper card with the hourglass mark. */
.dv-ctx{display:none}
@media (min-width:1100px){
 .dv-ctx{display:flex;flex-direction:column;gap:10px;position:fixed;top:40px;right:calc(50% + 264px);width:min(320px,calc(50% - 300px));max-height:calc(100dvh - 80px);overflow-y:auto;box-sizing:border-box;padding:24px;border-radius:var(--dv-r-lg);background:var(--vk-surface);border:1px solid var(--dv-line);border-top:4px solid var(--vk-accent);box-shadow:var(--dv-shadow);color:var(--vk-textDim);font-size:.92rem;line-height:1.55}
 .dv-ctx::before{content:"";flex:none;width:36px;height:36px;background:var(--vk-accent);-webkit-mask:var(--dv-i-hourglass) center/contain no-repeat;mask:var(--dv-i-hourglass) center/contain no-repeat}
 .dv-ctx>*{flex:none}
 .dv-ctx h2{font-size:1.5rem;line-height:1.2}
 .dv-ctx h3{margin-top:8px}
 .dv-ctx p,.dv-ctx ul{margin:0}
 .dv-ctx>p:first-of-type{color:var(--vk-text)}
 .dv-ctx ul{list-style:none;padding:0;display:flex;flex-wrap:wrap;gap:8px}
 .dv-ctx li{margin:0}
 .dv-ctx a{display:inline-flex;align-items:center;gap:8px;min-height:48px;padding:0 16px;border-radius:999px;border:1px solid var(--dv-line-2);background:var(--dv-raise);color:var(--vk-text);font-weight:650;text-decoration:none}
 .dv-ctx a:hover{background:var(--dv-tint);border-color:var(--vk-accent)}
 .dv-ctx code{font-family:var(--vk-font-numeric);font-size:.8rem;font-weight:500;color:var(--vk-textDim)}
 .dv-ctx-care{padding:12px 14px;border-radius:var(--dv-r);background:var(--dv-tint);border-inline-start:4px solid var(--vk-accent);color:var(--vk-text)}
}

/* Buttons: one system. Secondary is a soft surface; primary is the solid accent; tiles are tinted; the hospital action is red. */
.vk-btn{display:inline-flex;align-items:center;justify-content:center;gap:10px;min-height:52px;padding:10px 18px;border-radius:var(--dv-r);border:1px solid var(--dv-line-2);background:var(--dv-raise);color:var(--vk-text);font:inherit;font-weight:600;line-height:1.25;text-align:center;cursor:pointer;-webkit-appearance:none;appearance:none;touch-action:manipulation;transition:background-color .18s var(--dv-ease),border-color .18s var(--dv-ease),transform .12s var(--dv-ease),box-shadow .18s var(--dv-ease)}
.vk-btn:hover{background:var(--dv-tint);border-color:color-mix(in oklab,var(--vk-accent) 45%,var(--vk-surface))}
.vk-btn:active{transform:scale(.98)}
.vk-btn:focus-visible{outline:3px solid var(--vk-focus);outline-offset:3px}
.vk-btn:disabled,.vk-btn:disabled:hover{opacity:.5;cursor:not-allowed;transform:none;background:var(--dv-raise);border-color:var(--dv-line-2)}
.vk-btn[aria-pressed="true"]{background:var(--dv-tint-2);border-color:var(--vk-accent);color:var(--vk-text);box-shadow:inset 0 0 0 1px var(--vk-accent)}
.vk-btn.vk-primary,.vk-btn.dv-cta{min-height:56px;background:var(--vk-accent);border-color:var(--vk-accent);color:var(--vk-bg);font-weight:700}
.vk-btn.vk-primary:hover,.vk-btn.dv-cta:hover{background:color-mix(in oklab,var(--vk-accent) 88%,var(--vk-text));border-color:transparent}
.vk-btn.vk-primary:disabled{background:var(--dv-line-2);border-color:transparent;color:var(--vk-text)}
.vk-primary-big,.dv .dv-tile.vk-primary{min-height:64px;width:100%;background:var(--dv-tint);border:1px solid color-mix(in oklab,var(--vk-accent) 40%,var(--vk-surface));color:var(--vk-text);font-weight:650;font-size:1.05rem}
.vk-primary-big:hover,.dv .dv-tile.vk-primary:hover{background:var(--dv-tint-2);border-color:var(--vk-accent)}
.vk-row{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
.vk-dim{color:var(--vk-textDim)}

/* Icons drawn by CSS mask in currentColor. */
.dv-ico::before,.vk-tab::before,.vk-bar .vk-primary::before,.dv-actions>.vk-btn::before,.dv-stat>h2::before,.dv-tile.dv-i-child::before,.dv-tile.dv-i-adult::before,a[href^="tel:"]::before,.vk-bar .vk-btn:not(.vk-primary)::before,.vk-undo .vk-primary::before{content:"";flex:none;width:22px;height:22px;background:currentColor;-webkit-mask:var(--dv-icon) center/contain no-repeat;mask:var(--dv-icon) center/contain no-repeat}

/* Cards */
.vk-panel{padding:20px;border:1px solid var(--dv-line);border-radius:var(--dv-r-lg);background:var(--vk-surface);box-shadow:var(--dv-shadow);display:flex;flex-direction:column;gap:14px}
.vk-panel>*{margin:0}
.vk-main>.vk-btn{width:100%}
.vk-panel ul li::marker{color:var(--vk-accent)}

/* First run and About: what it does (check), what it does not (dash), and the seek-care line as a callout. */
.vk-panel>h3:nth-of-type(1)+ul,.vk-panel>h3:nth-of-type(2)+ul{list-style:none;padding:0;display:flex;flex-direction:column;gap:10px}
.vk-panel>h3:nth-of-type(1)+ul li,.vk-panel>h3:nth-of-type(2)+ul li{display:flex;gap:12px;align-items:flex-start;margin:0}
.vk-panel>h3:nth-of-type(1)+ul li::before,.vk-panel>h3:nth-of-type(2)+ul li::before{content:"";flex:none;width:18px;height:18px;margin-top:.2em;border-radius:50%}
.vk-panel>h3:nth-of-type(1)+ul li::before{box-shadow:inset 0 0 0 5px var(--vk-accent)}
.vk-panel>h3:nth-of-type(2)+ul li::before{box-shadow:inset 0 0 0 2px var(--vk-textDim)}
.vk-panel>p:has(>strong:only-child){padding:14px 16px;border-radius:var(--dv-r);background:var(--dv-tint);border-inline-start:4px solid var(--vk-accent)}
.vk-main>.vk-panel:only-child>h2:first-child{font-size:1.6rem}

/* Settings: segmented choices, fields, inputs */
.vk-field{border:0;padding:0;margin:0 0 18px;min-width:0}
.vk-field>legend,.dv-interval>legend{padding:0;margin-bottom:10px;font-weight:650;color:var(--vk-text)}
.vk-field>.vk-row:not(.vk-wrap){flex-wrap:nowrap;gap:4px;padding:4px;border-radius:calc(var(--vk-radius) + 4px);background:var(--dv-line);}
.vk-field>.vk-row:not(.vk-wrap)>.vk-btn{flex:1 1 0;min-width:0;border-color:transparent;background:transparent;min-height:48px}
.vk-field>.vk-row:not(.vk-wrap)>.vk-btn[aria-pressed="true"]{background:var(--vk-surface);box-shadow:var(--dv-shadow),inset 0 0 0 1.5px var(--vk-accent)}
label{display:flex;flex-direction:column;gap:8px;font-weight:600}
input:not([type="file"]){-webkit-appearance:none;appearance:none;width:100%;min-height:52px;padding:12px 14px;border-radius:var(--dv-r);border:1px solid var(--dv-line-2);background:var(--vk-bg);color:var(--vk-text);font:inherit;font-weight:500;transition:border-color .18s,box-shadow .18s}
input:not([type="file"]):hover{border-color:color-mix(in oklab,var(--vk-accent) 50%,var(--vk-surface))}
input:not([type="file"]):focus-visible{outline:none;border-color:var(--vk-accent);box-shadow:0 0 0 3px var(--vk-focus)}
.vk-file{position:relative}
.vk-file:focus-within{outline:3px solid var(--vk-focus);outline-offset:3px}
.vk-main>.vk-btn+.vk-field,.vk-main>.vk-field+.vk-btn{margin-top:0}

/* Tabs (DV-POL3): every tab shows its full one-line label (12px or more). The row wraps onto a second line instead
   of scrolling sideways, so no tab is hidden off-screen at 360 or 390 px. A soft pill marks the open tab (shape and
   weight, not color alone).
   shortcut: a "4 tabs + More" menu would save one row, but it needs a core nav option (shared e2e opens Settings as the
   last visible tab); upgrade when core adds one. */
.vk-nav.vk-nav{flex:none;display:flex;flex-wrap:wrap;gap:2px;padding:4px 6px;overflow:visible;background:var(--vk-surface);border-top:1px solid var(--dv-line)}
.vk-tab.vk-tab{flex:1 0 auto;min-width:64px;min-height:48px;border:0;border-radius:var(--dv-r);background:transparent;color:var(--vk-textDim);font-size:.76rem;line-height:1.2;font-weight:600;gap:2px;padding:3px 10px;box-shadow:none;white-space:nowrap}
.vk-tab.vk-tab:lang(bn){line-height:1.25}
.vk-tab svg{display:none}
.vk-tab::before{width:20px;height:20px}
.vk-tab:nth-child(1){--dv-icon:var(--dv-i-home)}.vk-tab:nth-child(2){--dv-icon:var(--dv-i-shield)}.vk-tab:nth-child(3){--dv-icon:var(--dv-i-pill)}
.vk-tab:nth-child(4){--dv-icon:var(--dv-i-card)}.vk-tab:nth-child(5){--dv-icon:var(--dv-i-handoff)}.vk-tab:nth-child(6){--dv-icon:var(--dv-i-transfer)}
.vk-tab:nth-child(7){--dv-icon:var(--dv-i-settings)}
.vk-tab:hover{background:var(--dv-tint);color:var(--vk-text)}
.vk-tab[aria-current="page"]{background:var(--dv-tint-2);color:var(--vk-text);font-weight:750}

/* Bottom bar: Go to hospital now, red, full width, on every screen. The day/night switch shows only on the Settings
   tab (the last tab), so the hospital action has the whole row everywhere else (DS-DV2). */
.vk-bar{position:fixed;bottom:0;left:0;right:0;max-width:480px;margin:0 auto;z-index:5;gap:8px;padding:8px 12px calc(8px + env(safe-area-inset-bottom));background:var(--vk-surface)}
.vk-bar>span[aria-hidden],.vk-bar .vk-primary>span[aria-hidden]{display:none}
.vk-bar .vk-btn.vk-primary{flex:1;min-height:56px;background:var(--vk-urgent);border-color:var(--vk-urgent);color:var(--vk-bg);font-size:1.08rem;font-weight:750;border-radius:calc(var(--vk-radius) + 4px);--dv-icon:var(--dv-i-hospital)}
.vk-bar .vk-btn.vk-primary:hover{background:color-mix(in oklab,var(--vk-urgent) 88%,var(--vk-text))}
.vk-bar .vk-btn:not(.vk-primary){flex:0 1 auto;max-width:42%;min-height:56px;padding:6px 12px;font-size:.8rem;font-weight:600;flex-direction:column;gap:2px;--dv-icon:var(--dv-i-moon)}
.vk-bar .vk-btn:not(.vk-primary)::before{width:20px;height:20px}
.vk-bar>.vk-btn:not(.vk-primary):nth-last-child(2){display:none}
.vk-shell:has(.vk-tab:last-child[aria-current="page"]) .vk-bar>.vk-btn:not(.vk-primary):nth-last-child(2){display:inline-flex}

/* Undo and offline notices: one slim row just above the tabs, gone after a few seconds (core timer). */
.vk-undo{flex:none;margin:0 10px 6px;padding:4px 4px 4px 14px;border:1px solid var(--dv-line-2);border-radius:calc(var(--vk-radius) + 2px);background:var(--dv-raise);box-shadow:var(--dv-shadow);font-weight:600;font-size:.92rem}
.vk-undo{display:flex;flex-wrap:nowrap;align-items:center;gap:10px}
.vk-undo>span{line-height:1.25;white-space:nowrap}
.vk-undo>span:first-child{flex:0 1 auto;overflow:hidden;text-overflow:ellipsis}
.vk-undo>span.vk-dim{flex:1 1 auto;font-size:.82rem;font-weight:500}
.vk-undo>.vk-btn{flex:none;min-height:48px;padding:6px 14px;margin-inline-start:auto}
.vk-undo .vk-primary{min-height:48px;--dv-icon:var(--dv-i-undo)}
.vk-undo .vk-primary::before{width:20px;height:20px}

/* People switcher: pills. */
.vk-subjects{flex:none;padding:12px 16px 2px;gap:8px!important;flex-wrap:nowrap!important;overflow-x:auto}
.vk-subjects>.vk-btn{flex:none;border-radius:999px;padding:8px 18px;gap:8px;background:var(--dv-raise)}
.vk-subjects>.vk-btn[aria-current="true"]{background:var(--vk-text);color:var(--vk-bg);border-color:var(--vk-text)}
.vk-subjects>.vk-btn[aria-current="true"] .vk-sev{color:inherit}
.vk-subjects .vk-sev svg{width:16px;height:16px}

/* Alerts: severity shape and word (from core), a matching side rule, a soft tint for urgent. */
.vk-stack{gap:10px}
.vk-alert{position:relative;padding:10px 12px 10px 18px;border:1px solid var(--dv-line);border-radius:var(--dv-r-lg);background:var(--vk-surface);box-shadow:var(--dv-shadow);display:flex;flex-direction:column;gap:6px;overflow:hidden;flex:none}
.vk-alert::before{content:"";position:absolute;inset:0 auto 0 0;width:5px;background:var(--vk-info)}
.vk-alert-due::before{background:var(--vk-due)}
.vk-alert-urgent{background:var(--dv-red-tint);border-color:color-mix(in oklab,var(--vk-urgent) 45%,var(--vk-surface))}
.vk-alert-urgent::before{background:var(--vk-urgent)}
.vk-alert-msg{margin:0;font-weight:600}
.vk-alert-urgent .vk-alert-msg{font-size:1.05rem}
.vk-alert .vk-row .vk-btn{min-height:48px;flex:1 1 auto}
/* Notes (info) are quiet: no shadow, the buttons are low text buttons, so the watch below stays the one focus (DS-DV2). */
.vk-alert-info{box-shadow:none;background:color-mix(in oklab,var(--vk-info) 7%,var(--vk-surface))}
.vk-alert-info .vk-alert-msg{font-weight:550}
.vk-alert-info .vk-row{gap:6px}
.vk-alert-info .vk-row .vk-btn{flex:0 1 auto;min-height:48px;padding:6px 14px;background:transparent;border-color:transparent;color:var(--vk-accent);font-size:.92rem}
.vk-alert-info .vk-row .vk-btn:hover{background:var(--dv-tint)}
.vk-sev{gap:8px;font-size:.85rem}
.vk-sev svg{width:20px;height:20px}
.vk-alert-seen{padding:0 0 0 5px}
.vk-alert-seen .vk-seen{border:0;background:transparent;border-radius:var(--dv-r-lg);padding:10px 14px}

/* Why am I seeing this */
.vk-panel dl{display:grid;gap:4px;margin:0}
.vk-panel dt{font-size:.78rem;font-weight:650;color:var(--vk-textDim);text-transform:uppercase;letter-spacing:.06em;margin-top:10px}
:lang(bn) .vk-panel dt{text-transform:none;letter-spacing:0;font-size:.88rem}
.vk-panel dd{margin:0}
.vk-panel dd blockquote,.dv-quote{margin:0;padding:14px 16px;border-radius:var(--dv-r);background:var(--dv-tint);border-inline-start:4px solid var(--vk-accent);font-weight:500}
/* QA-DV-G5: links were 20-23px tall. Every tap target is at least 48px. */
.dv-quote a,a[href^="tel:"],.vk-panel>p>a,.dv-src a{display:inline-flex;align-items:center;min-height:48px;min-width:48px}

/* Go to hospital now sheet */
section[aria-labelledby="vk-help-title"]{border-top:4px solid var(--vk-urgent)}
#vk-help-title{display:flex;align-items:center;gap:10px;font-size:1.45rem;color:var(--vk-text)}
#vk-help-title::before{content:"";flex:none;width:28px;height:28px;background:var(--vk-urgent);-webkit-mask:var(--dv-i-hospital) center/contain no-repeat;mask:var(--dv-i-hospital) center/contain no-repeat}
.vk-help-extra{display:flex;flex-direction:column;gap:10px;padding-top:14px;border-top:1px solid var(--dv-line)}
.vk-help-extra ul{list-style:none;padding:0;display:flex;flex-direction:column;gap:12px}
.vk-help-extra li{margin:0}
a[href^="tel:"]{gap:10px;margin-inline-start:6px;min-height:56px;padding:0 22px;border-radius:999px;background:var(--dv-red-tint);border:1.5px solid var(--vk-urgent);color:var(--vk-text);font-weight:750;font-size:1.25rem;text-decoration:none;font-variant-numeric:tabular-nums;--dv-icon:var(--dv-i-phone)}
a[href^="tel:"]::before{color:var(--vk-urgent)}
.vk-help-extra small{display:block;margin-top:2px;font-size:.82rem}
.vk-help-extra .vk-primary-big{--dv-icon:var(--dv-i-card)}

/* Handoff and transfer */
.vk-panel>pre{padding:16px;border-radius:var(--dv-r);background:var(--vk-bg);border:1px solid var(--dv-line)}
.vk-col{gap:14px}

/* Log sheet */
.vk-sheet{position:static;border-color:color-mix(in oklab,var(--vk-accent) 40%,var(--vk-surface))}
.vk-sheet .vk-row .vk-btn{flex:1 1 auto}
.vk-sheet output.vk-timer-num{min-width:3ch;text-align:center}

/* Screens */
.dv{display:flex;flex-direction:column;gap:16px}
.dv-head{display:flex;justify-content:space-between;align-items:center;gap:var(--vk-space)}
.dv-q{font-size:1.15rem;font-weight:650}
.dv-note{padding:10px 14px;border-radius:var(--dv-r);background:var(--dv-line);font-size:.9rem;color:var(--vk-textDim)}
.dv-meta{color:var(--vk-textDim);font-weight:500}

/* Illness-day hero and day strip. Shape + number + word, never color alone. */
.dv-hero{gap:16px}
.dv-big{font-family:var(--vk-font-display);font-size:2rem;line-height:1.15;font-weight:750;color:var(--vk-text);font-variant-numeric:tabular-nums}
:lang(en) .dv-big{letter-spacing:-.02em}
.dv-days{list-style:none;margin:0;padding:0;display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:6px}
.dv-day{margin:0!important;min-width:0;min-height:76px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;border-radius:var(--dv-r);color:var(--vk-textDim);padding:8px 2px;background:var(--dv-line)}
.dv-day .dv-shape{font-size:.7rem;line-height:1;opacity:.85}
.dv-day .dv-num{font-family:var(--vk-font-numeric);font-size:1.3rem;font-weight:700;line-height:1.1;color:var(--vk-text);font-variant-numeric:tabular-nums}
.dv-day .dv-cap{font-size:.72rem;white-space:nowrap;font-weight:600}
.dv-today.dv-today{background:var(--vk-accent);color:var(--vk-bg);box-shadow:0 6px 18px -8px color-mix(in oklab,var(--vk-accent) 70%,transparent)}
.dv-today .dv-num{color:var(--vk-bg);font-size:1.5rem}
.dv-day:not(.dv-today):has(~ .dv-today){background:var(--dv-tint)}
.dv-today~.dv-day{background:transparent;box-shadow:inset 0 0 0 1.5px var(--dv-line-2)}

/* Urine and vomit */
.dv-stat{gap:12px}
.dv-stat>h2{display:flex;align-items:center;gap:10px}
.dv-stat>h2::before{width:24px;height:24px;color:var(--vk-accent)}
.dv-i-urine{--dv-icon:var(--dv-i-drop)}.dv-i-vomit{--dv-icon:var(--dv-i-bowl)}
.dv-count{display:flex;gap:8px;flex-wrap:wrap;font-family:var(--vk-font-numeric);font-variant-numeric:tabular-nums}
.dv-count>span{padding:8px 14px;border-radius:999px;background:var(--dv-line);font-weight:650}
.vk-timer{gap:16px}
.vk-timer svg circle:first-child{stroke:var(--dv-line-2)}
.vk-timer svg circle{stroke-linecap:round}
.vk-timer-num{font-family:var(--vk-font-numeric);font-size:1.9rem;font-weight:750;line-height:1.15;color:var(--vk-text);font-variant-numeric:tabular-nums}
.vk-tone-calm{color:var(--vk-accent)}

/* Log now */
.dv-actions{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.dv-actions>.vk-btn{flex-direction:column;gap:8px;min-height:96px;padding:14px 10px;width:auto}
.dv-actions>.vk-btn::before{width:28px;height:28px}
.dv-actions>.vk-btn:nth-child(1){--dv-icon:var(--dv-i-drop)}.dv-actions>.vk-btn:nth-child(2){--dv-icon:var(--dv-i-bowl)}
.dv-actions>.vk-btn:nth-child(3){--dv-icon:var(--dv-i-dropPlus);min-height:72px}.dv-actions>.vk-btn:nth-child(4){--dv-icon:var(--dv-i-thermo);min-height:72px}
.dv-actions>.vk-btn:nth-child(n+3)::before{width:22px;height:22px}
.dv-wide{min-height:56px}

/* Setup */
.dv-setup .dv-tile{justify-content:flex-start;padding-inline:18px;gap:14px}
.dv-tile.dv-i-child{--dv-icon:var(--dv-i-child)}.dv-tile.dv-i-adult{--dv-icon:var(--dv-i-adult)}
.dv-tile.dv-i-child::before,.dv-tile.dv-i-adult::before{width:28px;height:28px;color:var(--vk-accent)}
.dv-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.dv-grid .dv-tile{justify-content:center;font-variant-numeric:tabular-nums}
.dv-grid .dv-tile:first-child{grid-column:1 / -1}

/* The watch: the hourglass is the signature. Sand runs as the 48 hours pass. */
.dv-watch{gap:16px;background:linear-gradient(180deg,var(--dv-tint),var(--vk-surface) 70%)}
.dv-watch-head{display:grid;grid-template-columns:auto 1fr;gap:18px;align-items:center}
.dv-watch-text{display:flex;flex-direction:column;gap:6px;min-width:0}
.dv-glass{display:block;color:var(--vk-accent)}
.dv-glass .dv-glass-line{fill:none;stroke:color-mix(in oklab,var(--vk-text) 55%,var(--vk-surface));stroke-width:2.2;stroke-linejoin:round}
.dv-glass .dv-cap{fill:currentColor}
.dv-glass .dv-sand{fill:var(--vk-accent)}
.dv-glass .dv-cap{fill:color-mix(in oklab,var(--vk-text) 70%,var(--vk-surface))}
.dv-glass .dv-stream{fill:var(--vk-accent);animation:dv-run var(--vk-motion,4s) ease-in-out infinite}
@keyframes dv-run{0%,100%{opacity:.35}50%{opacity:1}}
.dv-watch-idle .dv-glass{opacity:.75}
/* Inside the watch the quote is a quiet aside: a thin rule, no fill, so the time stays the focus. Text stays verbatim. */
.dv-watch .dv-quote{background:transparent;padding:2px 0 2px 14px;border-inline-start:3px solid var(--dv-line-2);border-radius:0;font-size:.95rem}
.dv-watch .dv-quote cite{font-size:.82rem}
/* Home: the watch card leads; the Home heading is a quiet section label below it, with air above. */
.vk-main>.dv+.dv{margin-top:8px}
.dv-head h1{font-size:1.05rem;font-weight:650;color:var(--vk-textDim)}
:lang(en) .dv-head h1{text-transform:uppercase;letter-spacing:.08em;font-size:.85rem}
.dv-elapsed{color:var(--vk-textDim);font-weight:600}
.dv-elapsed strong{display:block;margin-top:2px;font-size:2rem;line-height:1.15;font-weight:750;color:var(--vk-text);font-variant-numeric:tabular-nums}
:lang(en) .dv-elapsed strong{letter-spacing:-.02em}
.dv-marker{display:flex;gap:10px;align-items:center;padding:10px 14px;border-radius:var(--dv-r);background:var(--dv-line);font-weight:650}
.dv-diamond{flex:none;width:12px;height:12px;transform:rotate(45deg);border:2px solid var(--vk-accent);border-radius:2px}
.dv-keep{font-weight:650}
.dv-confirm{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.dv-confirm>p{grid-column:1 / -1;font-weight:650;font-size:1.1rem}
.dv-first{gap:12px}
.dv-first .dv-check{display:flex;flex-direction:column;gap:14px}

/* Pressed-state box: hollow when off, filled with a tick when on (shape, not color alone). */
.dv-box{flex:none;width:20px;height:20px;border-radius:50%;box-shadow:inset 0 0 0 2px var(--dv-line-2);transition:box-shadow .18s var(--dv-ease)}
[aria-pressed="true"]>.dv-box{box-shadow:inset 0 0 0 6px var(--vk-accent)}
.dv-interval{border:0;padding:0;margin:0;display:flex;flex-wrap:wrap;gap:8px;min-width:0}
.dv-interval>legend{width:100%}
.dv-chip.dv-chip{flex:1 1 auto;min-height:48px;border-radius:999px;padding:8px 16px;font-variant-numeric:tabular-nums}

/* Warning-sign check */
.dv-check{display:flex;flex-direction:column;gap:14px}
.dv-signs{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:10px}
/* Two equal columns: the buttons never overlap or shrink below 56px. */
.dv-signs li{margin:0;display:grid;grid-template-columns:1fr 1fr;align-items:stretch;gap:8px;padding:14px;border:1px solid var(--dv-line);border-radius:var(--dv-r-lg);background:var(--vk-surface);transition:border-color .18s,background-color .18s}
.dv-signs li:has([aria-pressed="true"]){border-color:var(--dv-line-2)}
.dv-signs li:has(.dv-opt-yes[aria-pressed="true"]){border-color:color-mix(in oklab,var(--vk-urgent) 55%,var(--vk-surface));background:var(--dv-red-tint)}
.dv-sign-name{grid-column:1 / -1;overflow-wrap:anywhere;font-weight:650;font-size:1.05rem;padding:0 2px 4px}
.dv-signs button{min-width:56px;min-height:56px;justify-content:flex-start;padding-inline:14px}
.dv-opt-yes[aria-pressed="true"]{border-color:var(--vk-urgent);box-shadow:inset 0 0 0 1px var(--vk-urgent);background:var(--vk-surface)}
.dv-opt-yes[aria-pressed="true"]>.dv-box{box-shadow:inset 0 0 0 6px var(--vk-urgent)}
.dv-src{display:block;color:var(--vk-textDim);font-size:.82rem;font-weight:600}
.dv-src a{color:var(--vk-accent)}
.dv-check>.dv-cta{width:100%}

/* Quotes */
.dv-quote p{font-weight:500}
.dv-quote cite{display:block;color:var(--vk-textDim);font-size:.85rem;font-style:inherit;margin-top:6px}
.dv-quote a{color:var(--vk-accent)}
.dv-draft{margin-top:10px!important;padding-top:10px;border-top:1px dashed var(--dv-line-2);color:var(--vk-textDim)}

/* Medicines */
.dv-plans{list-style:none;padding:0;display:flex;flex-direction:column;gap:10px}
.dv-plans:empty{display:none}
.dv-plan{margin:0!important;gap:10px}
.dv-plan>strong{font-size:1.1rem}
.dv-plan .vk-primary{width:100%}
.dv-blocked{display:flex;flex-direction:column;gap:10px;padding:14px;border-radius:var(--dv-r);background:var(--dv-red-tint);border:1px solid color-mix(in oklab,var(--vk-urgent) 50%,var(--vk-surface))}
.dv-blocked>p{display:flex;gap:10px;align-items:flex-start;font-weight:650}
.dv-stop{flex:none;width:16px;height:16px;margin-top:4px;background:var(--vk-urgent);clip-path:polygon(30% 0,70% 0,100% 30%,100% 70%,70% 100%,30% 100%,0 70%,0 30%)}
.dv-form{gap:16px}
.dv-form p[role="alert"]{color:var(--vk-urgent);font-weight:650}

/* Clinic card */
.dv-card-cols{display:flex;flex-direction:column;gap:14px}
.dv-paper{padding:18px 20px;border-radius:var(--dv-r-lg);background:var(--vk-surface);border:1px solid var(--dv-line);border-top:4px solid var(--vk-accent);box-shadow:var(--dv-shadow)}
.dv-card>.vk-btn{width:100%}
@media (min-width:600px){.dv-card-cols{display:grid;grid-template-columns:1fr 1fr}}

@media (prefers-reduced-motion:reduce){.vk-btn:active{transform:none}}
`;

export function injectAppCss(): void {
  const el = document.createElement("style");
  el.textContent = appCss;
  document.head.appendChild(el);
}
