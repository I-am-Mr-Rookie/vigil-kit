import { TOUCH_PRIMARY_PX, TOUCH_SECONDARY_PX } from "../src/constants.js";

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
`;
