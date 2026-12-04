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
${H} .wh-anyway{align-self:center;min-height:48px;padding:0 16px;border:0;background:transparent;color:var(--wh-muted);font:600 15px var(--vk-font-body);text-decoration:none;cursor:pointer;border-radius:24px}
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
${H} .wh-undo{flex:none;min-height:48px;min-width:48px;padding:0 10px;border:0;border-radius:24px;background:transparent;color:var(--wh-muted);font:600 13px var(--vk-font-body);text-decoration:none;cursor:pointer}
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

/* ===== UI2-WH2: prototype fixes (both themes) ===== */
/* No underlined controls: Undo, toast Undo, Leave demo and Log it anyway are buttons or plain text; sources are captions. */
${H} .wh-undo{min-height:36px;min-width:48px;padding:0 12px;border-radius:18px;background:var(--wh-chip);color:var(--wh-text);text-decoration:none;font-size:13px;font-weight:600}
${H} .wh-anyway{text-decoration:none}
/* The toast sits over the top of the page: only its Undo takes taps, so it never blocks the row under it. */
${H} .vk-toast{pointer-events:none}${H} .vk-toast button{pointer-events:auto}
${H} a.wh-pw{box-shadow:inset 0 0 0 1.5px var(--wh-line);text-decoration:none}
${H} .vk-toast-btn>span{text-decoration:none!important;display:inline-flex;align-items:center;height:36px;padding:0 14px;border-radius:18px;background:var(--wh-surface)!important;color:var(--wh-text)!important;font-weight:600}
${H} a.wh-src,${H} .wh-qc>.wh-note:last-child a,${H} .wh-note a{color:var(--wh-muted);text-decoration:none;font:700 11px var(--vk-font-body);letter-spacing:.14em;text-transform:uppercase}
${H} .wh-sq>span:not(.wh-ci){display:block;font-size:12.5px;color:var(--wh-muted);margin-top:4px}
${H} .wh-sq>.wh-ci{display:grid;place-items:center;margin:0 0 10px;color:var(--wh-on-cat)}
${H} .vk-mrows .vk-mrow-tile,${H} .wh-ci{place-items:center}
/* Night stat tiles: icon at the prototype's 14 px top / 12 px left inset, number then label. */
${H} .wh-sq{display:flex;flex-direction:column;align-items:flex-start}
/* Ghost button (prototype .btn.ghost) */
${H} .vk-btn.wh-ghostbtn{display:flex;align-items:center;justify-content:center;gap:10px;min-height:54px;border-radius:27px;border:0;background:var(--wh-surface);color:var(--wh-text);box-shadow:inset 0 0 0 1.5px var(--wh-line);font-size:16.5px;font-weight:600;text-decoration:none}
${H} .vk-btn.wh-copy::before{${icon(20)};${mask("copy")}}
${H} .vk-btn.wh-call::before{${icon(20)};${mask("phone")}}
/* Changing of the guard: one card of label / value rows */
${H} .wh-kvs{padding:6px 18px}
${H} .wh-kv{display:flex;justify-content:space-between;gap:12px;padding:12px 0;border-top:1px solid var(--wh-line)}
${H} .wh-kv:first-child{border-top:0}
${H} .wh-kk{font-size:14px;color:var(--wh-muted)}
${H} .wh-vv{font-size:15px;font-weight:700;text-align:right;color:var(--wh-text)}
${H} .wh-guard>.vk-btn{margin:0;min-height:54px;border-radius:27px}
/* Get help now (app screen) */
${H} .wh-help-page{background:transparent;box-shadow:none;padding:0;gap:0;display:flex;flex-direction:column}
${H} .wh-help-page>.vk-help-head{order:0}${H} .wh-help-page>ul{order:1}${H} .wh-help-page>.wh-notfull{order:2}${H} .wh-help-page>.wh-call{order:3}${H} .wh-help-page>.wh-srcrow{order:4}
${H} .vk-main p.wh-notfull{margin:16px 6px 14px;padding:0;background:none;font-weight:600;font-size:15.5px;color:var(--wh-text)}
${H} a.wh-srcrow{display:flex;align-items:center;gap:14px;min-height:58px;margin-top:14px;padding:14px 16px;border-radius:24px;background:var(--wh-surface);box-shadow:var(--wh-shadow);color:var(--wh-text);text-decoration:none}
${H} .wh-srcrow-ico{${icon(20)};${mask("link")};color:var(--wh-ink3)}
/* Crying bars: purple, from logged minutes */
${H} .wh-bars i{background:var(--wh-sleep);opacity:.85}
/* Feed running: Switch in ink with the half-circle side icon */
${H} .wh-switch{color:var(--wh-text)}
${H} .wh-switch.wh-sw-l::before{${mask("sideLeft")}}
${H} .wh-switch.wh-sw-r::before{${mask("sideRight")}}
/* Bottle: one card, round minus and plus, the big amount */
${H} .wh-amount{display:flex;align-items:center;justify-content:space-between;background:var(--wh-bg);box-shadow:var(--wh-shadow);border-radius:28px;padding:16px;margin:14px 0 6px}
${H} .wh-amtv{text-align:center}
${H} .wh-stepbtn{width:64px;height:64px;border-radius:50%;border:0;background:var(--wh-chip);color:var(--wh-text);font:500 30px var(--vk-font-body);display:grid;place-items:center;cursor:pointer;flex:none}
${H} .wh-stepbtn:focus-visible{outline:3px solid var(--vk-focus);outline-offset:2px}
${H} .wh-segp{background:var(--wh-surface)}
${H} .wh-segp>button[aria-pressed="true"]{background:var(--wh-dock-on)}
/* Temperature wheel */
${H} .wh-wheel{position:relative;display:flex;justify-content:center;align-items:center;gap:2px;height:200px;margin:14px 0 12px;overflow:hidden;border-radius:26px;background:var(--wh-bg);box-shadow:var(--wh-shadow)}
${H} .wh-band{position:absolute;left:14px;right:14px;top:50%;height:50px;margin-top:-25px;border-radius:16px;background:var(--wh-chip)}
${H} .wh-col{position:relative;z-index:1;width:74px;height:200px;overflow-y:auto;scroll-snap-type:y mandatory;scrollbar-width:none;-webkit-mask-image:linear-gradient(transparent,#000 32%,#000 68%,transparent);mask-image:linear-gradient(transparent,#000 32%,#000 68%,transparent)}
${H} .wh-col::-webkit-scrollbar{display:none}
${H} .wh-col:focus-visible{outline:3px solid var(--vk-focus);outline-offset:-3px;border-radius:16px}
${H} .wh-col>div{height:50px;display:grid;place-items:center;scroll-snap-align:center;font-size:23px;font-weight:600;color:var(--wh-muted);cursor:pointer}
${H} .wh-col>.wh-pad{height:75px;scroll-snap-align:none;cursor:default}
${H} .wh-col>div.on{font-size:30px;font-weight:700;color:var(--wh-text)}
${H} .wh-dotc{position:relative;z-index:1;font-size:30px;font-weight:700;color:var(--wh-text)}
${H} .wh-unit{position:relative;z-index:1;margin-left:6px;font-size:18px;font-weight:600;color:var(--wh-muted)}
/* More page title in the top bar */
${H} .vk-main h1.wh-more-title,${H} h1.wh-more-title{margin:0 4px;font-size:32px;font-weight:800;letter-spacing:-.03em;line-height:1.1}
${H} .vk-morepage .vk-mgroup{background:var(--wh-surface);border-radius:24px;overflow:hidden;box-shadow:var(--wh-shadow);margin:0 0 14px}
${H} .vk-morepage .vk-mgroup>li{background:transparent;box-shadow:none;border-radius:0!important;margin:0!important}
${H} .vk-morepage .vk-mgroup>li+li{border-top:1px solid var(--wh-line)}
/* Settings: title, Baby, Screen (core), Language, then the rest */
${H} .vk-main>.wh-set-title{order:-6;margin:6px 4px 4px}
${H} .vk-main>.wh-set-cap{order:-5;margin:8px 4px 2px}
${H} .vk-main>.wh-set-baby{order:-5}
${H} .vk-main>.vk-field:has(.vk-choice-text){order:-4;margin:0}
${H} .vk-main>.wh-set-lang{order:-3}
${H} .vk-main>.vk-field>legend{margin:6px 16px 10px;padding:0;${CAPS}}
${H} .vk-main>.vk-field:has(.vk-choice-text)>.vk-row{display:flex;flex-direction:column;align-items:stretch;gap:0;padding:0;overflow:hidden;border-radius:24px;background:var(--wh-surface);box-shadow:var(--wh-shadow)}
${H} .vk-main>.vk-field:has(.vk-choice-text)>.vk-row>.vk-btn{display:flex;align-items:center;justify-content:space-between;gap:14px;min-height:58px;padding:14px 16px;border:0;border-top:1px solid var(--wh-line);border-radius:0;background:transparent;box-shadow:none;font-size:16px;font-weight:500;text-align:start;color:var(--wh-text)}
${H} .vk-main>fieldset.vk-field:has(.vk-choice-text)>.vk-row>.vk-btn:first-child{border-top:1px solid var(--wh-line)}
${H} .vk-main>fieldset.vk-field:has(.vk-choice-text)>.vk-row>.vk-btn:nth-child(3){order:-1;border-top:0}
${H} .vk-main>.vk-field:has(.vk-choice-text)>.vk-row>.vk-btn[aria-pressed="true"]{font-weight:500;background:transparent}
${H} .vk-choice-text{display:flex;flex-direction:column}
${H} .vk-choice-hint{font-size:13px;color:var(--wh-muted)}
${H} .vk-choice-tick{color:var(--wh-text)}
${H} .wh-grp2{background:var(--wh-surface);border-radius:24px;overflow:hidden;box-shadow:var(--wh-shadow)}
${H} .wh-setrow{box-sizing:border-box;display:flex;align-items:center;gap:14px;width:100%;min-height:58px;padding:12px 16px;border:0;background:transparent;color:var(--wh-text);font:inherit;text-align:start;cursor:pointer}
${H} .wh-setrow+.wh-setrow,${H} .wh-setedit+.wh-setrow{border-top:1px solid var(--wh-line)}
${H} .wh-setrow em{font-style:unset;font-weight:700;font-size:15px;color:var(--wh-muted);white-space:nowrap}
${H} .wh-setrow:focus-visible{outline:3px solid var(--vk-focus);outline-offset:-3px}
${H} .wh-chev{${icon(20)};${mask("chevron")};color:var(--wh-ink3)}
${H} .wh-setedit{padding:0 16px 14px;display:flex;flex-direction:column;gap:8px}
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
/* First run has no dock: Get help now takes the dock's place and the fade goes, so neither covers Start. */
${H} .vk-dockbar-above:not(:has(.vk-dock))>.vk-urgent{bottom:calc(var(--vk-dock-bottom) + env(safe-area-inset-bottom, 0px))}
${H} .vk-dockbar-above:not(:has(.vk-dock))>.vk-fade{display:none}
`;
