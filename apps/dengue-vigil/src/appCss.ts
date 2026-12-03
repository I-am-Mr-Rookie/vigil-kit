// Dengue Vigil screen styles. Colors come only from the theme variables. Red (--vk-urgent) is not used here: it is for urgent alerts.
export const appCss = `
/* Go to hospital now stays pinned to the bottom of the screen, on every screen. shortcut: app-side override until core pins the bar itself. */
/* QA-DV-G5: a sticky bar covered the controls scrolled under it (axe target-size). The shell now scrolls above the bar, so nothing sits under it. */
.vk-shell.vk-shell{height:calc(100dvh - var(--vk-bar-h,0px));min-height:0;overflow-y:auto}
.vk-shell .vk-main{padding-bottom:calc(var(--vk-space) * 2)}
.vk-bar{position:fixed;bottom:0;left:0;right:0;max-width:480px;margin:0 auto;z-index:5;border-top:3px solid var(--vk-urgent)}
.vk-bar .vk-primary{border-color:var(--vk-urgent);border-width:3px;font-weight:700;font-size:1.1rem}
.dv{display:flex;flex-direction:column;gap:calc(var(--vk-space) * 2)}
.dv h1,.dv h2{margin:0;font-family:var(--vk-font-display);font-weight:600}
.dv h1{font-size:1.6rem}.dv h2{font-size:1.15rem}
.dv p{margin:0}
.dv-head{display:flex;justify-content:space-between;align-items:center;gap:var(--vk-space)}
.dv .vk-btn.vk-primary{border-color:var(--vk-accent)}
.dv-big{font-family:var(--vk-font-display);font-size:1.7rem;color:var(--vk-accent)}
.dv-hero{display:flex;flex-direction:column;gap:calc(var(--vk-space) * 1.5)}
.dv-days{list-style:none;margin:0;padding:0;display:flex;gap:3px}
.dv-day{flex:1 1 0;min-width:0;min-height:64px;display:flex;flex-direction:column;align-items:center;justify-content:center;border:1px solid var(--vk-border);border-radius:var(--vk-radius);color:var(--vk-textDim);padding:4px 2px}
.dv-day .dv-shape{font-size:1rem;line-height:1}
.dv-day .dv-num{font-family:var(--vk-font-numeric);font-size:1.3rem}
.dv-day .dv-cap{font-size:.65rem;white-space:nowrap}
.dv-today{border:3px solid var(--vk-accent);color:var(--vk-text);background:var(--vk-bg)}
.dv-count{display:flex;gap:calc(var(--vk-space) * 2);flex-wrap:wrap;font-family:var(--vk-font-numeric)}
.dv-actions{display:grid;grid-template-columns:1fr 1fr;gap:var(--vk-space)}
.dv-wide{min-height:48px}
.dv-grid{display:grid;grid-template-columns:1fr 1fr;gap:var(--vk-space)}
.dv-signs{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:var(--vk-space)}
/* Two equal columns: the buttons never overlap or shrink below 56px, whatever font the name falls back to. */
.dv-signs li{display:grid;grid-template-columns:1fr 1fr;align-items:stretch;gap:var(--vk-space);padding:var(--vk-space);border:1px solid var(--vk-border);border-radius:var(--vk-radius)}
.dv-sign-name{grid-column:1 / -1;overflow-wrap:anywhere}
.dv-signs button{min-width:56px;min-height:56px}
.dv-src{color:var(--vk-textDim)}
.dv-src a{color:var(--vk-info)}
/* QA-DV-G5: links were 20-23px tall. Give every tap target 48px. shortcut: app-side override of core links (tel and source), core to own it later. */
.dv-quote a,a[href^="tel:"],.vk-why a{display:inline-flex;align-items:center;min-height:48px;min-width:48px}
.dv-quote{margin:0;padding:var(--vk-space) calc(var(--vk-space) * 2);border-left:4px solid var(--vk-info);background:var(--vk-surface)}
.dv-quote cite{display:block;color:var(--vk-textDim);font-size:.85rem;margin-top:4px}
.dv-quote a{color:var(--vk-info)}
.dv-draft{margin-top:var(--vk-space)!important;color:var(--vk-textDim)}
.dv-card-cols{display:flex;flex-direction:column;gap:calc(var(--vk-space) * 2)}
`;

export function injectAppCss(): void {
  const el = document.createElement("style");
  el.textContent = appCss;
  document.head.appendChild(el);
}
