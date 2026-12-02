import { TOUCH_PRIMARY_PX, TOUCH_SECONDARY_PX } from "../src/constants.js";

/** Base shell CSS, injected once by mountApp. Colours come from theme variables only. */
export const shellCss = `
*{box-sizing:border-box}
html,body{margin:0;background:var(--vk-bg);color:var(--vk-text);font-family:var(--vk-font-body);font-size:calc(16px * var(--vk-font-scale))}
.vk-shell{max-width:480px;min-height:100dvh;margin:0 auto;display:flex;flex-direction:column;background:var(--vk-bg)}
.vk-main{flex:1;padding:calc(var(--vk-space) * 2)}
.vk-bar{display:flex;gap:var(--vk-space);padding:var(--vk-space) calc(var(--vk-space) * 2);border-top:1px solid var(--vk-border);background:var(--vk-surface)}
.vk-btn{min-height:${TOUCH_SECONDARY_PX}px;min-width:${TOUCH_SECONDARY_PX}px;padding:0 calc(var(--vk-space) * 2);border-radius:var(--vk-radius);border:2px solid var(--vk-border);background:var(--vk-surface);color:var(--vk-text);font:inherit}
.vk-btn.vk-primary{min-height:${TOUCH_PRIMARY_PX}px;min-width:${TOUCH_PRIMARY_PX}px;border-color:var(--vk-urgent);flex:1}
.vk-btn:focus-visible{outline:3px solid var(--vk-focus);outline-offset:2px}
.vk-panel{padding:calc(var(--vk-space) * 2);border:1px solid var(--vk-border);border-radius:var(--vk-radius);background:var(--vk-surface)}
.vk-dim{color:var(--vk-textDim)}
`;
