import { CONTROL_FADE_MS, FRAME_NARROW, FRAME_NARROW_BELOW_PX, FRAME_WIDE, PRIMARY_H_PX, SEGMENT_ITEM_PX, SEGMENT_PAD_PX, SHEET_OPEN_MS, TOUCH_PRIMARY_PX, TOUCH_SECONDARY_PX, URGENT_ABOVE_H_PX, URGENT_ABOVE_R_PX } from "../src/constants.js";

const LINE = "var(--vk-line,var(--vk-border))";
const MUTED = "var(--vk-muted,var(--vk-textDim))";
const S2 = "var(--vk-s2,color-mix(in srgb,var(--vk-text) 10%,var(--vk-surface)))";

/**
 * SK-6 controls and SK-7 alert cards. Colours are theme variables; app tokens (--vk-on-accent, --vk-due-tint,
 * --vk-due-mark, --vk-note-tint, ...) fall back to the core colours. The only motion is the disabled-to-enabled fade,
 * and only without a reduced-motion request.
 */
const controlCss = `
.vk-c-primary,.vk-c-secondary{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;min-height:${PRIMARY_H_PX}px;padding:0 22px;border-radius:999px;font:inherit;font-size:16px;font-weight:700;line-height:1.2;text-align:center;cursor:pointer;-webkit-tap-highlight-color:transparent}
.vk-c-primary:lang(bn),.vk-c-secondary:lang(bn){line-height:1.45}
.vk-c-primary{border:0;background:var(--vk-accent);color:var(--vk-on-accent,var(--vk-bg))}
.vk-c-primary[aria-disabled="true"]{background:${S2};color:${MUTED};cursor:default}
.vk-c-secondary{border:0;background:transparent;color:var(--vk-text);box-shadow:inset 0 0 0 1.5px var(--vk-line-strong,var(--vk-border))}
.vk-c-secondary.is-surface{background:var(--vk-surface)}
.vk-c-primary svg,.vk-c-secondary svg,.vk-chip svg,.vk-pill svg{flex:none}
.vk-chip{position:relative;display:inline-flex;align-items:center;gap:6px;min-height:40px;padding:0 16px;border-radius:999px;border:1px solid ${LINE};background:var(--vk-surface);color:var(--vk-text);font:inherit;font-size:14px;font-weight:600;cursor:pointer}
.vk-chip::after,.vk-seg-item::after{content:"";position:absolute;left:0;right:0;top:50%;height:${TOUCH_SECONDARY_PX}px;transform:translateY(-50%)}
.vk-chip.is-glass{background:color-mix(in srgb,var(--vk-surface) 84%,transparent);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}
.vk-chip[aria-pressed="true"]{border-color:var(--vk-text)}
.vk-seg{display:inline-flex;gap:0;padding:${SEGMENT_PAD_PX}px;border-radius:999px;background:${S2}}
.vk-seg-item{position:relative;min-height:${SEGMENT_ITEM_PX}px;min-width:${TOUCH_SECONDARY_PX}px;padding:0 14px;border:0;border-radius:999px;background:transparent;color:${MUTED};font:inherit;font-size:15px;font-weight:700;cursor:pointer}
.vk-seg-item[aria-pressed="true"]{background:var(--vk-surface);color:var(--vk-text);box-shadow:0 1px 3px rgba(0,0,0,.14)}
.vk-pills{display:flex;flex-wrap:wrap;gap:6px}
.vk-pill{flex:1 1 0;display:inline-flex;align-items:center;justify-content:center;gap:4px;min-width:max(${TOUCH_SECONDARY_PX}px,max-content);min-height:${TOUCH_SECONDARY_PX}px;padding:0 8px;border-radius:24px;border:1.5px solid ${LINE};background:var(--vk-bg);color:var(--vk-text);font:inherit;font-size:16px;font-weight:700;line-height:1.2;white-space:nowrap;cursor:pointer}
.vk-pill:lang(bn){line-height:1.45}
.vk-pill[aria-pressed="true"]{background:var(--vk-text);border-color:var(--vk-text);color:var(--vk-bg)}
.vk-c-primary:focus-visible,.vk-c-secondary:focus-visible,.vk-chip:focus-visible,.vk-seg-item:focus-visible,.vk-pill:focus-visible{outline:3px solid var(--vk-focus);outline-offset:2px}
.vk-amark{display:inline-flex;align-items:center;gap:6px;font-size:12px;line-height:1.2}
.vk-amark-word{font-weight:800;text-transform:uppercase;letter-spacing:.06em}
.vk-amark-word:lang(bn),:lang(bn)>.vk-amark .vk-amark-word{text-transform:none;letter-spacing:0;line-height:1.45}
.vk-amark-urgent{color:var(--vk-urgent-text,var(--vk-urgent))}
.vk-amark-due svg{color:var(--vk-due-mark,var(--vk-due))}
.vk-amark-due{color:var(--vk-due)}
.vk-amark-info{color:var(--vk-text)}
.vk-acard{display:flex;flex-direction:column;gap:6px;padding:14px 16px;border-radius:20px;color:var(--vk-text)}
.vk-acard>.vk-acard-body>*{margin:0}
.vk-acard-urgent{background:var(--vk-urgent-tint,color-mix(in srgb,var(--vk-urgent) 16%,var(--vk-surface)))}
.vk-acard-urgent.is-page{background:var(--vk-surface);box-shadow:inset 0 0 0 2px var(--vk-urgent)}
.vk-acard-due{background:var(--vk-due-tint,color-mix(in srgb,var(--vk-due) 16%,var(--vk-surface)))}
.vk-acard-info{background:var(--vk-surface);box-shadow:inset 0 0 0 1px ${LINE}}
.vk-acard-info.is-prompt{background:var(--vk-note-tint,var(--vk-surface));box-shadow:none}
@media (prefers-reduced-motion:no-preference){.vk-c-primary{transition:background-color ${CONTROL_FADE_MS}ms cubic-bezier(0.4,0,0.2,1),color ${CONTROL_FADE_MS}ms cubic-bezier(0.4,0,0.2,1)}}
`;

const SAFE_B = "env(safe-area-inset-bottom, 0px)";
const SAFE_T = "env(safe-area-inset-top, 0px)";
const vars = (m: typeof FRAME_WIDE | typeof FRAME_NARROW): string =>
  `--vk-gutter:${m.gutter}px;--vk-gap:${m.gap}px;--vk-pad-bottom:calc(${m.padBottom}px + ${SAFE_B});--vk-top-h:${m.topBar}px;` +
  `--vk-dock-side:${m.dockSide}px;--vk-dock-bottom:${m.dockBottom}px;--vk-dock-h:${m.dockHeight}px;--vk-dock-r:${m.dockRadius}px;` +
  `--vk-dock-gap:${m.dockGap}px;--vk-dock-pad:${m.dockPad}px;--vk-item-w:${m.itemMinWidth}px;--vk-item-h:${m.itemMinHeight}px;` +
  `--vk-pill-w-filled:${m.pillMinWidthFilled}px;--vk-pill-w-ring:${m.pillMinWidthRing}px`;

/**
 * UI v2 frame (DESIGN-SPEC SK-1 to SK-5, SK-8). Geometry comes from constants.ts through `vars`; colours are theme
 * variables, with optional app tokens (--vk-dock, --vk-line, --vk-toast, ...) falling back to the ten core colours.
 * Z-order: content, scrim 40, sheet 41, toast 45, dock bar 50 (dock and urgent pill are never covered).
 */
export const frameCss = `
.vk-digits{white-space:nowrap;font-variant-numeric:tabular-nums}
.vk-digit{display:inline-block;width:.62em;text-align:center}
@media (prefers-reduced-motion:no-preference){html.vk-theme-fade,html.vk-theme-fade *{transition:background-color .4s,color .4s,border-color .4s,fill .4s,stroke .4s,box-shadow .4s!important}}
:root{${vars(FRAME_WIDE)}}
@media (max-width:${FRAME_NARROW_BELOW_PX - 0.02}px){:root{${vars(FRAME_NARROW)}}}
html{scroll-padding-bottom:calc(var(--vk-dock-bottom) + var(--vk-dock-h) + 84px + ${SAFE_B})}
.vk-frame{position:relative;max-width:var(--vk-frame-max,480px);min-height:100dvh;margin:0 auto;padding:0 var(--vk-gutter) var(--vk-pad-bottom);display:flex;flex-direction:column;gap:var(--vk-gap);background:var(--vk-bg);overflow-x:clip}
.vk-frame>*{min-width:0}
.vk-frame:has(>.vk-toast){padding-bottom:calc(var(--vk-pad-bottom) + 56px)}
.vk-frame>.vk-main{padding:0;display:flex;flex-direction:column;gap:var(--vk-gap)}
.vk-frame>.vk-main>*{margin:0}
.vk-sr{position:absolute;width:1px;height:1px;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.vk-topbar{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px 10px;min-height:calc(var(--vk-top-h) + ${SAFE_T});padding-top:${SAFE_T}}
.vk-topbar-left,.vk-topbar-right{display:flex;align-items:center;gap:8px;min-width:0}
.vk-topbar-below{flex:1 0 100%}
.vk-backcircle{display:grid;place-items:center;flex:none;width:44px;height:44px;padding:0;border:0;border-radius:50%;background:var(--vk-surface);color:var(--vk-text);box-shadow:var(--vk-circle-shadow,none);cursor:pointer;-webkit-tap-highlight-color:transparent}
.vk-backcircle:focus-visible{outline:3px solid var(--vk-focus);outline-offset:2px}
.vk-backchip{display:inline-flex;align-items:center;gap:6px;min-height:${TOUCH_SECONDARY_PX}px;min-width:${TOUCH_SECONDARY_PX}px;padding:0 16px 0 10px;border-radius:999px;border:1px solid var(--vk-line,var(--vk-border));background:var(--vk-surface);color:var(--vk-text);font:inherit;font-weight:700;cursor:pointer}
.vk-dockbar{position:fixed;z-index:50;left:0;right:0;bottom:calc(var(--vk-dock-bottom) + ${SAFE_B});max-width:var(--vk-frame-max,480px);margin:0 auto;padding:0 var(--vk-dock-side);display:flex;justify-content:flex-end;gap:var(--vk-dock-gap);pointer-events:none}
.vk-dockbar>*{pointer-events:auto}
.vk-dock{flex:1 1 auto;min-width:0;height:var(--vk-dock-h);box-sizing:border-box;padding:0 var(--vk-dock-pad);display:flex;align-items:center;border-radius:var(--vk-dock-r);background:var(--vk-dock,var(--vk-surface));border:1px solid var(--vk-line,var(--vk-border));box-shadow:var(--vk-dock-shadow,0 10px 28px rgba(0,0,0,.45))}
.vk-dock-item{flex:1 0 auto;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;min-width:var(--vk-item-w);min-height:var(--vk-item-h);padding:0 2px;border:0;border-radius:28px;background:transparent;color:var(--vk-muted,var(--vk-textDim));font:inherit;font-size:11.5px;font-weight:600;line-height:1.15;white-space:nowrap;cursor:pointer;-webkit-tap-highlight-color:transparent}
.vk-dock-item:lang(bn),.vk-dock-label:lang(bn){line-height:1.45}
.vk-dock-item svg{flex:none}
.vk-dock-item[aria-current="page"],.vk-dock-item[aria-expanded="true"]{background:var(--vk-dock-on,color-mix(in srgb,var(--vk-accent) 18%,var(--vk-surface)));color:var(--vk-text)}
.vk-dock-item:focus-visible,.vk-urgent:focus-visible,.vk-mrow:focus-visible,.vk-toast-btn:focus-visible,.vk-backchip:focus-visible{outline:3px solid var(--vk-focus);outline-offset:2px}
.vk-choice-text{flex:1;min-width:0;display:flex;flex-direction:column;align-items:flex-start;gap:1px;text-align:start}
.vk-choice-hint{font-size:13px;font-weight:400;line-height:1.35;color:var(--vk-muted,var(--vk-textDim))}
.vk-choice-tick{flex:none}
.vk-urgent{flex:none;display:inline-flex;align-items:center;justify-content:center;gap:8px;height:var(--vk-dock-h);min-height:${TOUCH_PRIMARY_PX}px;border-radius:var(--vk-dock-r);border:0;font:inherit;text-align:start;cursor:pointer;box-shadow:var(--vk-dock-shadow,0 10px 28px rgba(0,0,0,.45))}
.vk-urgent-text{display:flex;flex-direction:column;gap:1px;min-width:0}
.vk-urgent-filled{min-width:var(--vk-pill-w-filled);padding:0 12px 0 11px;background:var(--vk-urgent);color:var(--vk-on-urgent,var(--vk-bg))}
.vk-urgent-filled .vk-urgent-l1{max-width:96px;font-size:13.5px;font-weight:800;line-height:1.08}
.vk-urgent-filled .vk-urgent-l1:lang(bn),.vk-urgent-l2:lang(bn){line-height:1.45}
.vk-urgent-l2{font-size:10.5px;font-weight:600;line-height:1.2}
.vk-urgent-ring{min-width:var(--vk-pill-w-ring);padding:0 14px;background:var(--vk-surface);color:var(--vk-urgent-text,var(--vk-urgent));box-shadow:inset 0 0 0 2px var(--vk-urgent),var(--vk-dock-shadow,0 10px 28px rgba(0,0,0,.45))}
.vk-urgent-ring .vk-urgent-l1{max-width:62px;font-size:14px;font-weight:600;line-height:1.15}
.vk-urgent-ring.is-alert,.vk-urgent-ring.is-current{background:var(--vk-urgent-tint,color-mix(in srgb,var(--vk-urgent) 16%,var(--vk-surface)))}
.vk-urgent-filled.is-current{box-shadow:0 0 0 3px var(--vk-bg),0 0 0 5px var(--vk-urgent)}
.vk-urgent-ring.is-current{box-shadow:inset 0 0 0 2px var(--vk-urgent),0 0 0 3px var(--vk-bg),0 0 0 5px var(--vk-urgent)}
@media (max-width:${FRAME_NARROW_BELOW_PX - 0.02}px){.vk-urgent-filled{padding:0 10px}.vk-urgent-filled .vk-urgent-icon{display:none}}
.vk-dockbar-above{display:contents}
.vk-fade{position:fixed;z-index:38;left:0;right:0;bottom:0;max-width:var(--vk-frame-max,480px);height:150px;margin:0 auto;background:linear-gradient(to bottom,transparent,var(--vk-bg) 62%);pointer-events:none}
.vk-dockbar-above>.vk-dock{position:fixed;z-index:39;left:0;right:0;bottom:calc(var(--vk-dock-bottom) + ${SAFE_B});width:min(calc(100% - 2 * var(--vk-dock-side)),calc(var(--vk-frame-max,480px) - 2 * var(--vk-dock-side)));margin:0 auto;flex:none}
.vk-dockbar-above>.vk-urgent{position:fixed;z-index:50;left:0;right:0;bottom:calc(var(--vk-dock-bottom) + var(--vk-dock-h) + var(--vk-dock-gap) + ${SAFE_B});width:max-content;margin:0 auto;height:${URGENT_ABOVE_H_PX}px;min-height:${URGENT_ABOVE_H_PX}px;min-width:0;border-radius:${URGENT_ABOVE_R_PX}px;gap:10px;padding:0 22px 0 8px}
/* First run has no dock: the urgent pill takes the dock's place and the fade goes, so neither covers Start. */
.vk-dockbar-above:not(:has(.vk-dock))>.vk-urgent{bottom:calc(var(--vk-dock-bottom) + ${SAFE_B})}
.vk-dockbar-above:not(:has(.vk-dock))>.vk-fade{display:none}
.vk-frame:has(.vk-dockbar-above) .vk-toast{bottom:calc(var(--vk-dock-bottom) + var(--vk-dock-h) + var(--vk-dock-gap) + ${URGENT_ABOVE_H_PX}px + 16px + ${SAFE_B})}
/* ...and a toast sits just above that pill. :where keeps this rule's weight equal to the one above, so an app's own toast placement still wins. */
.vk-frame:has(.vk-dockbar-above):where(:not(:has(.vk-dock))) .vk-toast{bottom:calc(var(--vk-dock-bottom) + ${URGENT_ABOVE_H_PX}px + 8px + ${SAFE_B})}
.vk-dockbar-above .vk-urgent-icon{display:block;box-sizing:content-box;width:18px;height:18px;padding:11px;border-radius:50%;background:rgba(255,255,255,.2)}
.vk-dockbar-above .vk-urgent-l1{max-width:none;white-space:nowrap;font-size:15px;font-weight:700;line-height:1.2}
.vk-dockbar-above .vk-urgent-l2{white-space:nowrap;font-size:11.5px;font-weight:600;line-height:1.25}
.vk-scrim{position:fixed;z-index:40;inset:0;background:var(--vk-scrim,rgba(0,0,0,.55))}
.vk-scrim[data-closing],.vk-lsheet[data-closing]{pointer-events:none}
.vk-lsheet{position:fixed;z-index:41;left:0;right:0;bottom:0;max-width:var(--vk-frame-max,480px);max-height:calc(100dvh - 56px);margin:0 auto;box-sizing:border-box;overflow-y:auto;overscroll-behavior:contain;padding:10px 18px calc(104px + ${SAFE_B});border-radius:28px 28px 0 0;background:var(--vk-surface);color:var(--vk-text);box-shadow:0 -10px 30px rgba(0,0,0,.25);outline:none}
.vk-lsheet-grab{touch-action:none;cursor:grab;padding-bottom:6px}
.vk-grabber{display:block;width:40px;height:5px;margin:0 auto 18px;border-radius:3px;background:var(--vk-line-strong,var(--vk-border))}
.vk-lsheet-title{margin:0 0 8px;font-size:28px;line-height:1.2}
.vk-mrows{list-style:none;margin:0;padding:0}
.vk-mrows>li{margin:0;padding:0}
.vk-mrows>li::before{display:none!important}
.vk-mrow{display:flex;align-items:center;gap:14px;width:100%;min-height:60px;padding:10px 0;border:0;border-bottom:1px solid var(--vk-line,var(--vk-border));background:transparent;color:var(--vk-text);font:inherit;text-align:start;cursor:pointer}
.vk-mrows>li:last-child .vk-mrow{border-bottom:0}
.vk-morepage{display:flex;flex-direction:column;gap:14px}
.vk-mgroup{overflow:hidden;border-radius:24px;background:var(--vk-surface)}
.vk-mgroup .vk-mrow{padding:10px 16px}
.vk-mrow-tile{flex:none;display:grid;place-items:center;width:40px;height:40px;border-radius:12px;background:var(--vk-s2,color-mix(in srgb,var(--vk-text) 10%,var(--vk-surface)));color:var(--vk-text)}
.vk-mrow-text{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}
.vk-mrow-title{font-size:16px;font-weight:600;line-height:1.25}
.vk-mrow-sub{font-size:13px;line-height:1.35;color:var(--vk-muted,var(--vk-textDim))}
.vk-mrow-chev{flex:none;color:var(--vk-muted,var(--vk-textDim))}
.vk-toast{position:fixed;z-index:45;left:24px;right:24px;bottom:calc(96px + ${SAFE_B});max-width:calc(var(--vk-frame-max,480px) - 48px);min-height:52px;margin:0 auto;box-sizing:border-box;display:flex;align-items:center;gap:10px;padding:2px 2px 2px 11px;border-radius:26px;background:var(--vk-toast,var(--vk-text));color:var(--vk-on-toast,var(--vk-bg));font-size:14px;line-height:1.3;box-shadow:0 10px 28px rgba(0,0,0,.3)}
.vk-frame:has(.vk-lsheet:not([data-closing])) .vk-toast{visibility:hidden}
.vk-toast-ring{flex:none;color:var(--vk-toast-arc,var(--vk-accent))}
.vk-toast-track{stroke:color-mix(in srgb,var(--vk-on-toast,var(--vk-bg)) 20%,transparent)}
.vk-toast-arc{stroke:currentColor;stroke-linecap:round}
.vk-toast-text{flex:1;min-width:0;padding-inline-start:2px}
.vk-toast-text strong{font-weight:800}
.vk-toast-btn{flex:none;display:grid;place-items:center;min-height:${TOUCH_SECONDARY_PX}px;min-width:${TOUCH_SECONDARY_PX}px;padding:0;border:0;background:transparent;color:inherit;font:inherit;font-weight:700;cursor:pointer}
.vk-toast-btn>span{display:grid;place-items:center;height:40px;padding:0 18px;border-radius:20px;background:var(--vk-toast-btn,color-mix(in srgb,var(--vk-on-toast,var(--vk-bg)) 16%,var(--vk-toast,var(--vk-text))))}
${controlCss}
@media (prefers-reduced-motion:no-preference){
.vk-scrim{animation:vk-fade 250ms ease both}
.vk-lsheet{animation:vk-rise ${SHEET_OPEN_MS}ms cubic-bezier(0.2,0.8,0.2,1) both}
.vk-toast{animation:vk-toast-in 220ms cubic-bezier(0.2,0.8,0.2,1) both}
.vk-dock-item,.vk-urgent,.vk-mrow,.vk-toast-btn{transition:transform 120ms ease,background-color 200ms}
.vk-dock-item:active,.vk-urgent:active,.vk-mrow:active,.vk-toast-btn:active{transform:scale(.97)}
}
@keyframes vk-fade{from{opacity:0}to{opacity:1}}
@keyframes vk-rise{from{transform:translateY(100%)}to{transform:none}}
@keyframes vk-toast-in{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
html[data-motion="reduced"] *,html[data-motion="reduced"] *::before,html[data-motion="reduced"] *::after{animation:none!important;transition:none!important}
`;

/** Base shell CSS, injected once by mountApp. Colours come from theme variables only. */
export const shellCss = `
*{box-sizing:border-box}
html,body{margin:0;background:var(--vk-bg);color:var(--vk-text);font-family:var(--vk-font-body);font-size:calc(16px * var(--vk-font-scale))}
.vk-shell{max-width:480px;min-height:100dvh;margin:0 auto;display:flex;flex-direction:column;background:var(--vk-bg)}
.vk-main{flex:1;padding:calc(var(--vk-space) * 2);padding-bottom:calc(var(--vk-space) * 2 + var(--vk-nav-h,0px) + var(--vk-bar-h,0px) + var(--vk-notice-h,0px))}
.vk-col{display:flex;flex-direction:column;gap:calc(var(--vk-space) * 2)}
.vk-col>*{margin:0}
.vk-file{position:relative;display:flex;align-items:center;justify-content:center}
.vk-file input{position:absolute;opacity:0;width:1px;height:1px}
.vk-file:focus-within{outline:3px solid var(--vk-focus);outline-offset:2px}
.vk-nav{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:0}
.vk-tab{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;min-width:0;min-height:${TOUCH_PRIMARY_PX}px;padding:2px;font-size:12px;line-height:1.1;text-align:center;overflow-wrap:anywhere;hyphens:auto}
.vk-tab svg{flex:none}
.vk-tab[aria-current="page"]{font-weight:700;border-color:var(--vk-accent)}
.vk-seen{display:flex;width:100%;gap:var(--vk-space);align-items:center;min-height:${TOUCH_SECONDARY_PX}px;text-align:start}
.vk-seen .vk-alert-msg{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;margin:0}
.vk-alert-seen{padding:0}
.vk-bar{display:flex;gap:var(--vk-space);padding:var(--vk-space) calc(var(--vk-space) * 2);border-top:1px solid var(--vk-border);background:var(--vk-surface)}
.vk-btn{min-height:${TOUCH_SECONDARY_PX}px;min-width:${TOUCH_SECONDARY_PX}px;padding:0 calc(var(--vk-space) * 2);border-radius:var(--vk-radius);border:2px solid var(--vk-border);background:var(--vk-surface);color:var(--vk-text);font:inherit}
.vk-btn.vk-primary{min-height:${TOUCH_PRIMARY_PX}px;min-width:${TOUCH_PRIMARY_PX}px;border-color:var(--vk-urgent);flex:1}
.vk-btn:focus-visible{outline:3px solid var(--vk-focus);outline-offset:2px}
.vk-panel{padding:calc(var(--vk-space) * 2);border:1px solid var(--vk-border);border-radius:var(--vk-radius);background:var(--vk-surface)}
.vk-dim{color:var(--vk-textDim)}
.vk-row{display:flex;gap:var(--vk-space);align-items:center}
.vk-wrap{flex-wrap:wrap}
.vk-field{border:0;padding:0;margin:0 0 calc(var(--vk-space) * 2)}
.vk-btn[aria-pressed="true"]{border-color:var(--vk-accent);background:var(--vk-bg)}
.vk-btn:disabled{opacity:.6}
.vk-primary-big{min-height:${TOUCH_PRIMARY_PX}px;min-width:${TOUCH_PRIMARY_PX}px;width:100%}
.vk-stack{position:sticky;top:0;z-index:2;display:flex;flex-direction:column;gap:var(--vk-space);padding:var(--vk-space)}
.vk-alert{padding:calc(var(--vk-space) * 1.5);border:2px solid var(--vk-border);border-radius:var(--vk-radius);background:var(--vk-surface)}
.vk-alert-urgent{border-color:var(--vk-urgent)}
.vk-alert-due{border-color:var(--vk-due)}
.vk-alert-info{border-color:var(--vk-info)}
.vk-sev{display:inline-flex;gap:var(--vk-space);align-items:center}
.vk-sev-urgent{color:var(--vk-urgent)}.vk-sev-due{color:var(--vk-due)}.vk-sev-info{color:var(--vk-info)}
.vk-timer{display:flex;gap:calc(var(--vk-space) * 2);align-items:center}
.vk-tone-calm{color:var(--vk-accent)}.vk-tone-due{color:var(--vk-due)}.vk-tone-urgent{color:var(--vk-urgent)}
.vk-timer-num{font-family:var(--vk-font-numeric);font-size:2rem;color:var(--vk-text)}
.vk-bar-track{width:56px;height:8px;background:var(--vk-border)}.vk-bar-fill{height:8px;background:currentColor}
.vk-sheet{position:sticky;bottom:0}
.vk-undo{display:flex;gap:var(--vk-space);align-items:center;padding:var(--vk-space);background:var(--vk-surface);border-top:1px solid var(--vk-border)}
@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
html[data-motion="reduced"] *,html[data-motion="reduced"] *::before,html[data-motion="reduced"] *::after{animation:none!important;transition:none!important}
`;
