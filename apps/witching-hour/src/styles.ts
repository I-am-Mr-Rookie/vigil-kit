// App-level CSS for Witching Hour. Injected before the core shell CSS, so rules start with `html body` to win.
// Only theme variables for colour. Calm: slow float only, off for reduced motion. No flashes.
// Type scale: 13 / 15 / 17 / 22 / 40 px. Space rhythm: 6 / 10 / 16 / 24 px.
const H = "html body";
export const appCss = `
${H} .vk-shell{max-width:440px;padding-bottom:0}
${H} .vk-main{display:flex;flex-direction:column;gap:16px;padding:16px 16px 24px}
${H} .vk-main h2{font-family:var(--vk-font-display);font-size:22px;font-weight:600;margin:0 0 10px}
${H} .vk-main h3{font-size:17px;margin:0 0 6px}
${H} .vk-main p{font-size:15px;line-height:1.5;margin:0 0 10px}
${H} .vk-main ul{padding-left:20px;margin:0 0 10px;font-size:15px;line-height:1.5}
${H} .vk-main li{margin-bottom:6px}
${H} .vk-main dl{margin:0 0 10px}
${H} .vk-main dt{font-size:13px;letter-spacing:.04em;text-transform:uppercase;color:var(--vk-textDim);margin-top:10px}
${H} .vk-main dd{margin:2px 0 0;font-size:15px;line-height:1.5}
${H} .vk-main blockquote{margin:6px 0;padding-left:12px;border-left:3px solid var(--vk-accent);font-size:15px;line-height:1.5}
${H} .vk-btn{font-size:15px;min-height:56px;min-width:56px}
${H} .vk-btn[aria-pressed="true"]::before{content:"\\2713\\00a0"}
${H} .vk-btn:disabled{opacity:1;color:var(--vk-textDim);border-style:dashed}
${H} .vk-btn.vk-primary{border-color:var(--vk-accent);color:var(--vk-text)}
${H} .vk-panel{padding:16px;border-color:var(--vk-border)}
${H} .vk-sheet{position:static}
${H} .vk-bar{position:sticky;bottom:0;z-index:3;min-height:72px;align-items:center}
${H} .vk-bar .vk-btn.vk-primary{border-color:var(--vk-urgent);color:var(--vk-urgent)}
${H} .vk-undo{position:sticky;bottom:128px;z-index:3;min-height:56px}
${H} .vk-shell>nav{position:sticky;bottom:72px;z-index:3;display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:0;padding:0;background:var(--vk-surface);border-top:1px solid var(--vk-border)}
${H} .vk-shell>nav .vk-btn{min-height:56px;min-width:0;padding:0 2px;border:0;border-radius:0;background:transparent;font-size:13px;color:var(--vk-textDim);border-top:4px solid transparent}
${H} .vk-shell>nav .vk-btn[aria-current="page"]{color:var(--vk-text);font-weight:700;border-top-color:var(--vk-accent);background:var(--vk-bg)}
${H} .vk-shell>nav .vk-btn:focus-visible{outline-offset:-3px}
${H} input.wh-input{display:block;width:100%;min-height:56px;padding:0 12px;margin-top:6px;font:inherit;font-size:17px;color:var(--vk-text);background:var(--vk-bg);border:2px solid var(--vk-border);border-radius:var(--vk-radius);caret-color:var(--vk-accent)}
${H} input.wh-input:focus{outline:3px solid var(--vk-focus);outline-offset:2px;border-color:var(--vk-focus)}
.wh-field{display:block;margin-bottom:16px;font-size:15px}
.wh-hero{display:flex;align-items:center;justify-content:center;gap:16px;padding:8px 0}
.wh-hero svg{flex:none;color:var(--vk-accent)}
.wh-hero-text{min-width:0}
.wh-hero-label{font-size:13px;color:var(--vk-textDim)}
.wh-hero-time{font-family:var(--vk-font-numeric);font-size:32px;line-height:1.1;color:var(--vk-text)}
.wh-hero svg{width:72px;height:72px}
.wh-hero{padding:0}
.wh-morebtn{align-self:stretch}
.wh-ghost{animation:wh-float calc(var(--vk-motion) * 4) ease-in-out infinite alternate}
@keyframes wh-float{from{transform:translateY(0)}to{transform:translateY(-6px)}}
@media (prefers-reduced-motion:reduce){.wh-hero svg{width:72px;height:72px}
.wh-hero{padding:0}
.wh-morebtn{align-self:stretch}
.wh-ghost{animation:none!important}}
.wh-status{display:flex;gap:16px;flex-wrap:wrap;justify-content:center;font-size:13px;color:var(--vk-textDim);margin:0}
.wh-when{display:grid;grid-template-columns:auto repeat(4,1fr);align-items:center;gap:6px}
.wh-when-label{font-size:13px;line-height:1.2;color:var(--vk-textDim);max-width:72px}
.wh-when .vk-btn{min-height:48px;min-width:0;padding:0 4px;font-size:13px}
.wh-home{flex:1;display:flex;flex-direction:column;gap:10px}
.wh-bottom{margin-top:auto;display:flex;flex-direction:column;gap:10px}
.wh-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:6px 10px}
.wh-cap{font-size:13px;letter-spacing:.04em;text-transform:uppercase;color:var(--vk-textDim);margin:6px 0 0}
.wh-grid .vk-btn,.wh-more .vk-btn{width:100%;min-height:56px;padding:0 4px;line-height:1.2}
.wh-more{display:grid;grid-template-columns:repeat(2,1fr);gap:10px;margin-bottom:16px}
.wh-quote{margin:0 0 10px;padding:0 0 0 12px;border-left:3px solid var(--vk-accent);font-size:15px;line-height:1.5}
.wh-note{font-size:15px;color:var(--vk-textDim)}
.wh-note a,.wh-quote a{color:var(--vk-accent);text-decoration:underline;display:inline-block;min-height:24px}
.wh-err{color:var(--vk-urgent);border:2px solid var(--vk-urgent);border-radius:var(--vk-radius);padding:10px 12px;font-size:15px}
.wh-row{display:flex;gap:10px;flex-wrap:wrap;margin-top:10px}
.wh-ctx{display:none}
.wh-steps{display:grid;gap:10px;margin:10px 0}
.wh-steps .vk-row{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.wh-steps .vk-btn{width:100%;min-height:56px}
.wh-week{list-style:none;padding:0;margin:0;display:flex;flex-direction:column;gap:10px;font-size:15px}
.wh-bar{display:block;height:8px;margin-top:4px;background:var(--vk-border);border-radius:4px}
.wh-bar>span{display:block;height:8px;background:var(--vk-accent);border-radius:4px}
.wh-demo-link{align-self:flex-start;font-size:15px;color:var(--vk-textDim);min-height:48px;display:inline-flex;align-items:center}
.wh-demo-banner a{color:var(--vk-accent);font-weight:600;white-space:nowrap}
${H} .wh-demo-banner ~ * .vk-shell,${H} .wh-demo-banner ~ .vk-shell{min-height:calc(100dvh - 76px)}
.wh-demo-banner{display:flex;gap:10px;align-items:center;justify-content:space-between;font-size:13px;line-height:1.3;padding:2px 10px;border:2px dashed var(--vk-accent);border-radius:var(--vk-radius);margin:8px 12px 0}
@media (min-width:900px){
  ${H}{background:#070504}
  .wh-ctx{display:block;position:fixed;top:48px;left:calc(50% + 260px);width:280px;font-size:15px;line-height:1.5;color:var(--vk-textDim)}
  .wh-ctx h1{font-family:var(--vk-font-display);font-size:22px;font-weight:600;color:var(--vk-text);margin:0 0 10px}
  .wh-ctx h2{font-size:13px;letter-spacing:.04em;text-transform:uppercase;margin:16px 0 6px;color:var(--vk-text)}
  .wh-ctx ul{padding-left:20px;margin:0}
  ${H} .vk-shell{border-left:1px solid var(--vk-border);border-right:1px solid var(--vk-border)}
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
