// Dengue Vigil look (DV-REVISION.md, Koushik 2026-12-03): a grey page, white cards, black ink, one amber flame. Colors come
// from the theme variables, so day and night follow the theme switch. Red (--vk-urgent) is only for warning signs, urgent
// alerts and the hospital action. Every icon is our own 24x24 line drawing, used as a CSS mask so it takes currentColor.
import { FAMILY, fontCss } from "./fonts.js";
import { tokenCss } from "./tokens.js";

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
  lantern: "M9 6a3 3 0 0 1 6 0M8 6h8l-1 2H9zM7.5 8h9v9h-9zM12 10.5c1 1.2 1.6 2 1.6 2.8a1.6 1.6 0 0 1-3.2 0c0-.8.6-1.6 1.6-2.8zM7 17h10l-1 3H8z",
};
const svg = (d: string): string =>
  `url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'><path d='${d}'/></svg>`,
  )}")`;
const iconVars = Object.entries(ICON)
  .map(([k, d]) => `--dv-i-${k}:${svg(d)};`)
  .join("");

const todayCss = `
/* Today (DV-REVISION 4). Page padding comes from the frame gutter. */
.dv.dv-today-wrap,.dv-today{display:flex;flex-direction:column;gap:0;min-width:0}
.vk-frame:has(>.vk-main .dv-today)>.vk-main{gap:0}
.dv-strip{list-style:none;margin:0 0 12px;padding:0;display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px}
.dv-cell{margin:0!important;height:58px;box-sizing:border-box;border-radius:16px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;color:var(--dv-muted)}
.dv-wd{font-size:11.5px;font-weight:500;line-height:1.3;color:var(--dv-muted)}
.dv-dn{font-size:17px;font-weight:400;line-height:1.25}
.dv-cell-past .dv-dn,.dv-cell-today .dv-dn{font-weight:600;color:var(--dv-text)}
.dv-dot{width:4px;height:4px;border-radius:50%;background:var(--dv-text)}
.dv-cell-today{background:var(--dv-surface);box-shadow:inset 0 0 0 1.5px var(--dv-ink3)}
@media (max-width:379.98px){.dv-cell{height:50px}}
.dv-hero{box-sizing:border-box;display:flex;flex-direction:column;align-items:center;margin:0;padding:20px 18px 18px;border-radius:32px;background:var(--dv-hero);box-shadow:var(--dv-shadow);text-align:center}
.dv-ringwrap{position:relative;flex:none;width:184px;height:184px;margin-bottom:12px}
.dv-ring{display:block;width:100%;height:100%}
.dv-ring-bati{position:absolute;left:50%;top:50%;transform:translate(-50%,-46%)}
.dv-ring-bati,.dv-bati{overflow:visible}
.dv-hero-1{margin:0;display:flex;align-items:center;justify-content:center;gap:8px;font-size:16px;font-weight:600;line-height:1.35;color:var(--dv-text)}
.dv-hero-2{margin:3px 0 0;font-size:13.5px;font-weight:400;line-height:1.35;color:var(--dv-muted)}
button.dv-hero-1,button.dv-hero-2{box-sizing:border-box;min-height:24px;padding:0;border:0;background:none;font-family:inherit;text-align:center;cursor:pointer;touch-action:manipulation}
button.dv-hero-1{margin:-1px 0 0}
button.dv-hero-2{margin:0 0 -2px}
button.dv-hero-1:focus-visible,button.dv-hero-2:focus-visible{outline:2px solid var(--dv-text);outline-offset:3px;border-radius:6px}
.dv-due-mark{flex:none}
.dv-hero .dv-interval{width:100%;margin-top:12px}
.dv-hero .vk-pill{min-height:48px;border-radius:24px;border-color:var(--dv-line);background:var(--dv-chip);color:var(--dv-text)}
.dv-hero-act{width:100%;margin-top:auto;padding-top:16px}
.dv-primary{box-sizing:border-box;display:flex;align-items:center;justify-content:center;gap:10px;width:100%;height:54px;padding:0 16px;border:0;border-radius:27px;background:var(--dv-btn);color:var(--dv-btn-ink);font:inherit;font-size:16.5px;font-weight:600;line-height:1.2;cursor:pointer;touch-action:manipulation;transition:transform .12s}
.dv-primary:active{transform:scale(.97)}
@media (max-width:379.98px){
 .dv-hero{min-height:336px;padding:16px 16px 14px;border-radius:28px}
 .dv-ringwrap{width:164px;height:164px}
 .dv-hero-1{font-size:15px}
 .dv-hero-2{font-size:12.5px}
 .dv-primary{font-size:15.5px}
}
.dv-draft-chip{align-self:center;box-sizing:border-box;display:flex;align-items:center;height:28px;margin:-8px 0 0;padding:0 14px;border-radius:14px;background:var(--dv-chip);color:var(--dv-text);font-size:12px;font-weight:600;position:relative}
.dv-doubt{display:flex;align-items:center;justify-content:center;gap:8px;margin:16px 8px 22px;font-size:14.5px;font-weight:600;line-height:1.35;text-align:center;color:var(--dv-text)}
.dv-hospital-mark{flex:none;width:22px;height:22px;border-radius:7px;background:var(--dv-urgent);color:var(--dv-on-urgent);display:grid;place-items:center}
.dv .dv-sec{margin:0 4px 10px;padding:0;font-size:18px;font-weight:700;letter-spacing:-.01em;line-height:1.3;color:var(--dv-text);text-wrap:balance}
:lang(bn) .dv .dv-sec,.dv .dv-sec:lang(bn){letter-spacing:0}
.dv-wcard{margin:0 0 22px}
.dv-wbox{padding:18px 18px 16px;border-radius:28px;background:var(--dv-surface);box-shadow:var(--dv-shadow)}
.dv-grey{margin:0;font-size:13.5px;line-height:1.4;color:var(--dv-muted)}
.dv-big{margin:4px 0;font-size:46px;font-weight:700;letter-spacing:-.035em;line-height:1.05;font-variant-numeric:tabular-nums;color:var(--dv-text)}
.dv-unit{margin:0 0 0 3px;font-size:21px;font-weight:500;letter-spacing:0;color:var(--dv-muted)}
@media (max-width:379.98px){.dv-big{font-size:40px}}
.dv-tl{position:relative;height:44px;margin:16px 6px 4px}
.dv-tl-track,.dv-tl-fill{position:absolute;left:0;top:10px;height:4px;border-radius:2px}
.dv-tl-track{right:0;background:var(--dv-track)}
.dv-tl-fill{background:var(--dv-text)}
.dv-tl-tick{position:absolute;top:5px;width:2px;height:14px;margin-left:-1px;background:var(--dv-ink3)}
.dv-tl-label{position:absolute;top:24px;transform:translateX(-50%);font-size:12px;line-height:1.3;white-space:nowrap;color:var(--dv-muted)}
.dv-tl-now{position:absolute;top:4px;width:16px;height:16px;margin-left:-8px;border-radius:50%;background:var(--dv-text);box-shadow:0 0 0 4px var(--dv-surface)}
.dv-window{margin:8px 0 0;font-size:12.5px;line-height:1.45;color:var(--dv-muted)}
.dv-marker{display:flex;align-items:center;gap:8px;margin:8px 0 0;font-size:12.5px;font-weight:600;line-height:1.45;color:var(--dv-text)}
.dv-diamond{flex:none;width:10px;height:10px;transform:rotate(45deg);border:2px solid var(--dv-text);border-radius:2px}
.dv-lognow{margin:0}
.dv-tiles{display:flex;gap:10px;overflow-x:auto;margin:0 calc(-1 * var(--vk-gutter));padding:0 var(--vk-gutter) 10px;scroll-snap-type:x proximity;scroll-padding:0 var(--vk-gutter)}
.dv-logtile{flex:none;box-sizing:border-box;width:122px;min-height:156px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:7px;padding:12px 10px;border:0;border-radius:26px;background:var(--dv-surface);box-shadow:var(--dv-shadow);color:var(--dv-text);font:inherit;text-align:center;cursor:pointer;scroll-snap-align:start;touch-action:manipulation;transition:transform .12s}
.dv-logtile:active{transform:scale(.97)}
.dv-logtile-ico{width:54px;height:54px;margin:0;border-radius:50%;background:var(--dv-btn);color:var(--dv-btn-ink);display:grid;place-items:center}
.dv-logtile-name{font-size:14px;font-weight:600;line-height:1.2}
.dv-logtile-val{margin-top:-5px;font-size:12.5px;font-weight:400;line-height:1.3;color:var(--dv-muted)}
@media (prefers-reduced-motion:no-preference){
 .dv-ring-arc{animation:dv-arc .9s cubic-bezier(.2,.8,.2,1) both}
 @keyframes dv-arc{from{stroke-dashoffset:var(--dv-circ)}}
 .dv-spark{transform-box:fill-box;transform-origin:center;animation:dv-spark-in .3s .85s both,dv-spark-pulse 2.4s 1.2s ease-in-out infinite}
 @keyframes dv-spark-in{from{transform:scale(.2);opacity:0}}
 @keyframes dv-spark-pulse{50%{transform:scale(1.45);opacity:.65}}
 .dv-flame,.dv-glow{transform-box:fill-box;transform-origin:50% 100%}
 .dv-flame{animation:dv-flicker 2.6s ease-in-out infinite}
 @keyframes dv-flicker{0%,100%{transform:scale(1)}30%{transform:scale(.95,1.06) skewX(-2.5deg)}62%{transform:scale(1.03,.97) skewX(1.8deg)}}
 .dv-glow{transform-origin:center;animation:dv-breathe 2.6s ease-in-out infinite}
 .dv-tick{animation:dv-draw .22s .05s both}
 @keyframes dv-draw{from{stroke-dasharray:24;stroke-dashoffset:24}to{stroke-dasharray:24;stroke-dashoffset:0}}
 .dv-lrow{animation:dv-row-in .32s cubic-bezier(.2,.8,.2,1)}
 @keyframes dv-row-in{from{opacity:0;transform:translateY(-8px)}}
 .dv-saved>*{animation:dv-fu .42s cubic-bezier(.2,.8,.2,1) both}
 .dv-saved>*:nth-child(2){animation-delay:.08s}.dv-saved>*:nth-child(3){animation-delay:.16s}.dv-saved>*:nth-child(4){animation-delay:.24s}.dv-saved>*:nth-child(5){animation-delay:.32s}.dv-saved>*:nth-child(6){animation-delay:.4s}
 @keyframes dv-fu{from{opacity:0;transform:translateY(10px)}}
 .dv-ans{transition:background-color .16s,color .16s,border-color .16s,transform .12s}
 .dv-prog i{transition:background-color .2s}
 .dv-toast{animation:dv-toast-in .22s cubic-bezier(.2,.8,.2,1) both}
 @keyframes dv-toast-in{from{opacity:0;transform:translateY(12px)}}
 @keyframes dv-breathe{50%{opacity:.28;transform:scale(1.1)}}
 .dv-flame-doze{animation:dv-doze 4.2s ease-in-out infinite}
 @keyframes dv-doze{50%{transform:scale(.92,1.04)}}
}
`;

const flowCss = `
/* Start the watch sheet (DV-S3b) */
.dv-start{display:flex;flex-direction:column;gap:12px}
.dv-start-caps{margin:6px 4px 0}
.dv-start .dv-quote{text-align:start}
/* Interval chips in sheets: white with a line border, two rows (the prototype's .chipsel). */
.dv-start .dv-interval{gap:8px;justify-content:flex-start}
.dv-start .vk-pill{flex:0 0 auto;min-width:96px;min-height:44px;padding:0 16px;border-radius:22px;border:1.5px solid var(--dv-line);background:var(--dv-surface);color:var(--dv-text);font-size:15px;font-weight:600}
.dv-start .vk-pill[aria-pressed="true"]{background:var(--dv-text);border-color:var(--dv-text);color:var(--dv-surface)}
.dv-cap{margin:0 4px;font-size:13.5px;line-height:1.4;color:var(--dv-muted)}
.dv-start .dv-primary{margin-top:6px}
.dv-start .dv-interval{margin:4px 0 0}

/* Check (DV-S7, DV-S7b): one card per item, three answers, never red */
.dv-check{display:flex;flex-direction:column}
h1.dv-ttl,h1.dv-ttl:lang(bn){margin:4px 8px 6px;font-size:26px;font-weight:700;letter-spacing:-.015em;line-height:1.18;text-align:center}
.dv-tsub{margin:0 10px;font-size:14px;line-height:1.4;text-align:center;color:var(--dv-muted)}
.dv-prog{display:flex;gap:4px;margin:16px 4px 18px}
.dv-prog i{flex:1;height:5px;border-radius:3px;background:var(--dv-track)}
.dv-prog i.on{background:var(--dv-text)}
.dv-signs{list-style:none;margin:14px 0 0;padding:0;display:flex;flex-direction:column;gap:10px}
.dv-signs>li{margin:0}
.dv-sg{padding:16px;border-radius:26px;background:var(--dv-surface);box-shadow:var(--dv-shadow);outline:2px dashed transparent;outline-offset:-3px;transition:outline-color .2s}
.dv-sg.dv-miss{outline-color:var(--dv-text)}
.dv-sg-no{display:block;font-size:11.5px;font-weight:700;letter-spacing:.14em;color:var(--dv-muted)}
.dv-sg-name{margin:4px 0 2px;font-size:19px;font-weight:600;letter-spacing:-.01em;line-height:1.25;color:var(--dv-text)}
.dv-sg-sub{margin:0 0 12px;font-size:14.5px;line-height:1.4;color:var(--dv-muted)}
.dv-ans-row{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.dv-ans{box-sizing:border-box;height:50px;min-width:0;display:flex;align-items:center;justify-content:center;gap:6px;padding:0 4px;border:1.5px solid var(--dv-line);border-radius:25px;background:var(--dv-surface);color:var(--dv-text);font:inherit;font-size:15.5px;font-weight:600;line-height:1.2;cursor:pointer;touch-action:manipulation}
.dv-ans:active{transform:scale(.96)}
.dv-ans[aria-pressed="true"]{background:var(--dv-text);border-color:var(--dv-text);color:var(--dv-surface)}
.dv-src{display:block;color:var(--vk-textDim);font-size:.82rem;font-weight:600}
.dv-src a{color:var(--vk-accent)}
.dv-close{display:flex;flex-direction:column;gap:10px;margin:14px 0;padding:18px;border-radius:26px;background:var(--dv-surface);text-align:start}
.dv-close-t{margin:0;font-size:17px;font-weight:700;line-height:1.3}
.dv-close-src{display:flex;flex-wrap:wrap;align-items:center;margin:0;color:var(--dv-muted);font-size:11px;font-weight:700;letter-spacing:.14em;line-height:1.4;text-transform:uppercase}
.dv-close-src a{display:inline-flex;align-items:center;min-height:48px;margin:-14px 0;color:inherit;text-decoration:none}
.dv-close-src a:hover{text-decoration:underline}
.dv-save{margin-top:4px}
.dv-dim{opacity:.35}
.dv-toast{position:fixed;z-index:45;left:16px;right:16px;bottom:calc(var(--vk-dock-bottom) + var(--vk-dock-h) + var(--vk-dock-gap) + 56px + 16px + env(safe-area-inset-bottom,0px));box-sizing:border-box;max-width:calc(var(--vk-frame-max,480px) - 32px);min-height:50px;margin:0 auto;display:flex;align-items:center;justify-content:center;padding:6px 20px;border-radius:25px;background:var(--dv-btn);color:var(--dv-btn-ink);font-size:14.5px;font-weight:500;text-align:center}

/* Check saved (DV-S7c): no top row, so Bati sits near the top; the page colour is behind Bati, so its cut lines take it */
.vk-frame:has(>.vk-main .dv-saved)>.vk-topbar .vk-topbar-left{display:none}
.vk-frame:has(>.vk-main .dv-saved)>.vk-topbar{min-height:calc(12px + env(safe-area-inset-top,0px))}
.dv-saved{display:flex;flex-direction:column;align-items:center;padding:34px 6px 0;text-align:center;--dv-cut:var(--dv-bg)}
h1.dv-mix,h1.dv-mix:lang(bn){margin:18px 0 8px;font-size:27px;font-weight:400;letter-spacing:-.02em;line-height:1.2}
.dv-mix span{display:block;font-weight:400}
.dv-mix b{font-weight:700}
.dv-saved .dv-tsub{font-size:15.5px}
.dv-chips{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:14px 0 18px}
.dv-chip{display:inline-flex;align-items:center;gap:6px;min-height:34px;padding:0 14px;border-radius:17px;background:var(--dv-chip);color:var(--dv-text);font-size:13.5px;font-weight:600}
.dv-saved .dv-close{width:100%;box-sizing:border-box;margin:0 0 18px}
.dv-saved>.dv-primary{width:100%}

/* Go to hospital now (DV-S9). Day: the red block. Night: the soft red tint with red-family type. */
.dv-hospital{display:flex;flex-direction:column;gap:14px}
.vk-frame:has(>.vk-main .dv-hospital)>.vk-topbar{display:none}
.vk-frame:has(>.vk-main .dv-hospital)>.vk-main{padding-top:0}
.vk-frame:has(>.vk-main .dv-hospital)>.vk-stack,.vk-frame:has(>.vk-main .dv-hospital)>section[aria-label]{order:5}
.dv-hospital-head{margin:0 calc(-1 * var(--vk-gutter));padding:calc(12px + env(safe-area-inset-top,0px)) 20px 46px;border-radius:0 0 34px 34px;background:var(--dv-urgent);color:var(--dv-on-urgent)}
.dv-hospital-head .dv-toprow{margin-bottom:10px}
.dv-hospital-head .dv-pill{background:rgba(0,0,0,.2);color:inherit;box-shadow:none}
html[data-vk-theme="dengue-vigil"] .dv-hospital-head .dv-pill{background:rgba(255,255,255,.12)}
.dv-hospital-head .dv-draftmark,.dv-hospital-head .dv-demotag{width:max-content;margin-top:10px}
html[data-vk-theme="dengue-vigil"] .dv-hospital-head{background:var(--dv-urgent-tint);color:var(--dv-urgent-text)}
.dv-hospital-back{box-sizing:border-box;display:grid;place-items:center;justify-self:start;width:44px;height:44px;padding:0;border:0;border-radius:50%;background:color-mix(in oklab,currentColor 18%,transparent);color:inherit;font:inherit;cursor:pointer;touch-action:manipulation}
.dv-hospital-head{position:relative}
/* Compact header (UI v2 Run F): the icon sits between the back button and the language pill, so the call rows end above the hospital pill at 390x844. */
.dv-hospital-icon{position:absolute;top:calc(12px + env(safe-area-inset-top,0px));left:50%;transform:translateX(-50%);display:grid;place-items:center;width:44px;height:44px;margin:0;border-radius:16px;background:color-mix(in oklab,currentColor 18%,transparent)}
.dv-hospital-head h2,.dv-hospital-head h2:lang(bn){margin:0;font-size:33px;font-weight:800;letter-spacing:-.03em;line-height:1.1;color:inherit}
.dv-hospital-other{margin:6px 0 10px;font-size:18px;font-weight:700;line-height:1.4}
.dv-hospital-bring{margin:0;font-size:15px;font-weight:600;line-height:1.4}
.dv-hospital-reasons{display:flex;flex-direction:column;gap:6px;margin:-30px 6px 0;padding:16px 18px;border:2px solid var(--dv-urgent);border-radius:26px;background:var(--dv-surface);position:relative}
.dv-hospital-caps{margin:0;font-size:12px;font-weight:700;letter-spacing:.16em;color:var(--dv-urgent-text)}
.dv-hospital-none{margin:0;font-size:15px;font-weight:600;line-height:1.35}
.dv-hospital-list{list-style:none;margin:0;padding:0}
.dv-hospital-list li{display:flex;justify-content:space-between;gap:10px;margin:0;padding:8px 0;border-top:1px solid var(--dv-line);font-size:15px;font-weight:600}
.dv-hospital-list li:first-child{border-top:0}
.dv-hospital-list time{flex:none;white-space:nowrap;font-weight:500;color:var(--dv-muted)}
.dv-hospital-fallback{margin:0;padding:16px;border-radius:24px;background:var(--dv-surface);box-shadow:var(--dv-shadow);font-size:15px;font-weight:600;line-height:1.35}
.dv-hospital-rows{list-style:none;margin:0;padding:0;overflow:hidden;border-radius:24px;background:var(--dv-surface);box-shadow:var(--dv-shadow)}
.dv-hospital-rows>li{margin:0;border-top:1px solid var(--dv-line)}
.dv-hospital-rows>li:first-child{border-top:0}
.dv-hospital-rows .dv-src{padding:0 16px 0 70px;margin:-14px 0 0}
.dv-hospital-rows .dv-src a{margin:-12px 0}
.dv-hospital a.dv-hospital-row,.dv-hospital button.dv-hospital-row{box-sizing:border-box;display:flex;align-items:center;gap:14px;width:100%;min-height:64px;margin:0;padding:12px 16px;border:0;border-radius:0;background:transparent;color:var(--dv-text);font:inherit;text-align:start;text-decoration:none;cursor:pointer;touch-action:manipulation}
.dv-hospital-ic{flex:none;display:grid;place-items:center;width:40px;height:40px;border-radius:50%;background:var(--dv-btn);color:var(--dv-btn-ink)}
.dv-hospital-tx{flex:1;min-width:0}
.dv-hospital-tx b{display:block;font-size:16px;font-weight:600;line-height:1.3}
.dv-hospital-tx span{display:block;margin-top:1px;font-size:13px;line-height:1.35;color:var(--dv-muted)}
.dv-hospital-chev{flex:none;color:var(--dv-muted)}
`;
const logCss = `
/* Log (DV-S8), Temperature sheet (DV-S8b), Settings (DV-S11), Clinic card (DV-S10): the approved prototype's shapes. */
h1.dv-pt,h1.dv-pt:lang(bn){margin:6px 4px 4px;font-size:32px;font-weight:800;letter-spacing:-.03em;line-height:1.1}
.dv-toprow h1.dv-pt,.dv-toprow h1.dv-pt:lang(bn){margin:0 4px}
.dv .dv-caps,.dv-caps{margin:22px 16px 10px;font-size:12px;font-weight:700;letter-spacing:.16em;line-height:1.4;color:var(--dv-muted);text-transform:uppercase}
:lang(bn) .dv-caps,.dv-caps:lang(bn){letter-spacing:.02em;font-size:13px;text-transform:none}
.dv-actions{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:6px 0}
.dv-sq{box-sizing:border-box;min-height:164px;min-width:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;padding:14px 10px;border-radius:26px;background:var(--dv-surface);box-shadow:var(--dv-shadow);color:var(--dv-text);text-align:center}
.dv-sq-main{box-sizing:border-box;width:100%;display:flex;flex-direction:column;align-items:center;gap:6px;padding:0;border:0;background:none;color:inherit;font:inherit;text-align:center;cursor:pointer;touch-action:manipulation;transition:transform .12s}
.dv-sq-main:active{transform:scale(.97)}
.dv-sq-ic{width:54px;height:54px;border-radius:50%;background:var(--dv-btn);color:var(--dv-btn-ink);display:grid;place-items:center;flex:none}
.dv-sq b{font-size:14px;font-weight:600;line-height:1.2}
.dv-sq-main>span:not(.dv-sq-ic){font-size:12.5px;line-height:1.3;color:var(--dv-muted)}
.dv-pill-o{position:relative;box-sizing:border-box;height:34px;margin-top:4px;padding:0 12px;border:1.5px solid var(--dv-line);border-radius:17px;background:transparent;color:var(--dv-text);font:inherit;font-size:13px;font-weight:600;cursor:pointer;touch-action:manipulation}
.dv-pill-o::after{content:"";position:absolute;left:-4px;right:-4px;top:50%;height:48px;transform:translateY(-50%)}
.dv-cap{margin:0 4px;font-size:13.5px;line-height:1.4;color:var(--dv-muted)}
.dv-grp{list-style:none;margin:0 0 14px;padding:0;overflow:hidden;border-radius:24px;background:var(--dv-surface);box-shadow:var(--dv-shadow)}
.dv-grp>li,.dv-grp>li+li{margin:0}
.dv-row{display:flex;align-items:center;gap:14px;min-height:58px;padding:14px 16px;border-top:1px solid var(--dv-line)}
.dv-grp>li:first-child{border-top:0}
.dv-row-ic{flex:none;width:40px;height:40px;border-radius:50%;background:var(--dv-btn);color:var(--dv-btn-ink);display:grid;place-items:center}
.dv-row-tx{flex:1;min-width:0}
.dv-row-tx b{display:block;font-size:16px;font-weight:500;line-height:1.3}
.dv-row-tx span{display:block;margin-top:1px;font-size:13px;line-height:1.35;color:var(--dv-muted)}
.dv-row-time{flex:none;font-size:15px;font-weight:700;color:var(--dv-muted);white-space:nowrap}
.dv-ghost{box-sizing:border-box;display:flex;align-items:center;justify-content:center;gap:10px;width:100%;min-height:56px;padding:0 16px;border:1.5px solid var(--dv-line);border-radius:28px;background:transparent;color:var(--dv-text);font:inherit;font-size:16px;font-weight:600;cursor:pointer;touch-action:manipulation;transition:transform .12s}
.dv-ghost:active{transform:scale(.97)}
/* The temperature sheet: two wheels inside a white card. Item 50 px, pads 85 px, so a value rests under the band. */
.dv-temp{display:flex;flex-direction:column;gap:12px}
.dv-temp .vk-seg{align-self:center}
.dv-wheel{position:relative;display:flex;justify-content:center;align-items:center;gap:2px;height:220px;margin:2px 0;overflow:hidden;border-radius:26px;background:var(--dv-surface)}
.dv-band{position:absolute;left:14px;right:14px;top:50%;height:50px;margin-top:-25px;border-radius:16px;background:var(--dv-chip)}
.dv-col{position:relative;z-index:1;width:74px;height:220px;overflow-y:auto;scroll-snap-type:y mandatory;scrollbar-width:none;-webkit-mask-image:linear-gradient(transparent,#000 32%,#000 68%,transparent);mask-image:linear-gradient(transparent,#000 32%,#000 68%,transparent)}
.dv-col::-webkit-scrollbar{display:none}
.dv-col>div{height:50px;display:grid;place-items:center;scroll-snap-align:center;font-size:23px;font-weight:600;color:var(--dv-muted);cursor:pointer;transition:color .15s,font-size .15s}
.dv-col>.dv-pad{height:85px;scroll-snap-align:none;cursor:default}
.dv-col>div.on{font-size:30px;font-weight:700;color:var(--dv-text)}
.dv-dotc{position:relative;z-index:1;font-size:30px;font-weight:700}
.dv-unit2{position:relative;z-index:1;margin-left:6px;font-size:18px;font-weight:600;color:var(--dv-text)}
.dv-temp .vk-seg-item{color:var(--dv-text)}
@media (max-height:700px){.dv-wheel{height:180px}.dv-col{height:180px}.dv-col>.dv-pad{height:65px}}
/* Settings: the title, then the Screen group (Auto, Day, Night, tick on the right), then Language and Check every as chevron rows, then the rest. */
.vk-main>.dv-set-title{order:-5}
/* Run F: title at x 20 like More and Check; Digits and Motion legends match the Screen caps (x 32). */
.vk-main>h1.dv-pt.dv-set-title,.vk-main>h1.dv-pt.dv-set-title:lang(bn){margin:6px 4px 4px}
.vk-main>.vk-field>legend{margin:6px 16px 10px;padding:0;font-size:12px;font-weight:700;letter-spacing:.16em;line-height:1.4;color:var(--dv-muted);text-transform:uppercase}
:lang(bn) .vk-main>.vk-field>legend{letter-spacing:.02em;font-size:13px;text-transform:none}
.vk-main>.vk-field:has(.vk-choice-text){order:-4;margin:0}
.vk-main>.dv-set-rows{order:-3}
.vk-main>.vk-field:has(.vk-choice-text)>legend{margin:6px 16px 10px;padding:0;font-size:12px;font-weight:700;letter-spacing:.16em;line-height:1.4;color:var(--dv-muted);text-transform:uppercase}
:lang(bn) .vk-main>.vk-field:has(.vk-choice-text)>legend{letter-spacing:.02em;font-size:13px;text-transform:none}
.vk-main>.vk-field:has(.vk-choice-text)>.vk-row{display:flex;flex-direction:column;align-items:stretch;gap:0;padding:0;overflow:hidden;border-radius:24px;background:var(--dv-surface);box-shadow:var(--dv-shadow)}
.vk-main>.vk-field:has(.vk-choice-text)>.vk-row>.vk-btn{display:flex;align-items:center;justify-content:space-between;gap:14px;min-height:58px;padding:14px 16px;border:0;border-top:1px solid var(--dv-line);border-radius:0;background:transparent;box-shadow:none;font-family:inherit;font-size:16px;font-weight:500;text-align:start}
.vk-main>.vk-field:has(.vk-choice-text)>.vk-row>.vk-btn:nth-child(3){order:-1;border-top:0}
.vk-main>.vk-field:has(.vk-choice-text)>.vk-row>.vk-btn[aria-pressed="true"]{font-weight:500;background:transparent;box-shadow:none}
.vk-choice-tick{color:var(--dv-text)}
.dv-set-rows{margin:0}
.dv-setrow{box-sizing:border-box;display:flex;align-items:center;gap:14px;width:100%;min-height:58px;padding:14px 16px;border:0;background:transparent;color:var(--dv-text);font:inherit;text-align:start;cursor:pointer;touch-action:manipulation}
.dv-grp>li+li>.dv-setrow{border-top:1px solid var(--dv-line)}
.dv-setrow em{font-style:inherit;font-weight:700;font-size:15px}
.dv-set-chev{flex:none;color:var(--dv-ink3)}
/* Clinic card: a document. English label with the Bangla label under it, the recorded value on the right. */
.dv-card{gap:0}
.dv-card .dv-bncap{margin:0 4px 14px;font-size:15px;font-family:var(--vk-font-body)}
.dv-card .dv-draft-pending{align-self:flex-start;margin:0 4px 14px}
.dv-paper{padding:18px 18px 16px;border-radius:28px;background:var(--dv-surface);box-shadow:var(--dv-shadow);margin-bottom:18px}
.dv-kv{display:flex;justify-content:space-between;gap:12px;padding:12px 0;border-top:1px solid var(--dv-line)}
.dv-kv:first-child{border-top:0}
.dv-kk{flex:1 1 45%;min-width:0;font-size:13.5px;line-height:1.35;color:var(--dv-muted)}
.dv-kk small{display:block;font-size:12.5px;line-height:1.45}
.dv-vv{flex:1 1 50%;min-width:0;font-size:15px;font-weight:700;line-height:1.35;text-align:end;overflow-wrap:anywhere}
.dv-vv small{display:block;font-size:12.5px;font-weight:500;color:var(--dv-muted)}
.dv-vv-line{margin:0 0 6px}
.dv-card .dv-cap{margin-bottom:10px}
.dv-card-actions{display:flex;flex-direction:column;gap:10px;margin-top:8px}
@media print{
 .vk-dockbar,.vk-topbar,.vk-toast,.vk-lsheet,.vk-scrim,.dv-noprint{display:none!important}
 html,body,.vk-frame{background:Canvas!important;color:CanvasText!important}
 .dv-paper{box-shadow:none;border:1px solid CanvasText;break-inside:avoid}
 .dv-kk,.dv-vv small{color:CanvasText}
}
@media (prefers-reduced-motion:reduce){.dv-col>div{transition:none}}
`;
export const appCss = `
${fontCss}
${tokenCss}
:root{${iconVars}
--dv-tint:var(--dv-chip);
--dv-tint-2:var(--dv-track);
--dv-on-accent:var(--dv-btn-ink);
--dv-line-2:var(--dv-ink3);
--dv-raise:var(--dv-surface);
--dv-red-tint:var(--dv-urgent-tint);
--dv-r-lg:var(--dv-radius-card);--dv-r:var(--dv-radius-answer);--dv-r-sm:var(--dv-radius-icon-tile);
--dv-ease:cubic-bezier(.2,.7,.2,1);
color-scheme:light dark;-webkit-text-size-adjust:100%;text-size-adjust:100%}
html,body{font-family:var(--vk-font-body);font-size:16px;font-weight:500;font-variant-numeric:tabular-nums;font-synthesis:none;line-height:1.5;-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale;text-rendering:optimizeLegibility;font-feature-settings:"kern" 1}
:lang(bn){line-height:1.6;letter-spacing:0;text-transform:none;font-synthesis:none}
body{background:var(--vk-bg);-webkit-tap-highlight-color:transparent}
::selection{background:var(--dv-tint-2);color:var(--vk-text)}
*{scrollbar-width:thin;scrollbar-color:var(--dv-line-2) transparent}
::-webkit-scrollbar{width:8px;height:8px}::-webkit-scrollbar-track{background:transparent}
::-webkit-scrollbar-thumb{background:var(--dv-line-2);border-radius:8px;border:2px solid var(--vk-bg)}
h1,h2,h3{font-family:var(--vk-font-display);color:var(--vk-text);margin:0;text-wrap:balance}
/* Type scale (DESIGN-SPEC 3.2). Latin sizes first, Bangla overrides after. */
h1{font-size:30px;line-height:1.1;font-weight:800}
h2{font-size:20px;line-height:1.2;font-weight:800}
h3{font-size:12px;line-height:1.4;font-weight:700;color:var(--vk-textDim);text-transform:uppercase;letter-spacing:.07em}
h1:lang(bn){font-size:28px;line-height:1.3}
h2:lang(bn){line-height:1.35}
:lang(bn) h3,h3:lang(bn){text-transform:none;letter-spacing:0;font-size:13px;font-weight:600}
:lang(bn) h1,:lang(bn) h2,:lang(bn) .vk-btn{line-height:1.45}
:lang(bn) h1{font-size:28px;line-height:1.3}
:lang(bn) h2{line-height:1.35}
small,.dv-src,.vk-help-extra small{font-size:13.5px;line-height:1.4}
:lang(bn) small,:lang(bn) .dv-src{font-size:13.5px;line-height:1.45}
cite,.dv-quote cite{font-size:12.5px;line-height:1.35;color:var(--vk-text)}
:lang(bn) cite,:lang(bn) .dv-quote cite{line-height:1.45}
.dv-digits{white-space:nowrap}
:lang(en) h1{letter-spacing:-.015em}
p{margin:0;text-wrap:pretty}
a{color:var(--vk-accent);text-decoration-thickness:1px;text-underline-offset:3px;border-radius:6px}
/* Bangla links: no underline (conjuncts break); color and the icon mark them. */
a:lang(bn),:lang(bn) a{text-decoration:none}
a:hover{text-decoration-thickness:2px}
:focus-visible{outline:3px solid var(--vk-focus);outline-offset:3px}
ul,ol{padding-inline-start:1.2em;margin:0}
li+li{margin-top:6px}
strong{font-weight:700}
pre{font-family:var(--vk-font-body)!important;margin:0;line-height:1.65}

/* Layout (UI v2 Run A): the core frame is the one scroll region (the page). The top bar is the core SK-8 bar; the dock,
   urgent pill, sheets and toast are core layers. Geometry is in the core CSS; only colours and type are set here. */
:root{--vk-frame-max:480px}
/* Top row (DV-REVISION 4): the other language, the patient and illness day, the people button. */
.vk-topbar{min-height:calc(56px + env(safe-area-inset-top,0px));padding-top:calc(12px + env(safe-area-inset-top,0px));margin-bottom:-8px}
.vk-topbar-left{flex:1 1 100%}
.vk-topbar-left:has(~ .vk-topbar-right){flex:1 1 0}
.dv-toprow{display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:8px;width:100%;min-height:44px}
.dv-pill,.dv-circle,.vk-backcircle{box-sizing:border-box;height:44px;border:0;background:var(--dv-surface);box-shadow:var(--dv-shadow);color:var(--dv-text);font:inherit;cursor:pointer;touch-action:manipulation;transition:transform .12s}
.dv-pill{justify-self:start;padding:0 14px;border-radius:22px;font-size:14px;font-weight:600;white-space:nowrap}
.dv-circle,.vk-backcircle{justify-self:end;width:44px;border-radius:50%;display:grid;place-items:center}
.dv-top-inner .dv-circle,.dv-top-inner .dv-hospital-back{justify-self:start}
.dv-top-inner .dv-pill{justify-self:end;grid-column:3}
.dv-pill:active,.dv-circle:active,.vk-backcircle:active{transform:scale(.97)}
.dv-circle:disabled{opacity:.5}
.dv-who{display:flex;flex-direction:column;align-items:center;min-width:0;text-align:center}
.dv-who-name{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:19px;font-weight:700;line-height:1.2;color:var(--dv-text)}
.dv-who-day{font-size:12.5px;font-weight:500;line-height:1.3;color:var(--dv-muted)}
@media (max-width:379.98px){.dv-who-name{font-size:17px}}
/* Bangla draft mark: every Bangla screen, except Today, which shows its own chip under the hero. */
.dv-draftmark{box-sizing:border-box;display:flex;align-items:center;justify-content:center;min-height:28px;margin:0;padding:0 14px;border-radius:14px;background:var(--dv-chip);color:var(--dv-text);font-size:12px;font-weight:600;line-height:1.3}
.vk-frame:has(>.vk-main .dv-today) .dv-draftmark{display:none}
.dv-demotag{box-sizing:border-box;display:flex;align-items:center;justify-content:center;min-height:28px;margin:0;padding:0 14px;border-radius:14px;background:var(--dv-text);color:var(--dv-btn-ink);font-size:12px;font-weight:700;line-height:1.3;letter-spacing:.04em}
/* Frame: the hospital pill sits above a full-width tab bar (ui.dockPlacement "above"). Page bottom padding clears it. */
html:root{--vk-pad-bottom:calc(176px + env(safe-area-inset-bottom,0px))}
.vk-dock{-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px)}
.vk-lsheet{padding-bottom:calc(160px + env(safe-area-inset-bottom,0px));border-radius:32px 32px 0 0;background:var(--vk-bg);box-shadow:none}
.vk-lsheet:focus,.vk-lsheet:focus-visible{outline:none}
.vk-grabber{margin-bottom:16px;background:var(--dv-ink3)}
.vk-lsheet-title,.vk-lsheet-title:lang(bn){margin:4px 4px 4px;font-size:26px;font-weight:700;letter-spacing:-.015em;line-height:1.18}
#dv-temp .vk-lsheet-title{text-align:center}
.vk-lsheet-eyebrow{margin:0 4px 6px;font-size:12px;font-weight:700;letter-spacing:.16em;line-height:1.4;color:var(--dv-muted);text-transform:uppercase}
:lang(bn) .vk-lsheet-eyebrow{letter-spacing:.02em;font-size:13px;text-transform:none}
.vk-dockbar-above .vk-dock-item{border-radius:27px}
.vk-dockbar-above>.vk-urgent{box-shadow:0 8px 22px rgba(211,47,47,.32)}
.vk-dockbar-above>.vk-urgent.is-current{box-shadow:0 0 0 3px var(--vk-bg),0 0 0 5px var(--dv-urgent)}
html[data-vk-theme="dengue-vigil"] .vk-dockbar-above>.vk-urgent{box-shadow:0 6px 18px rgba(0,0,0,.6)}
html[data-vk-theme="dengue-vigil"] .vk-dockbar-above>.vk-urgent.is-current{box-shadow:0 0 0 3px var(--vk-bg),0 0 0 5px var(--dv-urgent)}
.vk-frame>.vk-subjects,.vk-frame>.vk-stack{padding-inline:0}
.vk-frame>.vk-stack{position:static;padding-block:0}
.vk-frame>section[aria-label]{display:flex;flex-direction:column;gap:6px}
.vk-frame>.vk-main{gap:16px;padding-top:0}
.vk-dock-item:hover{color:var(--vk-text)}
.vk-mgroup{background:var(--dv-surface);box-shadow:var(--dv-shadow)}
.vk-mgroup .vk-mrow-tile{display:none}
.vk-mgroup .vk-mrow{gap:14px;min-height:58px;padding:14px 16px;border-bottom:0;border-top:1px solid var(--dv-line)}
.vk-mgroup>li:first-child .vk-mrow{border-top:0}
.vk-mgroup .vk-mrow-title{font-size:16px;font-weight:500}
.vk-mgroup .vk-mrow-chev{color:var(--dv-ink3)}
.vk-urgent-filled{background:var(--dv-urgent)}
.vk-urgent-filled:hover{background:color-mix(in oklab,var(--dv-urgent) 88%,#000)}
/* Toast countdown arc: the button ink, light on the dark day toast and dark on the light night toast. */
html{--vk-toast-arc:var(--dv-btn-ink)}
@media (min-width:600px){
 html,body{background:color-mix(in oklab,var(--vk-bg) 93%,var(--vk-text))}
}
/* Desktop context panel (DV-POL3), left of the phone-width app: a bone or ink paper card with the lantern mark. */
.dv-ctx{display:none}
@media (min-width:1100px){
 .dv-ctx{display:flex;flex-direction:column;gap:10px;position:fixed;top:40px;right:calc(50% + 264px);width:min(320px,calc(50% - 300px));max-height:calc(100dvh - 80px);overflow-y:auto;box-sizing:border-box;padding:24px;border-radius:var(--dv-r-lg);background:var(--vk-surface);border:1px solid var(--dv-line);border-top:4px solid var(--vk-accent);box-shadow:var(--dv-shadow);color:var(--vk-textDim);font-size:.92rem;line-height:1.55}
 .dv-ctx::before{content:"";flex:none;width:36px;height:36px;background:var(--vk-accent);-webkit-mask:var(--dv-i-lantern) center/contain no-repeat;mask:var(--dv-i-lantern) center/contain no-repeat}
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
.vk-btn{display:inline-flex;align-items:center;justify-content:center;gap:10px;min-height:52px;padding:10px 18px;border-radius:var(--dv-r);border:1px solid var(--dv-line-2);background:var(--dv-raise);color:var(--vk-text);font:inherit;font-family:var(--vk-font-display);font-weight:700;line-height:1.25;text-align:center;cursor:pointer;-webkit-appearance:none;appearance:none;touch-action:manipulation;transition:background-color .18s var(--dv-ease),border-color .18s var(--dv-ease),transform .12s var(--dv-ease),box-shadow .18s var(--dv-ease)}
.vk-btn:hover{background:var(--dv-tint);border-color:color-mix(in oklab,var(--vk-accent) 45%,var(--vk-surface))}
.vk-btn:active{transform:scale(.98)}
.vk-btn:focus-visible{outline:3px solid var(--vk-focus);outline-offset:3px}
.vk-btn:disabled,.vk-btn:disabled:hover{opacity:.5;cursor:not-allowed;transform:none;background:var(--dv-raise);border-color:var(--dv-line-2)}
.vk-btn[aria-pressed="true"]{background:var(--dv-tint-2);border-color:var(--vk-accent);color:var(--vk-text);box-shadow:inset 0 0 0 1px var(--vk-accent)}
.vk-btn.vk-primary,.vk-btn.dv-cta{min-height:56px;background:var(--vk-accent);border-color:var(--vk-accent);color:var(--dv-on-accent);font-weight:700}
.vk-btn.vk-primary:hover,.vk-btn.dv-cta:hover{background:color-mix(in oklab,var(--vk-accent) 88%,var(--vk-text));border-color:transparent}
.vk-btn.vk-primary:disabled{background:var(--dv-line-2);border-color:transparent;color:var(--vk-text)}
.vk-primary-big,.dv .dv-tile.vk-primary{min-height:64px;width:100%;background:var(--dv-tint);border:1px solid color-mix(in oklab,var(--vk-accent) 40%,var(--vk-surface));color:var(--vk-text);font-weight:650;font-size:1.05rem}
.vk-primary-big:hover,.dv .dv-tile.vk-primary:hover{background:var(--dv-tint-2);border-color:var(--vk-accent)}
.vk-row{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
.vk-dim{color:var(--vk-textDim)}

/* Icons drawn by CSS mask in currentColor. */
.dv-ico::before,.vk-tab::before,.vk-bar .vk-primary::before,.dv-actions>.vk-btn::before,.dv-stat>h2::before,.dv-tile.dv-i-child::before,.dv-tile.dv-i-adult::before,.vk-bar .vk-btn:not(.vk-primary)::before,.vk-undo .vk-primary::before{content:"";flex:none;width:22px;height:22px;background:currentColor;-webkit-mask:var(--dv-icon) center/contain no-repeat;mask:var(--dv-icon) center/contain no-repeat}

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
.vk-field>legend{padding:0;margin-bottom:10px;font-weight:650;color:var(--vk-text)}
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

/* Tabs, bottom bar and undo row: replaced by the core dock, urgent pill and toast (UI v2 Run A). */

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
.dv-quote a,.vk-panel>p>a,.dv-src a{display:inline-flex;align-items:center;min-height:48px;min-width:48px}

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
.dv-note{padding:10px 14px;border-radius:var(--dv-r);background:var(--dv-line);font-size:.9rem;color:var(--vk-text)}
.dv-meta{color:var(--vk-textDim);font-weight:500}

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

/* Setup */
.dv-setup .dv-tile{justify-content:flex-start;padding-inline:18px;gap:14px}
.dv-tile.dv-i-child{--dv-icon:var(--dv-i-child)}.dv-tile.dv-i-adult{--dv-icon:var(--dv-i-adult)}
.dv-tile.dv-i-child::before,.dv-tile.dv-i-adult::before{width:28px;height:28px;color:var(--vk-accent)}
.dv-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.dv-grid .dv-tile{justify-content:center;font-variant-numeric:tabular-nums}
.dv-grid .dv-tile:first-child{grid-column:1 / -1}

${todayCss}
${flowCss}
${logCss}
.dv-interval{min-width:0;font-variant-numeric:tabular-nums}
.dv-interval-set{display:flex;flex-direction:column;gap:10px}
.dv-interval-label{margin:0;font-weight:650}

/* Quotes */
.dv-quote{padding:0;border-radius:0;background:none;border-inline-start:0}
.dv-quote-card{padding:18px;border-radius:26px;background:var(--dv-surface)}
.dv-quote p{font-weight:500}
.dv-quote p:not(.dv-draft)::before{content:"\u201C"}
.dv-quote p:not(.dv-draft)::after{content:"\u201D"}
.dv-close .dv-quote p[lang="en"]:not(.dv-draft),.dv-hospital-reasons .dv-quote p[lang="en"]:not(.dv-draft){font-size:16px;line-height:1.3}
.dv-hospital-reasons .dv-quote cite{margin-top:4px;font-size:10.5px;letter-spacing:.06em;line-height:1.3}
.dv-check>.dv-quote{margin:0 8px}
.dv-check>.dv-quote p[lang="en"]:not(.dv-draft){font-size:18.5px;line-height:1.38}
.dv-quote p[lang="en"]:not(.dv-draft){font-family:"${FAMILY.quote}",Georgia,serif;font-style:italic;font-size:17px;line-height:1.4}
.dv-quote cite,.dv-quote cite:lang(bn){display:block;margin-top:8px;color:var(--dv-muted);font-size:11px;font-style:inherit;font-weight:700;letter-spacing:.14em;line-height:1.4;text-transform:uppercase}
:lang(bn) .dv-quote cite{letter-spacing:.02em;text-transform:none}
.dv-quote cite a{margin:-14px 0;color:inherit;text-decoration:none}
.dv-quote cite a:hover{text-decoration:underline}
.dv-draft{margin-top:10px!important;padding-top:10px;border-top:1px dashed var(--dv-line-2);color:var(--vk-text)}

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
.dv-form p[role="alert"]{color:var(--vk-urgent-text);font-weight:650}

@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}.vk-btn:active{transform:none}}
html[data-motion="reduced"] *,html[data-motion="reduced"] *::before,html[data-motion="reduced"] *::after{animation:none!important;transition:none!important}
html[data-motion="reduced"] .vk-btn:active{transform:none}
`;

export function injectAppCss(): void {
  const el = document.createElement("style");
  el.textContent = appCss;
  document.head.appendChild(el);
}



