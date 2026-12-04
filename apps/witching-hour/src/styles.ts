// App-level CSS for Witching Hour. Injected before the core shell CSS, so every rule starts with `html body` to win.
// Design: docs/design/ui-v2/WH-REVISION.md (the Dengue Vigil R2 family). Colours come from the theme variables in tokens.ts,
// so day and night follow the theme switch. Red (--vk-urgent) is only for Get help now and urgent alerts.
// Type: Figtree for all UI text, Newsreader italic for NHS and RCH quotes, Fredoka 600 for the big elapsed numbers only.
import { numberFont, quoteFont, textFont } from "../fonts.js";
import { iconUrl } from "./glyphs/icons.js";
import { tokenCss } from "./tokens.js";
import { screensCss } from "./screensCss.js";
import { tonightCss } from "./tonightCss.js";

const H = "html body";
const LATIN = "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD";
const mask = (name: string): string => `-webkit-mask:${iconUrl(name)} center/contain no-repeat;mask:${iconUrl(name)} center/contain no-repeat`;
const icon = (size: number): string => `content:"";display:block;flex:none;width:${size}px;height:${size}px;background:currentColor`;

export const appCss = `
@font-face{font-family:"WH Text";font-weight:300 800;font-display:swap;src:url(${textFont}) format("woff2-variations"),url(${textFont}) format("woff2");unicode-range:${LATIN}}
@font-face{font-family:"WH Quote";font-style:italic;font-weight:200 800;font-display:swap;src:url(${quoteFont}) format("woff2-variations"),url(${quoteFont}) format("woff2");unicode-range:${LATIN}}
@font-face{font-family:"WH Number";font-weight:300 700;font-display:swap;src:url(${numberFont}) format("woff2-variations"),url(${numberFont}) format("woff2");unicode-range:${LATIN}}
${tokenCss}
html{--wh-ease:cubic-bezier(.2,.7,.2,1);scrollbar-color:var(--wh-ink3) transparent;scrollbar-width:thin;-webkit-text-size-adjust:100%;text-size-adjust:100%}
html[data-vk-theme="witching-hour"]{color-scheme:dark}
html[data-vk-theme="witching-hour-day"]{color-scheme:light}
${H}{background:var(--vk-bg);font-family:var(--vk-font-body);font-size:16px;line-height:1.5;font-weight:500;font-variant-numeric:tabular-nums;font-synthesis:none;-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale;-webkit-tap-highlight-color:transparent;text-rendering:optimizeLegibility}
${H} ::selection{background:var(--wh-chip);color:var(--vk-text)}
${H}::-webkit-scrollbar,${H} *::-webkit-scrollbar{width:8px;height:8px}
${H}::-webkit-scrollbar-thumb,${H} *::-webkit-scrollbar-thumb{background:var(--wh-ink3);border-radius:8px;border:2px solid var(--vk-bg)}
${H}::-webkit-scrollbar-track,${H} *::-webkit-scrollbar-track{background:transparent}

/* Shell */
${H}{--vk-frame-max:440px}
${H} .vk-dock-item{font-family:var(--vk-font-body)}
${H} .vk-dock-item:hover{color:var(--vk-text)}
${H} .vk-lsheet{background:var(--vk-surface)}
${H} .vk-lsheet-title{font-family:var(--vk-font-display);font-weight:800;letter-spacing:-.03em}
${H} .vk-mrow-tile[data-tone="feed"],${H} .vk-mrow-tile[data-tone="temp"]{background:var(--wh-feed);color:var(--wh-on-cat)}
${H} .vk-mrow-tile[data-tone="sleep"]{background:var(--wh-sleep);color:var(--wh-on-cat)}
${H} .vk-frame>.vk-main{display:flex;flex-direction:column;gap:16px;padding-top:4px}
${H} .vk-main>*{flex:none}
${H} .vk-frame:has(.wh-tonight)>.vk-main>.wh-hero{flex:1 1 auto}
${H} .vk-main:focus{outline:none}
${H} .vk-main:focus-visible{outline:3px solid var(--vk-focus);outline-offset:-3px;border-radius:12px}
${H} .vk-main h1,${H} .vk-main h2{font-family:var(--vk-font-display);font-weight:800;letter-spacing:-.03em;line-height:1.15;color:var(--vk-text)}
${H} .vk-main h1{font-size:32px;margin:0 0 12px}
${H} .vk-main h2{font-size:26px;margin:0 0 12px}
${H} .vk-main h3{font-size:16px;font-weight:700;letter-spacing:.005em;margin:16px 0 8px;color:var(--vk-text)}
${H} .vk-main p{font-size:15px;line-height:1.55;margin:0 0 12px}
${H} .vk-main strong{font-weight:700;color:var(--vk-text)}
${H} .vk-main ul{list-style:none;padding:0;margin:0 0 12px;font-size:15px;line-height:1.5}
${H} .vk-main ul>li{position:relative;padding-left:22px;margin-bottom:8px}
${H} .vk-main ul>li::before{content:"";position:absolute;left:4px;top:.6em;width:7px;height:7px;border-radius:50%;background:var(--vk-accent);opacity:.85}
${H} .vk-main dl{margin:0 0 12px}
${H} .vk-main dt{font-size:12px;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:var(--vk-textDim);margin-top:16px}
${H} .vk-main dd{margin:4px 0 0;font-size:15px;line-height:1.55}
${H} .vk-main blockquote,${H} .wh-quote{margin:8px 0;padding:14px 16px;border:0;border-radius:20px;background:var(--wh-chip);font-family:"WH Quote",Georgia,serif;font-style:italic;font-size:18px;line-height:1.38;font-weight:400}
${H} .vk-main pre{font-family:var(--vk-font-body)!important;font-size:15px;line-height:1.6;margin:0 0 16px}
${H} .vk-main a{color:var(--vk-text);text-decoration:underline;text-decoration-thickness:1.5px;text-underline-offset:3px;border-radius:6px}
${H} .vk-main a:hover{text-decoration-thickness:2.5px}
${H} a:focus-visible{outline:3px solid var(--vk-focus);outline-offset:3px}
${H} legend{font-size:12px;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:var(--vk-textDim);padding:0;margin-bottom:8px}
${H} .vk-field{margin:0 0 20px}
${H} .vk-dim{color:var(--vk-textDim)}

/* Buttons: one family. Secondary = card pill, primary = ink pill. */
${H} .vk-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:48px;min-width:48px;padding:0 18px;border-radius:24px;border:1px solid var(--wh-line);background:var(--vk-surface);box-shadow:var(--wh-shadow);color:var(--vk-text);font-family:var(--vk-font-body);font-size:15px;font-weight:600;line-height:1.2;cursor:pointer;-webkit-appearance:none;appearance:none;transition:background-color 160ms var(--wh-ease),border-color 160ms var(--wh-ease),transform 120ms var(--wh-ease),color 160ms var(--wh-ease)}
${H} .vk-btn:hover{background:color-mix(in srgb,var(--vk-text) 6%,var(--vk-surface))}
${H} .vk-btn:focus-visible{outline:3px solid var(--vk-focus);outline-offset:3px}
${H} .vk-btn:disabled{cursor:not-allowed;color:var(--vk-textDim);background:transparent;border:1px dashed var(--wh-ink3);box-shadow:none;transform:none}
${H} .vk-btn[aria-pressed="true"]{background:var(--wh-chip);border-color:var(--vk-text);color:var(--vk-text)}
${H} .vk-sheet .vk-btn[aria-pressed="true"]::before{${icon(16)};${mask("check")}}
${H} .vk-btn.vk-primary,${H} button.vk-primary-big{min-height:56px;min-width:56px;border-radius:28px;border:0;background:var(--wh-btn);color:var(--wh-btn-ink);font-weight:600;font-size:16.5px;box-shadow:none}
${H} .vk-btn.vk-primary:hover,${H} button.vk-primary-big:hover{background:color-mix(in srgb,var(--wh-btn) 88%,var(--wh-bg))}
${H} .vk-btn.vk-primary:disabled{background:transparent;color:var(--vk-textDim);border:1px dashed var(--wh-ink3)}
${H} label.vk-primary-big{min-height:56px;border-radius:28px;font-size:16.5px;cursor:pointer}
${H} .vk-file:focus-within{outline:3px solid var(--vk-focus);outline-offset:3px}
/* Destructive confirm (Delete all, second tap): urgent outline, not the ink fill. */
${H} .vk-panel:not(.vk-sheet)>.vk-row>.vk-btn.vk-primary{background:var(--wh-urgent-tint);color:var(--vk-urgent);border:1px solid color-mix(in srgb,var(--vk-urgent) 60%,transparent);box-shadow:none}
${H} .vk-row{gap:10px;flex-wrap:wrap}
${H} .vk-row>.vk-btn{flex:1 1 auto}

/* Cards */
${H} .vk-panel{padding:20px;border-radius:28px;border:0;background:var(--vk-surface);box-shadow:var(--wh-shadow)}
${H} .vk-panel>.vk-btn:last-child,${H} .vk-panel>.vk-row:last-child{margin-top:8px}
${H} .vk-panel>.vk-btn{width:100%}
${H} .vk-main>.vk-btn{width:100%}
${H} .vk-col{gap:12px}

/* First run: the ghost greets, the two lists read as can and cannot. */
${H} .vk-main>section.vk-panel:has(>h3):has(>.vk-primary)::before{${icon(56)};${mask("ghost")};color:var(--vk-text);margin:4px auto 16px}
${H} .vk-main>section.vk-panel:has(>h3):has(>.vk-primary)>h2{text-align:center;font-size:28px}
${H} .vk-panel>h3:first-of-type+ul>li::before{${icon(16)};${mask("check")};position:absolute;left:0;top:.2em;border-radius:0;color:var(--vk-accent);opacity:1}
${H} .vk-panel>h3:nth-of-type(2)+ul>li::before{${icon(16)};${mask("dash")};position:absolute;left:0;top:.2em;border-radius:0;color:var(--vk-textDim);opacity:1}
${H} .vk-panel>h3+ul>li{padding-left:26px}
${H} .vk-panel>p:has(>strong){margin:16px 0 4px;padding:12px 14px;border-radius:18px;background:var(--wh-urgent-tint);color:var(--vk-urgent)}
${H} .vk-panel>p:has(>strong)>strong{color:inherit}

/* Get help panel: red dots, never the candle. */
${H} section[aria-labelledby="vk-help-title"] ul>li::before{background:var(--vk-urgent)}
${H} .vk-help-extra{margin:8px 0}
/* The local-number line comes right after the cited list; source and break quotes follow. */
${H} section[aria-labelledby="vk-help-title"]{display:flex;flex-direction:column}
${H} section[aria-labelledby="vk-help-title"]>p{order:1;font-weight:600;color:var(--vk-text);padding:12px 14px;border-radius:18px;background:var(--wh-urgent-tint)}
${H} section[aria-labelledby="vk-help-title"]>.vk-help-extra{order:2}
${H} section[aria-labelledby="vk-help-title"]>.vk-btn{order:3}
${H} .vk-help-extra>h3{font-size:12px;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:var(--vk-textDim);margin:12px 0 8px}

/* Alerts: card with a shape marker from core. */
${H} .vk-stack{position:relative;flex:none;max-height:45dvh;overflow-y:auto;padding:12px 0 0;gap:8px;background:var(--vk-bg)}
${H} .vk-stack:empty{display:none}
${H} .vk-alert{padding:14px 16px;border-radius:20px;border:1px solid var(--wh-line);background:var(--vk-surface);box-shadow:var(--wh-shadow)}
${H} .vk-alert-urgent{background:var(--wh-urgent-tint);border-color:color-mix(in srgb,var(--vk-urgent) 55%,transparent)}
${H} .vk-alert-due{background:var(--wh-chip);border-color:var(--wh-ink3)}
${H} .vk-alert-info{background:var(--vk-surface);border-color:var(--wh-line)}
${H} .vk-alert-msg{font-size:15px;font-weight:600;margin:6px 0 10px}
${H} .vk-alert-seen{padding:0;background:var(--vk-surface)}
${H} .vk-seen{border:0;background:transparent;padding:0 16px;border-radius:20px}

/* Sheets: card with a grabber. */
${H} .vk-sheet{position:static;padding:28px 20px 20px;border-radius:28px;background:var(--vk-surface);border:0;box-shadow:var(--wh-shadow)}
${H} .vk-sheet::before{content:"";display:block;width:40px;height:5px;border-radius:3px;background:var(--wh-ink3);margin:-16px auto 16px}
${H} .vk-sheet>h2{text-align:center}
${H} .vk-sheet>.vk-row:last-child{flex-wrap:nowrap}
${H} .vk-sheet>.vk-row:last-child>.vk-btn{flex:1 1 0;min-height:56px}
${H} .vk-sheet>.vk-row:last-child>.vk-primary{flex:1.6 1 0}
${H} .vk-sheet output.vk-timer-num{display:block;text-align:center;margin:4px 0 16px}
${H} .vk-timer-num{font-family:var(--vk-font-numeric);font-weight:600;font-size:36px;line-height:1.1;font-variant-numeric:lining-nums tabular-nums;color:var(--vk-text)}
${H} .vk-sheet .vk-row>output.vk-timer-num{flex:1;text-align:center;min-width:64px}
${H} .vk-sheet .vk-row>button[aria-label]{flex:0 0 56px;min-height:56px;border-radius:50%;padding:0;font-size:22px}
${H} .vk-sheet>output.vk-timer-num{font-size:28px}
${H} .vk-panel>h3:first-child{margin-top:0;font-size:20px;font-weight:700}

/* Inputs */
${H} input.wh-input{display:block;width:100%;box-sizing:border-box;min-height:56px;padding:0 16px;margin-top:8px;font-family:var(--vk-font-body);font-size:17px;font-weight:500;color:var(--vk-text);background:var(--vk-surface);border:1.5px solid var(--wh-line);border-radius:20px;caret-color:var(--vk-text);-webkit-appearance:none;appearance:none;transition:border-color 160ms var(--wh-ease)}
${H} input.wh-input:hover{border-color:var(--wh-ink3)}
${H} input.wh-input:focus{outline:3px solid var(--vk-focus);outline-offset:2px;border-color:var(--vk-text)}
${H} input.wh-input::placeholder{color:var(--vk-textDim)}
${H} input.wh-input[type="date"]{line-height:56px}
${H} input.wh-input::-webkit-calendar-picker-indicator{cursor:pointer;opacity:.75}
${H} input.wh-input::-webkit-datetime-edit-fields-wrapper{padding:0}
${H} .wh-field{display:block;margin-bottom:16px;font-size:12px;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:var(--vk-textDim)}
${H} .wh-field>input{text-transform:none;letter-spacing:0}

/* Views that replace the grid */
${H} .wh-status{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;font-size:13px;font-weight:500;color:var(--vk-textDim);margin:0}
${H} .wh-when{display:grid;grid-template-columns:auto repeat(4,1fr);align-items:center;gap:4px;padding:4px 4px 4px 14px;border-radius:28px;background:var(--vk-surface);box-shadow:var(--wh-shadow)}
${H} .wh-when-label{font-size:13px;font-weight:600;line-height:1.2;color:var(--vk-textDim);max-width:76px;margin-right:6px}
${H} .wh-when .vk-btn{min-height:48px;min-width:0;padding:0 4px;font-size:14px;white-space:nowrap;border-radius:24px;border-color:transparent;background:transparent;box-shadow:none;color:var(--vk-textDim)}
${H} .wh-when .vk-btn:hover{color:var(--vk-text);background:var(--wh-chip)}
${H} .wh-when .vk-btn[aria-pressed="true"]{background:var(--vk-text);color:var(--vk-bg);border-color:transparent}
${H} .wh-morebtn{align-self:stretch;justify-content:space-between;min-height:56px;padding:0 16px 0 20px;border-radius:28px;background:var(--vk-surface)}
${H} .wh-morebtn::after{${icon(20)};${mask("chevron")};color:var(--vk-textDim)}
${H} .wh-bottom{margin-top:0;display:flex;flex-direction:column;gap:10px}
${H} .wh-actions{display:grid;grid-template-columns:1fr;gap:8px}
${H} .wh-more{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin-bottom:16px}
${H} .wh-more .vk-btn{width:100%;min-height:56px;padding:0 8px}
${H} .wh-cap{font-size:12px;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:var(--vk-textDim);margin:20px 0 8px}
${H} .vk-panel>.wh-cap:first-of-type{margin-top:4px}
${H} .wh-note{font-size:15px;color:var(--vk-textDim)}
${H} .wh-note a,${H} .wh-quote a{display:inline-flex;align-items:center;min-height:24px}
${H} .wh-err{color:var(--vk-urgent);background:var(--wh-urgent-tint);border-radius:18px;padding:12px 14px;font-size:15px;font-weight:600}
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
${H} .vk-main ul.wh-log>li::before{left:0;top:50%;margin-top:-4px;width:8px;height:8px;background:var(--vk-text)}
${H} .wh-log>li>span{font-size:15px;font-variant-numeric:tabular-nums}
${H} .wh-log>li>.vk-btn{flex:none;min-height:48px;padding:0 16px;font-size:14px;background:transparent;box-shadow:none}
${H} .wh-empty{display:flex;flex-direction:column;align-items:center;text-align:center;gap:8px;padding:12px 8px 4px;color:var(--vk-textDim)}
${H} .wh-empty::before{${icon(40)};${mask("ghost")};color:var(--wh-ink3)}
${H} .wh-week{list-style:none;padding:0;margin:0;display:flex;flex-direction:column;gap:12px;font-size:15px}
${H} .vk-main ul.wh-week>li{padding:0}
${H} .vk-main ul.wh-week>li::before{display:none}
${H} .wh-bar{display:block;height:8px;margin-top:6px;background:var(--wh-track);border-radius:8px;overflow:hidden}
${H} .wh-bar>span{display:block;height:8px;background:var(--vk-text);border-radius:8px;min-width:0}
${H} .wh-plan-meta{font-size:15px;color:var(--vk-textDim);margin:0 0 16px}
${H} .wh-wide{width:100%}
${H} .wh-handoff>li{font-size:16px}

/* Demo */
${H} .wh-demo-link{align-self:center;font-size:14px;font-weight:600;color:var(--vk-textDim);min-height:48px;display:inline-flex;align-items:center;padding:0 12px;text-decoration:underline;text-underline-offset:3px}
${H} .wh-demo-banner{box-sizing:border-box;height:52px;overflow:hidden;display:flex;gap:10px;align-items:center;justify-content:space-between;font-size:12.5px;font-weight:600;line-height:1.25;max-width:416px;padding:2px 6px 2px 14px;margin:10px auto 0;border-radius:999px;background:var(--wh-chip);color:var(--vk-text)}
${H} .wh-demo-banner a{color:var(--vk-text);font-weight:700;white-space:nowrap;padding:0 12px;border-radius:999px;text-decoration:underline;text-underline-offset:3px}
${H} .wh-demo-banner+#app .vk-frame{min-height:calc(100dvh - 62px)}
${H} .wh-ctx{display:none}

/* Narrow phones (360 px): labels stay on one line. */
@media (max-width:380px){
  ${H} .wh-when-label{font-size:12px;max-width:64px;margin-right:2px}
  ${H} .wh-when .vk-btn{font-size:13px}
}

/* Desktop for judges: the phone-width app framed in the middle, context beside it. */
@media (min-width:900px){
  ${H}{background:var(--vk-bg);background-attachment:fixed}
  ${H} .vk-frame{box-shadow:0 0 0 1px var(--wh-line)}
  ${H} .wh-ctx{display:block;position:fixed;top:56px;left:calc(50% + 252px);width:300px;padding:24px;border-radius:28px;background:var(--vk-surface);box-shadow:var(--wh-shadow);font-size:15px;line-height:1.55;color:var(--vk-textDim)}
  ${H} .wh-ctx::before{${icon(40)};${mask("ghost")};color:var(--vk-text);margin-bottom:12px}
  ${H} .wh-ctx h1{font-family:var(--vk-font-display);font-size:26px;font-weight:800;letter-spacing:-.03em;color:var(--vk-text);margin:0 0 12px}
  ${H} .wh-ctx h2{font-size:12px;font-weight:700;letter-spacing:.16em;text-transform:uppercase;margin:20px 0 8px;color:var(--vk-textDim)}
  ${H} .wh-ctx ul{list-style:none;padding:0;margin:0}
  ${H} .wh-ctx li{position:relative;padding-left:18px;margin-bottom:6px}
  ${H} .wh-ctx li::before{content:"";position:absolute;left:2px;top:.62em;width:6px;height:6px;border-radius:50%;background:var(--vk-text)}
  ${H} .wh-ctx p{margin:20px 0 0;color:var(--vk-text)}
}
@media (min-width:900px) and (max-width:1180px){${H} .wh-ctx{left:auto;right:24px;width:260px}}
${tonightCss}
${screensCss}
`;

/** Injects the app CSS only (the home page). */
export function installCss(doc: Document): void {
  const s = doc.createElement("style");
  s.textContent = appCss;
  doc.head.appendChild(s);
  // Fetch the number and quote faces now, so the first screen and the offline copy do not wait for them (and nothing loads after the page does).
  void Promise.all([doc.fonts?.load('600 48px "WH Number"'), doc.fonts?.load('italic 400 18px "WH Quote"')]).catch(() => undefined);
}

/** Injects the app CSS and the desktop context panel (hidden on phones). */
export function installAppStyles(doc: Document, ctx: { title: string; does: readonly string[]; doesNot: readonly string[]; care: string; headDoes: string; headDoesNot: string }): void {
  installCss(doc);
  const aside = doc.createElement("aside");
  aside.className = "wh-ctx";
  aside.setAttribute("aria-label", ctx.title);
  const list = (items: readonly string[]): string => `<ul>${items.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>`;
  aside.innerHTML = `<h1>${esc(ctx.title)}</h1><h2>${esc(ctx.headDoes)}</h2>${list(ctx.does)}<h2>${esc(ctx.headDoesNot)}</h2>${list(ctx.doesNot)}<p><strong>${esc(ctx.care)}</strong></p>`;
  doc.body.appendChild(aside);
}
const esc = (s: string): string => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
