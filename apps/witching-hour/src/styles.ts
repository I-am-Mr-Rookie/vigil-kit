// App-level CSS for Witching Hour. Injected before the core shell CSS, so every rule starts with `html body` to win.
// Design brief: docs/design/witching-hour.md. Colours come from theme variables (plus a few app tints mixed from them).
// Calm night use: no flashes, no large bright fills, slow motion only, all of it off under reduced motion.
// Type scale 13 / 15 / 17 / 20 / 26 / 44 px. Space 4 / 8 / 12 / 16 / 20 / 24 / 32 px. Radius 12 / 16 / 24 / 28 / pill.
import { displayFont, textFont } from "../fonts.js";
import { iconUrl } from "./glyphs/icons.js";

const H = "html body";
const LATIN = "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD";
const mask = (name: string): string => `-webkit-mask:${iconUrl(name)} center/contain no-repeat;mask:${iconUrl(name)} center/contain no-repeat`;
const icon = (size: number): string => `content:"";display:block;flex:none;width:${size}px;height:${size}px;background:currentColor`;

// Core tab order for this config: Home, Night, Medicine, Handoff, Transfer, Settings (screens/index.tsx + shell.transfer).
// shortcut: icons are matched by position because core tabs carry no id class; move to a class if core adds one.
const TAB_ICONS = ["home", "night", "medicine", "handoff", "transfer", "settings"];
// Quick log grid order in Home.tsx: feed left, feed right, bottle, wet, dirty, sleep.
const GRID_ICONS = ["sideLeft", "sideRight", "bottle", "drop", "diaper", "sleep"];

const BAR = 74; // bottom bar: help button 56 + padding
const NAV = 68; // tab dock: tab 56 + padding
const SAFE = "env(safe-area-inset-bottom, 0px)";

export const appCss = `
@font-face{font-family:"WH Display";font-weight:300 700;font-display:swap;src:url(${displayFont}) format("woff2-variations"),url(${displayFont}) format("woff2");unicode-range:${LATIN}}
@font-face{font-family:"WH Text";font-weight:400 800;font-display:swap;src:url(${textFont}) format("woff2-variations"),url(${textFont}) format("woff2");unicode-range:${LATIN}}

html{color-scheme:dark;scrollbar-color:var(--vk-border) transparent;scrollbar-width:thin;-webkit-text-size-adjust:100%}
${H}{--wh-raised:#2A221D;--wh-sunk:#110D0B;--wh-line:color-mix(in srgb,var(--vk-text) 11%,transparent);--wh-line-strong:color-mix(in srgb,var(--vk-text) 22%,transparent);--wh-ink:#24170C;--wh-glow:color-mix(in srgb,var(--vk-accent) 16%,transparent);--wh-ease:cubic-bezier(.2,.7,.2,1);
  font-family:var(--vk-font-body);font-size:16px;line-height:1.5;font-weight:450;letter-spacing:.005em;-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale;-webkit-tap-highlight-color:transparent;text-rendering:optimizeLegibility}
${H} ::selection{background:color-mix(in srgb,var(--vk-accent) 38%,transparent);color:var(--vk-text)}
${H}::-webkit-scrollbar,${H} *::-webkit-scrollbar{width:8px;height:8px}
${H}::-webkit-scrollbar-thumb,${H} *::-webkit-scrollbar-thumb{background:var(--vk-border);border-radius:8px;border:2px solid var(--vk-bg)}
${H}::-webkit-scrollbar-track,${H} *::-webkit-scrollbar-track{background:transparent}

/* Shell */
/* App frame: one screen tall. Only the content scrolls; alerts sit above it and the toast, tab dock and help bar
   sit below it, so no control ever lies under a pinned bar (axe target-size, and a tired thumb). */
${H} .vk-shell{max-width:440px;height:100dvh;min-height:0;padding-bottom:0;overflow:hidden;background:var(--vk-bg)}
${H} .vk-main{flex:1 1 auto;min-height:0;overflow-y:auto;overscroll-behavior:contain;display:flex;flex-direction:column;gap:16px;padding:16px 16px 20px}
${H} .vk-main>*{flex:none}
${H} .vk-main:focus{outline:none}
${H} .vk-main:focus-visible{outline:3px solid var(--vk-focus);outline-offset:-3px;border-radius:12px}
${H} .vk-main>.wh-hero{flex:1 0 auto}
${H} .vk-main h1,${H} .vk-main h2{font-family:var(--vk-font-display);font-variation-settings:"SOFT" 100;font-weight:560;letter-spacing:-.01em;line-height:1.2;color:var(--vk-text)}
${H} .vk-main h1{font-size:26px;margin:0 0 12px}
${H} .vk-main h2{font-size:22px;margin:0 0 12px}
${H} .vk-main h3{font-size:15px;font-weight:700;letter-spacing:.01em;margin:16px 0 8px;color:var(--vk-text)}
${H} .vk-main p{font-size:15px;line-height:1.55;margin:0 0 12px}
${H} .vk-main strong{font-weight:700;color:var(--vk-text)}
${H} .vk-main ul{list-style:none;padding:0;margin:0 0 12px;font-size:15px;line-height:1.5}
${H} .vk-main ul>li{position:relative;padding-left:22px;margin-bottom:8px}
${H} .vk-main ul>li::before{content:"";position:absolute;left:4px;top:.6em;width:7px;height:7px;border-radius:50%;background:var(--vk-accent);opacity:.85}
${H} .vk-main dl{margin:0 0 12px}
${H} .vk-main dt{font-size:13px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--vk-textDim);margin-top:16px}
${H} .vk-main dd{margin:4px 0 0;font-size:15px;line-height:1.55}
${H} .vk-main blockquote,${H} .wh-quote{margin:8px 0 8px;padding:12px 14px;border-left:3px solid var(--vk-accent);border-radius:4px 12px 12px 4px;background:color-mix(in srgb,var(--vk-accent) 7%,var(--vk-surface));font-size:15px;line-height:1.55}
${H} .vk-main pre{font-family:var(--vk-font-body)!important;font-size:15px;line-height:1.6;margin:0 0 16px}
${H} .vk-main a{color:var(--vk-accent);text-decoration:underline;text-decoration-thickness:1.5px;text-underline-offset:3px;border-radius:6px}
${H} .vk-main a:hover{text-decoration-thickness:2.5px}
${H} a:focus-visible{outline:3px solid var(--vk-focus);outline-offset:3px}
${H} legend{font-size:13px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--vk-textDim);padding:0;margin-bottom:8px}
${H} .vk-field{margin:0 0 20px}
${H} .vk-dim{color:var(--vk-textDim)}

/* Buttons: one family. Secondary = raised, primary = candle fill, pill. */
${H} .vk-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:48px;min-width:48px;padding:0 18px;border-radius:16px;border:1px solid var(--wh-line);background:var(--wh-raised);color:var(--vk-text);font-family:var(--vk-font-body);font-size:15px;font-weight:650;line-height:1.2;letter-spacing:.005em;cursor:pointer;-webkit-appearance:none;appearance:none;transition:background-color 160ms var(--wh-ease),border-color 160ms var(--wh-ease),transform 120ms var(--wh-ease),color 160ms var(--wh-ease)}
${H} .vk-btn:hover{background:color-mix(in srgb,var(--vk-text) 7%,var(--wh-raised));border-color:var(--wh-line-strong)}
${H} .vk-btn:active{transform:scale(.97);background:color-mix(in srgb,var(--vk-text) 3%,var(--wh-raised))}
${H} .vk-btn:focus-visible{outline:3px solid var(--vk-focus);outline-offset:3px}
${H} .vk-btn:disabled{cursor:not-allowed;opacity:1;color:var(--vk-textDim);background:transparent;border:1px dashed var(--vk-border);transform:none}
${H} .vk-btn[aria-pressed="true"]{background:color-mix(in srgb,var(--vk-accent) 16%,var(--vk-surface));border-color:color-mix(in srgb,var(--vk-accent) 70%,transparent);color:var(--vk-text)}
${H} .vk-sheet .vk-btn[aria-pressed="true"]::before{${icon(16)};${mask("check")};color:var(--vk-accent)}
${H} .vk-btn.vk-primary,${H} button.vk-primary-big{min-height:56px;min-width:56px;border-radius:999px;border:0;background:var(--vk-accent);color:var(--wh-ink);font-weight:750;font-size:16px;box-shadow:0 1px 0 rgba(255,230,200,.25) inset,0 6px 18px -8px color-mix(in srgb,var(--vk-accent) 60%,transparent)}
${H} .vk-btn.vk-primary:hover,${H} button.vk-primary-big:hover{background:color-mix(in srgb,#FFE2BF 14%,var(--vk-accent))}
${H} .vk-btn.vk-primary:active,${H} button.vk-primary-big:active{background:color-mix(in srgb,#000 10%,var(--vk-accent))}
${H} .vk-btn.vk-primary:disabled{background:transparent;color:var(--vk-textDim);border:1px dashed var(--vk-border);box-shadow:none}
${H} label.vk-primary-big{min-height:56px;border-radius:999px;font-size:16px;cursor:pointer}
${H} .vk-file:focus-within{outline:3px solid var(--vk-focus);outline-offset:3px}
/* Destructive confirm (Delete all, second tap): urgent outline, not the candle fill. */
${H} .vk-panel:not(.vk-sheet)>.vk-row>.vk-btn.vk-primary{background:color-mix(in srgb,var(--vk-urgent) 14%,var(--vk-surface));color:var(--vk-urgent);border:1px solid color-mix(in srgb,var(--vk-urgent) 60%,transparent);box-shadow:none}
${H} .vk-row{gap:10px;flex-wrap:wrap}
${H} .vk-row>.vk-btn{flex:1 1 auto}

/* Cards */
${H} .vk-panel{padding:20px;border-radius:24px;border:1px solid var(--wh-line);background:var(--vk-surface);box-shadow:0 1px 0 rgba(255,236,214,.04) inset,0 12px 32px -20px rgba(0,0,0,.8)}
${H} .vk-panel>.vk-btn:last-child,${H} .vk-panel>.vk-row:last-child{margin-top:8px}
${H} .vk-panel>.vk-btn{width:100%}
${H} .vk-main>.vk-btn{width:100%}
${H} .vk-col{gap:12px}

/* First run: the ghost greets, the two lists read as can and cannot. */
${H} .vk-main>section.vk-panel:has(>h3):has(>.vk-primary)::before{${icon(56)};${mask("ghost")};color:var(--vk-text);margin:4px auto 16px;filter:drop-shadow(0 0 14px var(--wh-glow))}
${H} .vk-main>section.vk-panel:has(>h3):has(>.vk-primary)>h2{text-align:center;font-size:28px}
${H} .vk-panel>h3:first-of-type+ul>li::before{${icon(16)};${mask("check")};position:absolute;left:0;top:.2em;border-radius:0;color:var(--vk-accent);opacity:1}
${H} .vk-panel>h3:nth-of-type(2)+ul>li::before{${icon(16)};${mask("dash")};position:absolute;left:0;top:.2em;border-radius:0;color:var(--vk-textDim);opacity:1}
${H} .vk-panel>h3+ul>li{padding-left:26px}
${H} .vk-panel>p:has(>strong){margin:16px 0 4px;padding:12px 14px;border-radius:14px;background:color-mix(in srgb,var(--vk-urgent) 9%,var(--vk-surface));border:1px solid color-mix(in srgb,var(--vk-urgent) 35%,transparent)}

/* Get help panel: urgent dots, never the candle. */
${H} section[aria-labelledby="vk-help-title"]{border-color:color-mix(in srgb,var(--vk-urgent) 35%,transparent)}
${H} section[aria-labelledby="vk-help-title"] ul>li::before{background:var(--vk-urgent)}
${H} .vk-help-extra{margin:8px 0}
/* The local-number line comes right after the cited list; source and break quotes follow. */
${H} section[aria-labelledby="vk-help-title"]{display:flex;flex-direction:column}
${H} section[aria-labelledby="vk-help-title"]>p{order:1;font-weight:650;color:var(--vk-text);padding:12px 14px;border-radius:14px;background:color-mix(in srgb,var(--vk-urgent) 9%,var(--vk-surface));border:1px solid color-mix(in srgb,var(--vk-urgent) 35%,transparent)}
${H} section[aria-labelledby="vk-help-title"]>.vk-help-extra{order:2}
${H} section[aria-labelledby="vk-help-title"]>.vk-btn{order:3}
${H} .vk-help-extra>h3{font-size:13px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--vk-textDim);margin:12px 0 8px}

/* Alerts: tinted card, shape marker from core, coloured edge. */
${H} .vk-stack{position:relative;flex:none;max-height:45dvh;overflow-y:auto;padding:12px 16px 0;gap:8px;background:var(--vk-bg)}
${H} .vk-stack:empty{display:none}
${H} .vk-alert{padding:14px 16px;border-radius:20px;border:1px solid var(--wh-line);background:var(--vk-surface);box-shadow:0 10px 24px -18px rgba(0,0,0,.9)}
${H} .vk-alert-urgent{background:color-mix(in srgb,var(--vk-urgent) 10%,var(--vk-surface));border-color:color-mix(in srgb,var(--vk-urgent) 55%,transparent)}
${H} .vk-alert-due{background:color-mix(in srgb,var(--vk-due) 8%,var(--vk-surface));border-color:color-mix(in srgb,var(--vk-due) 45%,transparent)}
${H} .vk-alert-info{background:color-mix(in srgb,var(--vk-info) 7%,var(--vk-surface));border-color:color-mix(in srgb,var(--vk-info) 40%,transparent)}
${H} .vk-alert-msg{font-size:15px;font-weight:600;margin:6px 0 10px}
${H} .vk-alert-seen{padding:0;background:var(--vk-surface)}
${H} .vk-seen{border:0;background:transparent;padding:0 16px;border-radius:20px}

/* Sheets: card with a grabber, rises in slowly. */
${H} .vk-sheet{position:static;padding:28px 20px 20px;border-radius:28px;background:var(--vk-surface);border:1px solid var(--wh-line-strong);box-shadow:0 -12px 40px -24px rgba(0,0,0,.9);animation:wh-rise 280ms var(--wh-ease) both}
${H} .vk-sheet::before{content:"";display:block;width:40px;height:4px;border-radius:4px;background:var(--wh-line-strong);margin:-16px auto 16px}
${H} .vk-sheet>h2{text-align:center}
${H} .vk-sheet>.vk-row:last-child{flex-wrap:nowrap}
${H} .vk-sheet>.vk-row:last-child>.vk-btn{flex:1 1 0;min-height:56px}
${H} .vk-sheet>.vk-row:last-child>.vk-primary{flex:1.6 1 0}
${H} .vk-sheet output.vk-timer-num{display:block;text-align:center;margin:4px 0 16px}
@keyframes wh-rise{from{transform:translateY(12px)}to{transform:none}}
${H} .vk-timer-num{font-family:var(--vk-font-numeric);font-variation-settings:"SOFT" 100;font-weight:500;font-size:36px;line-height:1.1;font-variant-numeric:lining-nums tabular-nums;color:var(--vk-text)}
${H} .vk-sheet .vk-row>output.vk-timer-num{flex:1;text-align:center;min-width:64px}
${H} .vk-sheet .vk-row>button[aria-label]{flex:0 0 56px;min-height:56px;border-radius:50%;padding:0;font-size:22px}

/* Undo bar and offline notice: a toast pill just above the tab dock. In flow, so it never covers content. */
${H} .vk-undo{position:relative;flex:none;z-index:4;display:flex;align-items:center;gap:12px;margin:0 12px 10px;min-height:56px;padding:6px 6px 6px 18px;border-radius:999px;border:1px solid var(--wh-line-strong);background:var(--wh-raised);box-shadow:0 14px 30px -12px rgba(0,0,0,.85);font-size:15px;font-weight:600;animation:wh-rise 240ms var(--wh-ease) both}
${H} .vk-undo>span:first-child{flex:1}
${H} .vk-undo .vk-dim{font-weight:500;font-size:13px;font-variant-numeric:tabular-nums}
${H} .vk-undo .vk-btn{min-height:48px;border-radius:999px}
${H} .vk-undo .vk-btn.vk-primary{flex:none;min-height:48px;padding:0 20px;font-size:15px}

/* Tab dock */
${H} .vk-shell>nav{position:relative;flex:none;z-index:3;display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:2px;height:${NAV}px;padding:6px 8px;background:var(--vk-surface);border:1px solid var(--wh-line);border-bottom:0;border-radius:24px 24px 0 0;box-shadow:0 -10px 30px -20px rgba(0,0,0,.9)}
${H} .vk-shell>nav .vk-tab{min-height:56px;min-width:0;padding:4px 2px;border:0;border-radius:16px;background:transparent;color:var(--vk-textDim);font-size:12px;font-weight:600;gap:4px;letter-spacing:0;white-space:nowrap;overflow:hidden;transition:color 160ms var(--wh-ease),background-color 160ms var(--wh-ease)}
${H} .vk-shell>nav .vk-tab svg{display:none}
${H} .vk-shell>nav .vk-tab::before{${icon(22)};border-radius:0}
${TAB_ICONS.map((n, i) => `${H} .vk-shell>nav .vk-tab:nth-child(${i + 1})::before{${mask(n)}}`).join("\n")}
${H} .vk-shell>nav .vk-tab:hover{color:var(--vk-text);background:color-mix(in srgb,var(--vk-text) 5%,transparent)}
${H} .vk-shell>nav .vk-tab[aria-current="page"]{color:var(--vk-text);font-weight:750;background:color-mix(in srgb,var(--vk-accent) 14%,transparent)}
${H} .vk-shell>nav .vk-tab[aria-current="page"]::before{color:var(--vk-accent)}
${H} .vk-shell>nav .vk-tab:focus-visible{outline-offset:-3px}

/* Bottom bar: Get help now, always in reach. Urgent tint, octagon-free label from core. */
${H} .vk-bar{position:relative;flex:none;z-index:3;display:flex;align-items:center;gap:10px;min-height:calc(${BAR}px + ${SAFE});padding:9px 16px calc(9px + ${SAFE});background:var(--vk-surface);border:1px solid var(--wh-line);border-top:1px solid var(--wh-line);border-bottom:0}
${H} .vk-bar .vk-btn.vk-primary{flex:1;background:color-mix(in srgb,var(--vk-urgent) 13%,var(--vk-surface));color:var(--vk-urgent);border:1px solid color-mix(in srgb,var(--vk-urgent) 55%,transparent);box-shadow:none;font-weight:750}
${H} .vk-bar .vk-btn.vk-primary:hover{background:color-mix(in srgb,var(--vk-urgent) 19%,var(--vk-surface))}
${H} .vk-bar .vk-btn.vk-primary>span[aria-hidden]{font-size:12px}

/* Inputs */
${H} input.wh-input{display:block;width:100%;min-height:56px;padding:0 16px;margin-top:8px;font-family:var(--vk-font-body);font-size:17px;font-weight:550;color:var(--vk-text);background:var(--wh-sunk);border:1.5px solid var(--vk-border);border-radius:16px;caret-color:var(--vk-accent);-webkit-appearance:none;appearance:none;transition:border-color 160ms var(--wh-ease),box-shadow 160ms var(--wh-ease)}
${H} input.wh-input:hover{border-color:color-mix(in srgb,var(--vk-text) 35%,var(--vk-border))}
${H} input.wh-input:focus{outline:none;border-color:var(--vk-focus);box-shadow:0 0 0 3px color-mix(in srgb,var(--vk-focus) 35%,transparent)}
${H} input.wh-input::placeholder{color:var(--vk-textDim)}
${H} input.wh-input[type="date"]{line-height:56px}
${H} input.wh-input::-webkit-calendar-picker-indicator{cursor:pointer;opacity:.75;filter:invert(.85) sepia(.4)}
${H} input.wh-input::-webkit-datetime-edit-fields-wrapper{padding:0}
${H} .wh-field{display:block;margin-bottom:16px;font-size:13px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--vk-textDim)}
${H} .wh-field>input{text-transform:none;letter-spacing:0}

/* Ghost timer: the signature. It takes the spare height of the screen, so the log controls stay together at
   the bottom and no empty gap opens between them. Everything you read (feed, diaper, sleep) sits in this card. */
${H} .wh-hero{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:20px 20px 8px;border-radius:28px;background:radial-gradient(150px 130px at 50% 40%,var(--wh-glow),transparent 70%),var(--vk-surface);border:1px solid var(--wh-line)}
${H} .wh-hero-main{display:flex;align-items:center;justify-content:center;gap:16px;text-align:left}
${H} .wh-hero svg{flex:none;width:72px;height:72px;color:var(--vk-text)}
${H} .wh-hero-text{min-width:0}
${H} .wh-hero-label{font-size:13px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--vk-textDim)}
${H} .wh-hero-time{font-family:var(--vk-font-numeric);font-variation-settings:"SOFT" 100;font-weight:480;font-size:44px;line-height:1.08;letter-spacing:-.01em;font-variant-numeric:lining-nums tabular-nums;color:var(--vk-text)}
${H} .wh-hero-empty .wh-hero-time{font-size:34px;color:var(--vk-textDim)}
${H} .wh-hero .wh-status>span{background:color-mix(in srgb,var(--vk-bg) 55%,var(--vk-surface))}
${H} .wh-hero .wh-demo-link{margin-top:-6px}
${H} .wh-ghost{animation:wh-float calc(var(--vk-motion) * 4) ease-in-out infinite alternate}
@keyframes wh-float{from{translate:0 0}to{translate:0 -5px}}

/* Home */
${H} .wh-home{display:flex;flex-direction:column;gap:12px}
${H} .wh-status{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;font-size:13px;font-weight:550;color:var(--vk-textDim);margin:0}
${H} .wh-status>span{padding:4px 12px;border-radius:999px;background:var(--vk-surface);border:1px solid var(--wh-line)}
${H} .wh-status>.wh-running{color:var(--vk-text);border-color:color-mix(in srgb,var(--vk-accent) 55%,transparent)}
${H} .wh-status>.wh-running::before{content:"";display:inline-block;width:7px;height:7px;margin-right:7px;border-radius:50%;background:var(--vk-accent);vertical-align:1px}
/* One toast at a time: while an undo is offered, the offline notice (always first) waits. */
${H} .vk-undo:has(+.vk-undo){display:none}
${H} .wh-when{display:grid;grid-template-columns:auto repeat(4,1fr);align-items:center;gap:4px;padding:4px 4px 4px 14px;border-radius:20px;background:var(--vk-surface);border:1px solid var(--wh-line)}
${H} .wh-when-label{font-size:13px;font-weight:650;line-height:1.2;color:var(--vk-textDim);max-width:76px;margin-right:6px}
${H} .wh-when .vk-btn{min-height:48px;min-width:0;padding:0 4px;font-size:14px;white-space:nowrap;border-radius:16px;border-color:transparent;background:transparent;color:var(--vk-textDim)}
${H} .wh-when .vk-btn:hover{color:var(--vk-text);background:color-mix(in srgb,var(--vk-text) 5%,transparent)}
${H} .wh-when .vk-btn[aria-pressed="true"]{background:var(--wh-raised);color:var(--vk-accent);border-color:var(--wh-line-strong);box-shadow:0 4px 12px -6px rgba(0,0,0,.8)}
${H} .wh-morebtn{align-self:stretch;justify-content:space-between;min-height:56px;padding:0 16px 0 20px;border-radius:20px;background:var(--vk-surface)}
${H} .wh-morebtn::after{${icon(20)};${mask("chevron")};color:var(--vk-textDim)}
${H} .wh-bottom{margin-top:0;display:flex;flex-direction:column;gap:10px}
/* More, and Feed done while a breast feed runs: one row, Feed done first and in the candle fill. */
${H} .wh-actions{display:grid;grid-template-columns:1fr;gap:8px}
${H} .wh-actions-run{grid-template-columns:1.25fr 1fr}
${H} .wh-actions>button.vk-primary-big{min-height:56px;border-radius:20px;padding:0 12px;gap:8px}
${H} .wh-actions>button.vk-primary-big::before{${icon(20)};${mask("check")}}
${H} .vk-sheet>output.vk-timer-num{font-size:28px}
${H} .vk-panel>h3:first-child{margin-top:0;font-family:var(--vk-font-display);font-variation-settings:"SOFT" 100;font-size:20px;font-weight:560}
${H} .wh-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
${H} .wh-grid .vk-btn{flex-direction:column;gap:6px;width:100%;min-height:68px;padding:8px 4px;border-radius:20px;font-size:14px;font-weight:650;line-height:1.15;text-align:center;color:var(--vk-text);background:var(--wh-raised);border:1px solid var(--wh-line);box-shadow:none}
${H} .wh-grid .vk-btn::before{${icon(24)};color:var(--vk-accent)}
${GRID_ICONS.map((n, i) => `${H} .wh-grid>.vk-btn:nth-child(${i + 1})::before{${mask(n)}}`).join("\n")}
${H} .wh-grid .vk-btn:hover{border-color:color-mix(in srgb,var(--vk-accent) 40%,transparent);background:color-mix(in srgb,var(--vk-text) 6%,var(--wh-raised))}
${H} .wh-grid .vk-btn:active{background:color-mix(in srgb,var(--vk-accent) 12%,var(--wh-raised))}
${H} .wh-more{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin-bottom:16px}
${H} .wh-more .vk-btn{width:100%;min-height:56px;padding:0 8px}
${H} .wh-cap{font-size:13px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--vk-textDim);margin:20px 0 8px}
${H} .vk-panel>.wh-cap:first-of-type{margin-top:4px}
${H} .wh-note{font-size:15px;color:var(--vk-textDim)}
${H} .wh-note a,${H} .wh-quote a{display:inline-flex;align-items:center;min-height:24px}
${H} .wh-err{color:var(--vk-urgent);background:color-mix(in srgb,var(--vk-urgent) 10%,var(--vk-surface));border:1px solid color-mix(in srgb,var(--vk-urgent) 55%,transparent);border-radius:16px;padding:12px 14px;font-size:15px;font-weight:600}
${H} .wh-row{display:flex;gap:10px;flex-wrap:wrap;margin-top:12px}
${H} .wh-row>.vk-btn{flex:1 1 0}
${H} .wh-steps{display:grid;gap:8px;margin:12px 0 16px}
${H} .wh-steps .vk-row{display:grid;grid-template-columns:1fr 1fr;gap:8px}
${H} .wh-steps .vk-btn{width:100%;min-height:56px;font-variant-numeric:tabular-nums}
${H} .wh-steps>.vk-btn{background:transparent;color:var(--vk-textDim)}
${H} .wh-temp-steps{display:flex;flex-wrap:wrap;gap:16px 24px;margin-bottom:16px}
${H} .wh-temp-steps>div{flex:1 1 140px}
${H} .wh-temp-steps .vk-row{flex-wrap:nowrap}

/* Screens: stacks, night log, week bars, medicine */
${H} .wh-stack{display:flex;flex-direction:column;gap:16px}
${H} .wh-log{margin:0}
${H} .vk-main ul.wh-log>li{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:8px 0 8px 18px;margin:0;border-top:1px solid var(--wh-line)}
${H} .vk-main ul.wh-log>li:first-child{border-top:0}
${H} .vk-main ul.wh-log>li::before{left:0;top:50%;margin-top:-4px;width:8px;height:8px;background:var(--vk-accent)}
${H} .wh-log>li>span{font-size:15px;font-variant-numeric:tabular-nums}
${H} .wh-log>li>.vk-btn{flex:none;min-height:48px;padding:0 16px;font-size:14px;background:transparent}
${H} .wh-empty{display:flex;flex-direction:column;align-items:center;text-align:center;gap:8px;padding:12px 8px 4px;color:var(--vk-textDim)}
${H} .wh-empty::before{${icon(40)};${mask("ghost")};color:var(--vk-border)}
${H} .wh-week{list-style:none;padding:0;margin:0;display:flex;flex-direction:column;gap:12px;font-size:15px}
${H} .vk-main ul.wh-week>li{padding:0}
${H} .vk-main ul.wh-week>li::before{display:none}
${H} .wh-bar{display:block;height:8px;margin-top:6px;background:var(--wh-sunk);border-radius:8px;overflow:hidden}
${H} .wh-bar>span{display:block;height:8px;background:var(--vk-accent);border-radius:8px;min-width:0}
${H} .wh-plan-meta{font-size:15px;color:var(--vk-textDim);margin:0 0 16px}
${H} .wh-wide{width:100%}
${H} .wh-blocked{border:1.5px solid color-mix(in srgb,var(--vk-urgent) 70%,transparent);background:color-mix(in srgb,var(--vk-urgent) 8%,var(--vk-surface))}
${H} .wh-blocked>p:first-child{display:flex;gap:10px;align-items:flex-start;font-weight:600}
${H} .wh-blocked svg{flex:none;margin-top:2px;color:var(--vk-urgent)}
${H} .wh-handoff>li{font-size:16px}

/* Demo */
${H} .wh-demo-link{align-self:center;font-size:14px;font-weight:600;color:var(--vk-textDim);min-height:48px;display:inline-flex;align-items:center;padding:0 12px;text-decoration:underline;text-underline-offset:3px}
${H} .wh-demo-banner{display:flex;gap:10px;align-items:center;justify-content:space-between;font-size:13px;font-weight:600;line-height:1.3;max-width:416px;padding:2px 6px 2px 14px;margin:10px auto 0;border-radius:999px;background:color-mix(in srgb,var(--vk-accent) 10%,var(--vk-surface));border:1px solid color-mix(in srgb,var(--vk-accent) 40%,transparent);color:var(--vk-text)}
${H} .wh-demo-banner a{color:var(--vk-accent);font-weight:750;white-space:nowrap;padding:0 12px;border-radius:999px;text-decoration:none}
${H} .wh-demo-banner a:hover{background:color-mix(in srgb,var(--vk-accent) 12%,transparent)}
${H} .wh-demo-banner ~ * .vk-shell,${H} .wh-demo-banner ~ .vk-shell{height:calc(100dvh - 62px)}
${H}:has(.wh-demo-banner){overflow:hidden}
${H} .wh-ctx{display:none}

/* Tall phones: the ghost card takes the spare room. */
@media (min-height:780px){
  ${H} .wh-hero{gap:14px;padding:24px 20px 8px;background:radial-gradient(190px 160px at 50% 40%,var(--wh-glow),transparent 70%),var(--vk-surface)}
  ${H} .wh-hero-main{gap:20px}
  ${H} .wh-hero svg{width:96px;height:96px}
  ${H} .wh-hero-time{font-size:52px}
  ${H} .wh-hero-empty .wh-hero-time{font-size:36px}
}
/* Narrow phones (360 px): labels stay on one line. */
@media (max-width:380px){
  ${H} .vk-shell>nav{padding:6px 4px}
  ${H} .vk-shell>nav .vk-tab{font-size:11px}
  ${H} .wh-when-label{font-size:12px;max-width:64px;margin-right:2px}
  ${H} .wh-when .vk-btn{font-size:13px}
}
/* Short phones (360x640): the whole log grid must stay on screen, even with the undo toast showing.
   The ghost card turns into one row: ghost, then the time. */
@media (max-height:700px){
  ${H} .vk-main{padding:10px 16px;gap:6px}
  ${H} .wh-status>span{padding:2px 10px;font-size:12px}
  ${H} .wh-hero{gap:6px;padding:10px 14px 2px;border-radius:22px;background:radial-gradient(90px 80px at 50% 40%,var(--wh-glow),transparent 70%),var(--vk-surface)}
  ${H} .wh-hero-main{gap:12px}
  ${H} .wh-hero svg{width:48px;height:48px}
  ${H} .wh-hero-label{font-size:12px}
  ${H} .wh-hero-time,${H} .wh-hero-empty .wh-hero-time{font-size:28px}
  ${H} .wh-hero .wh-demo-link{margin-top:-4px}
  ${H} .wh-home{gap:6px}
  ${H} .wh-when{padding:2px 2px 2px 12px}
  ${H} .wh-morebtn{min-height:48px}
  ${H} .wh-grid .vk-btn{min-height:56px;gap:2px;padding:4px;font-size:13px;border-radius:18px}
  ${H} .wh-grid .vk-btn::before{width:20px;height:20px}
  ${H} .vk-shell>nav{height:64px;padding:4px 8px}
  ${H} .vk-bar{min-height:calc(68px + ${SAFE});padding:6px 16px calc(6px + ${SAFE})}
  ${H} .vk-undo{min-height:48px;margin-bottom:6px;padding:0 0 0 16px}
}

/* Desktop for judges: the phone-width app framed in the middle, context beside it. */
@media (min-width:900px){
  ${H}{background:radial-gradient(900px 600px at 50% -10%,color-mix(in srgb,var(--vk-accent) 7%,transparent),transparent 70%),#0D0A08;background-attachment:fixed}
  ${H} .vk-shell{border-left:1px solid var(--wh-line);border-right:1px solid var(--wh-line);box-shadow:0 0 80px -30px rgba(0,0,0,.9)}
  ${H} .wh-ctx{display:block;position:fixed;top:56px;left:calc(50% + 252px);width:300px;padding:24px;border-radius:24px;background:var(--vk-surface);border:1px solid var(--wh-line);font-size:15px;line-height:1.55;color:var(--vk-textDim)}
  ${H} .wh-ctx::before{${icon(40)};${mask("ghost")};color:var(--vk-text);margin-bottom:12px;filter:drop-shadow(0 0 10px var(--wh-glow))}
  ${H} .wh-ctx h1{font-family:var(--vk-font-display);font-variation-settings:"SOFT" 100;font-size:26px;font-weight:560;color:var(--vk-text);margin:0 0 12px}
  ${H} .wh-ctx h2{font-size:13px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;margin:20px 0 8px;color:var(--vk-text)}
  ${H} .wh-ctx ul{list-style:none;padding:0;margin:0}
  ${H} .wh-ctx li{position:relative;padding-left:18px;margin-bottom:6px}
  ${H} .wh-ctx li::before{content:"";position:absolute;left:2px;top:.62em;width:6px;height:6px;border-radius:50%;background:var(--vk-accent)}
  ${H} .wh-ctx p{margin:20px 0 0;color:var(--vk-text)}
}
@media (min-width:900px) and (max-width:1180px){${H} .wh-ctx{left:auto;right:24px;width:260px}}

@media (prefers-reduced-motion:reduce){
  ${H} .wh-ghost,${H} .vk-sheet,${H} .vk-undo{animation:none!important}
  ${H} .vk-btn{transition:none!important}
}
`;

/** Injects the app CSS and the desktop context panel (hidden on phones). */
export function installAppStyles(doc: Document, ctx: { title: string; does: readonly string[]; doesNot: readonly string[]; care: string; headDoes: string; headDoesNot: string }): void {
  const s = doc.createElement("style");
  s.textContent = appCss;
  doc.head.appendChild(s);
  const aside = doc.createElement("aside");
  aside.className = "wh-ctx";
  aside.setAttribute("aria-label", ctx.title);
  const list = (items: readonly string[]): string => `<ul>${items.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>`;
  aside.innerHTML = `<h1>${esc(ctx.title)}</h1><h2>${esc(ctx.headDoes)}</h2>${list(ctx.does)}<h2>${esc(ctx.headDoesNot)}</h2>${list(ctx.doesNot)}<p><strong>${esc(ctx.care)}</strong></p>`;
  doc.body.appendChild(aside);
}
const esc = (s: string): string => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
