// The other screens (UI v2 phase B): Night, Medicine, Get help now, More, Crying, Temperature, Changing of the guard, Bottle,
// Settings. Values follow the "Every screen" gallery of docs/design/ui-v2/mock/wh-app.html. Colours are the theme variables
// from tokens.ts, so day and night follow the theme switch. Every rule starts with `html body` so it wins over the core CSS.
import { iconUrl } from "./glyphs/icons.js";

const H = "html body";
const mask = (name: string): string => `-webkit-mask:${iconUrl(name)} center/contain no-repeat;mask:${iconUrl(name)} center/contain no-repeat`;
const icon = (size: number): string => `content:"";display:block;flex:none;width:${size}px;height:${size}px;background:currentColor`;
const COMPACT = "(max-width:379.98px),(max-height:700px)";
const CAPS = "font-size:12px;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:var(--wh-muted)";

export const screensCss = `
/* ===== shared parts ===== */
${H} .vk-main h1.wh-pt{margin:6px 4px 0;font-size:32px;font-weight:800;letter-spacing:-.03em;line-height:1.1}
${H} .vk-main h2.wh-ttl{margin:4px 4px 0;font-size:26px;font-weight:700;letter-spacing:-.015em;line-height:1.18;text-wrap:balance}
${H} .wh-cap2{${CAPS};margin:0 4px 4px}
${H} .wh-cap{margin-left:4px;margin-right:4px}
${H} .wh-fine{font-size:12.5px;line-height:1.45;color:var(--wh-muted);margin:0 4px}
${H} .vk-main p.wh-fine{font-size:12.5px;margin:0 4px}
${H} .wh-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
${H} .wh-card{background:var(--wh-surface);border-radius:28px;padding:18px;box-shadow:var(--wh-shadow);margin:0}
${H} .wh-card>.wh-cap2{margin:0 0 4px}
${H} .wh-anyway{align-self:center;min-height:48px;padding:0 16px;border:0;background:transparent;color:var(--wh-muted);font:600 15px var(--vk-font-body);text-decoration:underline;text-underline-offset:4px;cursor:pointer;border-radius:24px}
${H} .wh-anyway:hover{color:var(--wh-text)}
${H} .wh-anyway:focus-visible{outline:3px solid var(--vk-focus);outline-offset:2px}
${H} textarea.wh-input{display:block;width:100%;box-sizing:border-box;min-height:88px;padding:14px 16px;margin-top:8px;font-family:var(--vk-font-body);font-size:17px;font-weight:500;line-height:1.4;color:var(--vk-text);background:var(--vk-surface);border:1.5px solid var(--wh-line);border-radius:20px;caret-color:var(--vk-text);resize:none;-webkit-appearance:none;appearance:none}
${H} textarea.wh-input:focus{outline:3px solid var(--vk-focus);outline-offset:2px;border-color:var(--vk-text)}
${H} .wh-field>textarea{text-transform:none;letter-spacing:0}

/* Grouped rows (Night log, the Settings choices) */
${H} .vk-main ul.wh-grp{list-style:none;margin:0;padding:0;background:var(--wh-surface);border-radius:24px;overflow:hidden;box-shadow:var(--wh-shadow)}
${H} .vk-main ul.wh-grp>li{display:flex;align-items:center;gap:12px;min-height:58px;margin:0;padding:10px 4px 10px 16px;border-top:1px solid var(--wh-line)}
${H} .vk-main ul.wh-grp>li:first-child{border-top:0}
${H} .vk-main ul.wh-grp>li::before{display:none}
${H} .wh-tx{flex:1;min-width:0;display:flex;flex-direction:column}
${H} .wh-tx>b{display:block;font-size:16px;font-weight:500;line-height:1.25;color:var(--wh-text)}
${H} .wh-tx>span{display:block;font-size:13px;line-height:1.3;color:var(--wh-muted);margin-top:1px}
${H} .wh-grp em{font-style:unset;font-weight:700;font-size:15px;color:var(--wh-muted);white-space:nowrap}
${H} .wh-ci-plain{background:var(--wh-chip);color:var(--wh-text)}
${H} .wh-undo{flex:none;min-height:48px;min-width:48px;padding:0 10px;border:0;border-radius:24px;background:transparent;color:var(--wh-muted);font:600 13px var(--vk-font-body);text-decoration:underline;text-underline-offset:3px;cursor:pointer}
${H} .wh-undo:hover{color:var(--wh-text)}
${H} .wh-undo:focus-visible{outline:3px solid var(--vk-focus);outline-offset:-3px}

/* ===== Night ===== */
${H} .wh-night{gap:14px}
${H} .wh-sums{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
${H} .wh-sq{background:var(--wh-surface);border-radius:24px;padding:14px 12px;box-shadow:var(--wh-shadow);min-width:0}
${H} .wh-sq .wh-ci{margin-bottom:10px}
${H} .wh-sq .wh-ci::before{width:16px;height:16px}
${H} .wh-sq b{display:block;font-size:26px;font-weight:700;letter-spacing:-.03em;line-height:1;font-variant-numeric:tabular-nums;color:var(--wh-text);white-space:nowrap}
${H} .wh-sq b i{font-style:unset;font-size:14px;font-weight:500;color:var(--wh-muted);margin:0 3px 0 1px;letter-spacing:0}
${H} .wh-sq span{display:block;font-size:12.5px;color:var(--wh-muted);margin-top:4px}
${H} .wh-night>.wh-cap{margin:6px 4px -6px}

/* ===== Medicine ===== */
${H} .wh-med{gap:12px}
${H} .wh-plan{background:var(--wh-surface);border-radius:28px;padding:18px;box-shadow:var(--wh-shadow)}
${H} .wh-plan-cap{color:var(--wh-feed-text);margin:0 0 8px}
${H} .vk-main h3.wh-nm{margin:0;font-size:24px;font-weight:700;letter-spacing:-.02em;line-height:1.2}
${H} .vk-main .wh-plan p{margin:4px 0 0;font-size:13.5px;line-height:1.45;color:var(--wh-muted)}
${H} .vk-main .wh-plan p.wh-plan-chk{margin-top:8px;font-size:15px;color:var(--wh-text)}
${H} .vk-main .wh-plan p.wh-plan-meta{margin:12px 0 16px;font-size:15px}
${H} .wh-plan>.vk-btn{margin:0}
${H} .wh-blocked{background:var(--wh-surface);border-radius:28px;padding:18px;box-shadow:inset 0 0 0 1.5px var(--wh-warn-line)}
${H} .vk-main .wh-blocked p{margin:0;font-size:15px;line-height:1.45}
${H} .wh-blocked p+p{margin-top:8px}
${H} .wh-warn-hd{display:flex;gap:8px;align-items:center;font-weight:700;font-size:17px;color:var(--wh-warn-ink);margin-bottom:6px}
${H} .wh-split{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px}
${H} .wh-split>div{background:var(--wh-bg);border-radius:18px;padding:12px;min-width:0}
${H} .wh-split b{display:block;font-size:22px;font-weight:700;letter-spacing:-.02em;line-height:1.2;color:var(--wh-text)}
${H} .wh-split span{display:block;font-size:12px;color:var(--wh-muted)}
${H} .wh-blocked-actions{display:flex;flex-direction:column;gap:6px}
${H} .wh-blocked-actions>.vk-btn{margin:0}
${H} .wh-reason{display:flex;flex-direction:column;gap:2px}
${H} .wh-reason .wh-field{margin-bottom:8px}
${H} .wh-planform{margin-top:6px}
${H} .vk-main .wh-planform h2{font-size:20px;margin:0 0 8px}

/* ===== Changing of the guard ===== */
${H} .wh-guard{gap:12px}
${H} .wh-guard .wh-cap2{text-transform:none;letter-spacing:0;font-size:13.5px;font-weight:500;margin:-6px 4px 4px}
${H} .vk-main ul.wh-handoff.wh-card{padding:6px 18px}
${H} .vk-main ul.wh-handoff>li{padding:12px 0;margin:0;border-top:1px solid var(--wh-line);font-size:15px;line-height:1.4}
${H} .vk-main ul.wh-handoff>li:first-child{border-top:0}
${H} .vk-main ul.wh-handoff>li::before{display:none}

/* ===== Crying ===== */
${H} .wh-crying{display:flex;flex-direction:column;gap:12px}
${H} .wh-two{display:grid;grid-template-columns:1fr 1fr;gap:8px}
${H} .wh-two>.vk-btn{min-height:64px;border-radius:32px;font-size:16.5px;width:100%}
${H} .wh-two>.vk-btn:not(.vk-primary){background:var(--wh-surface);box-shadow:inset 0 0 0 1.5px var(--wh-line)}
${H} .vk-main ul.wh-bars{display:flex;align-items:flex-end;gap:8px;height:128px;margin:10px 4px 6px;padding:0}
${H} .vk-main ul.wh-bars>li{flex:1;min-width:0;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:6px;margin:0;padding:0;font-size:11px;line-height:1.1;color:var(--wh-muted);position:relative}
${H} .vk-main ul.wh-bars>li::before{display:none}
${H} .wh-bars i{display:block;width:100%;border-radius:8px;background:var(--wh-muted);opacity:.7}
${H} .wh-coping{margin:10px 4px 0}
${H} .wh-qc{background:var(--wh-surface);border-radius:26px;padding:18px;box-shadow:var(--wh-shadow);margin:0}
${H} .wh-qc>.wh-note:first-child{font-size:13px;margin:0 0 8px}
${H} .wh-qc>.wh-note:last-child{margin:10px 0 0;font-size:11px;font-weight:700;letter-spacing:.14em;text-transform:uppercase}
${H} .wh-qc>.wh-note:last-child a{color:var(--wh-muted)}
${H} .wh-qc blockquote.wh-quote{margin:0;padding:0;background:transparent;border-radius:0;font-size:17px;line-height:1.4}
${H} .wh-qc blockquote.wh-quote::before{content:"\\201C"}
${H} .wh-qc blockquote.wh-quote::after{content:"\\201D"}

/* ===== Sheets: Bottle and Temperature ===== */
${H} .vk-sheet>h2,${H} .wh-sheet-hd>h2{text-align:left}
${H} .vk-main .wh-sheet-hd{display:flex;justify-content:space-between;align-items:center;gap:12px;margin:0 0 4px}
${H} .vk-main .wh-sheet-hd>h2{margin:0}
${H} .wh-segp{display:inline-flex;gap:2px;padding:4px;border-radius:999px;background:var(--wh-chip)}
${H} .wh-segp>button{min-width:48px;min-height:40px;padding:0 14px;border:0;border-radius:999px;background:transparent;color:var(--wh-text);font:600 14px var(--vk-font-body);cursor:pointer}
${H} .wh-segp>button[aria-pressed="true"]{background:var(--wh-dock-on)}
${H} .wh-segp>button:focus-visible{outline:3px solid var(--vk-focus);outline-offset:2px}
${H} .wh-amount{background:var(--wh-bg);border-radius:26px;padding:16px;text-align:center;margin:14px 0 4px}
${H} .wh-bigamt{font-size:46px;font-weight:700;letter-spacing:-.035em;line-height:1;font-variant-numeric:tabular-nums;color:var(--wh-text)}
${H} .wh-bigamt i{font-style:unset;font-size:21px;font-weight:500;color:var(--wh-muted);margin-left:4px;letter-spacing:0}
${H} .wh-amtcap{display:block;font-size:12.5px;color:var(--wh-muted);margin-top:6px}
${H} .vk-sheet .wh-when{display:flex;flex-wrap:wrap;gap:8px;padding:0;margin:4px 0 16px;border-radius:0;background:transparent;box-shadow:none}
${H} .vk-sheet .wh-when-label{flex:0 0 100%;max-width:none;margin:0 0 2px;${CAPS}}
${H} .vk-sheet .wh-when .vk-btn{flex:1 1 0;min-height:48px;min-width:0;padding:0 8px;border:1.5px solid var(--wh-line);background:transparent;color:var(--wh-text);font-size:15px;box-shadow:none}
${H} .vk-sheet .wh-when .vk-btn[aria-pressed="true"]{background:var(--wh-text);color:var(--wh-bg);border-color:var(--wh-text)}
${H} .vk-sheet .wh-when .vk-btn[aria-pressed="true"]::before{display:none}
${H} .vk-sheet #wh-temp-title+p{margin:0 0 4px;font-size:13.5px}
${H} .wh-temp-steps{display:grid;grid-template-columns:1fr 1fr;gap:10px;padding:12px;margin:10px 0 12px;border-radius:26px;background:var(--wh-bg)}
${H} .wh-temp-steps>div{min-width:0}
${H} .wh-temp-steps .wh-cap{margin:0 0 6px;text-align:center;font-size:11px;letter-spacing:.12em}
${H} .wh-stepper{display:flex;align-items:center;justify-content:space-between;gap:4px}
${H} .wh-stepper>.vk-btn{flex:0 0 48px;width:48px;min-width:48px;padding:0;border-radius:50%;font-size:24px}
${H} .wh-stepv{flex:1;display:block;text-align:center;font-size:34px;font-weight:700;letter-spacing:-.03em;line-height:1;font-variant-numeric:tabular-nums;color:var(--wh-text)}
${H} .vk-main p.wh-tempval{text-align:center;font-weight:700;font-size:15px;margin:0 0 14px;color:var(--wh-text)}
${H} .wh-choice{border:0;padding:0;margin:0 0 16px;min-width:0}
${H} .wh-chips{display:flex;flex-wrap:wrap;gap:8px}
${H} .wh-chip{min-height:48px;padding:0 16px;border-radius:24px;border:1.5px solid var(--wh-line);background:transparent;color:var(--wh-text);font:600 15px var(--vk-font-body);cursor:pointer;transition:background-color 160ms var(--wh-ease),color 160ms var(--wh-ease)}
${H} .wh-chip[aria-pressed="true"]{background:var(--wh-text);color:var(--wh-bg);border-color:var(--wh-text)}
${H} .wh-chip:focus-visible{outline:3px solid var(--vk-focus);outline-offset:2px}
${H} .vk-sheet>.vk-btn.vk-primary.wh-wide{margin-top:4px}

/* ===== More (the sheet): three groups of rows, round tiles ===== */
${H} .vk-lsheet{background:var(--wh-bg);border-top:1px solid var(--wh-line)}
${H} .vk-lsheet-title{font-size:32px}
${H} .vk-mrows>li{background:var(--wh-surface);box-shadow:var(--wh-shadow)}
${H} .vk-mrows>li:nth-child(1),${H} .vk-mrows>li:nth-child(4),${H} .vk-mrows>li:nth-child(7){border-radius:24px 24px 0 0}
${H} .vk-mrows>li:nth-child(3),${H} .vk-mrows>li:nth-child(6){border-radius:0 0 24px 24px;margin-bottom:14px}
${H} .vk-mrows>li:nth-child(7){border-radius:24px}
${H} .vk-mrows>li:nth-child(n+2):not(:nth-child(4)):not(:nth-child(7)){border-top:1px solid var(--wh-line)}
${H} .vk-mrow{padding:10px 16px;min-height:58px;border-bottom:0;border-radius:inherit}
${H} .vk-mrow-tile{width:36px;height:36px;border-radius:50%}
${H} .vk-mrow-title{font-size:16px;font-weight:500}
${H} .vk-mrow-sub{font-size:13px}

/* ===== Get help now: red header block, the quotes as cards ===== */
${H} section[aria-labelledby="vk-help-title"].vk-panel{background:transparent;box-shadow:none;padding:0;gap:0}
${H} section[aria-labelledby="vk-help-title"]>h2{display:block;margin:0 0 14px;padding:20px 20px 22px;border-radius:32px;background:var(--wh-urgent-tint);color:var(--wh-urgent-text);font-size:30px;font-weight:800;letter-spacing:-.03em;line-height:1.08;text-wrap:balance}
${H} section[aria-labelledby="vk-help-title"]>h2::before{${icon(34)};${mask("warn")};margin-bottom:14px}
/* Header block with back button, title and lead (prototype gohead): full width, no top row above it. */
${H} .vk-frame:has(.vk-help-head)>.vk-topbar,${H} .vk-frame:has(.wh-hd)>.vk-topbar{display:none}
${H} .vk-frame:has(.vk-help-head)>.vk-main,${H} .vk-frame:has(.wh-hd)>.vk-main{padding-top:0}
${H} .vk-help-head{margin:-12px -16px 14px;padding:12px 20px 26px;border-radius:0 0 32px 32px;background:var(--wh-urgent);color:var(--wh-on-urgent)}
${H} .vk-help-head h2{margin:12px 0 0;padding:0;background:none;border-radius:0;color:inherit;font-size:30px;font-weight:800;letter-spacing:-.03em;line-height:1.08;text-wrap:balance}
${H} .vk-help-head h2::before{${icon(34)};${mask("warn")};margin-bottom:14px}
${H} .vk-main .vk-help-head p.vk-help-lead{margin:10px 0 0;font-size:15px;font-weight:600;line-height:1.4;opacity:.92;color:inherit}
${H} .vk-help-back{width:44px;height:44px;padding:0;border:0;border-radius:50%;background:rgba(255,255,255,.18);color:inherit;display:grid;place-items:center;cursor:pointer;touch-action:manipulation}
${H} .vk-help-back:focus-visible{outline:3px solid var(--vk-focus);outline-offset:2px}
html[data-vk-theme="witching-hour"] body .vk-help-head{background:var(--wh-urgent-tint);color:var(--wh-urgent-text)}
html[data-vk-theme="witching-hour"] body .vk-help-back{background:rgba(255,154,140,.14)}
${H} .vk-help-src{display:block;margin-top:10px;font:700 11px var(--vk-font-body);font-style:initial;letter-spacing:.14em;text-transform:uppercase;color:var(--wh-muted)}
/* Title row of Night and Medicine: the title left, one 44 px control right (prototype .top). */
${H} .wh-hd{display:flex;align-items:center;justify-content:space-between;gap:8px;height:44px;flex:none}
${H} .vk-main .wh-hd>h1.wh-pt{margin:0 4px}
${H} .vk-main section[aria-labelledby="vk-help-title"]>ul{margin:0}
${H} .vk-main section[aria-labelledby="vk-help-title"]>ul>li{margin:0 0 10px;padding:18px;border-radius:26px;background:var(--wh-surface);box-shadow:var(--wh-shadow);font-family:"WH Quote",Georgia,serif;font-style:italic;font-size:18.5px;line-height:1.38;font-weight:400}
${H} .vk-main section[aria-labelledby="vk-help-title"]>ul>li::before{content:"\\201C";position:static;display:inline;width:auto;height:auto;background:none;opacity:1;border-radius:0}
${H} .vk-main section[aria-labelledby="vk-help-title"]>ul>li::after{content:"\\201D"}
${H} .vk-main section[aria-labelledby="vk-help-title"]>ul>li:has(.vk-help-q)::before{content:none}
${H} .vk-help-q::before{content:"\\201C"}
${H} .vk-help-q::after{content:"\\201D"}
${H} .vk-main section[aria-labelledby="vk-help-title"]>ul>li:has(.vk-help-q)::after{content:none}
${H} section[aria-labelledby="vk-help-title"]>p{margin:6px 0 10px;border-radius:22px}
${H} .vk-help-extra:not(:has(.wh-qc)){margin:0 0 10px;padding:14px 16px;border-radius:24px;background:var(--wh-surface);box-shadow:var(--wh-shadow)}
${H} .vk-help-extra:not(:has(.wh-qc))>h3{margin:0 0 6px}
${H} .vk-help-extra:not(:has(.wh-qc)) p{font-size:14px;margin:0 0 6px}
${H} .vk-help-extra:has(.wh-qc){margin:6px 0 0}
${H} .vk-help-extra:has(.wh-qc)>.wh-qc{margin:0 0 10px}
${H} section[aria-labelledby="vk-help-title"]>.vk-btn{margin-top:6px}

/* ===== Settings and the rest of the core panels ===== */
${H} section.wh-card>.wh-cap{margin:0 0 6px}
${H} .vk-main fieldset.vk-field:not(.wh-choice){border:0;padding:0;margin:0 0 16px;min-width:0}
${H} .vk-main fieldset.vk-field:not(.wh-choice) legend{margin:0 4px 8px}
${H} .vk-main fieldset.vk-field:not(.wh-choice)>.vk-row{display:flex;flex-direction:column;align-items:stretch;gap:0;background:var(--wh-surface);border-radius:24px;overflow:hidden;box-shadow:var(--wh-shadow)}
${H} .vk-main fieldset.vk-field:not(.wh-choice)>.vk-row>.vk-btn{flex:none;width:100%;justify-content:flex-start;min-height:58px;padding:0 16px;border:0;border-top:1px solid var(--wh-line);border-radius:0;background:transparent;box-shadow:none;font-size:16px;font-weight:500;text-align:left}
${H} .vk-main fieldset.vk-field:not(.wh-choice)>.vk-row>.vk-btn:first-child{border-top:0}
${H} .vk-main fieldset.vk-field:not(.wh-choice)>.vk-row>.vk-btn[aria-pressed="true"]{font-weight:700;background:transparent}

@media ${COMPACT}{
  ${H} .wh-sq b{font-size:23px}
  ${H} .wh-sq b i{font-size:13px}
  ${H} .wh-sq{padding:12px 10px}
  ${H} .wh-bigamt{font-size:40px}
  ${H} .wh-stepv{font-size:28px}
  ${H} .wh-stepper>.vk-btn{flex-basis:44px;width:44px;min-width:44px;min-height:44px}
}
@media (prefers-reduced-motion:reduce){
  ${H} .wh-chip{transition:none}
}
`;
