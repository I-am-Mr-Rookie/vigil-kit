// Tonight, the dial, the ghost, the mobile, the one-tap grid, the home page and every motion (WH-REVISION 4 to 8). Values are
// copied from docs/design/ui-v2/mock/wh-app.html. All rules start with `html body` so they win over the core CSS added later.
import { iconUrl } from "./glyphs/icons.js";

const H = "html body";
const mask = (name: string): string => `-webkit-mask:${iconUrl(name)} center/contain no-repeat;mask:${iconUrl(name)} center/contain no-repeat`;
// The icons used in category circles. The class name is the icon id.
export const CI_ICONS = ["sideLeft", "sideRight", "bottle", "drop", "diaper", "sleep", "check", "swap", "night", "medicine", "handoff", "ghost"] as const;
const ciIcons = CI_ICONS.map((n) => `${H} .wh-i-${n}::before{${mask(n)}}`).join("\n");

// "Compact" is the 360 x 640 class of phone: narrow or short.
const COMPACT = "(max-width:379.98px),(max-height:700px)";

export const tonightCss = `
/* ===== frame for Tonight: no scroll, hero takes the spare height ===== */
${H}{--wh-k:1;--wh-dial:clamp(166px,calc(100dvh - 548px),296px);--wh-ease-out:cubic-bezier(.2,.8,.2,1)}
@media ${COMPACT}{${H}{--wh-k:.8}}
${H} .vk-frame{box-sizing:border-box;padding-top:12px}
${H} .vk-frame>.vk-topbar{min-height:calc(44px + env(safe-area-inset-top,0px))}
${H} .vk-topbar-left{flex:1 1 100%}
${H} .vk-frame:has(.wh-tonight),${H} .vk-frame:has(.wh-tonight):has(>.vk-toast){gap:10px;padding-bottom:calc(var(--vk-dock-bottom) + var(--vk-dock-h) + var(--vk-dock-gap) + 56px + 10px + env(safe-area-inset-bottom,0px))}
${H} .vk-frame:has(.wh-tonight)>.vk-main{flex:1 1 auto;min-height:0;gap:10px;padding-top:0}
${H} .vk-frame:has(.wh-tonight)>.vk-main>*{margin:0}
${H} .vk-frame:has(.wh-home-sheet)>.vk-main>.wh-hero{display:none}

/* ===== top row: Hand over, who, person ===== */
${H} .wh-toprow{display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;height:44px}
${H} .wh-pw{height:44px;min-width:44px;padding:0 14px;border-radius:22px;background:var(--wh-surface);box-shadow:var(--wh-shadow);border:0;color:var(--wh-text);display:inline-flex;align-items:center;justify-content:center;gap:6px;font:inherit;font-weight:600;font-size:14px;cursor:pointer;touch-action:manipulation;transition:transform .12s}
${H} .wh-circ{width:44px;height:44px;padding:0;border-radius:50%;background:var(--wh-surface);box-shadow:var(--wh-shadow);border:0;color:var(--wh-text);display:grid;place-items:center;flex:none;cursor:pointer;touch-action:manipulation;transition:transform .12s}
${H} .wh-pw:focus-visible,${H} .wh-circ:focus-visible{outline:3px solid var(--vk-focus);outline-offset:2px}
${H} .wh-who{text-align:center;min-width:0}
${H} .wh-who b{display:block;font-size:19px;font-weight:700;letter-spacing:-.01em;line-height:1.15;color:var(--wh-text)}
${H} .wh-who span{font-size:12.5px;color:var(--wh-muted);font-weight:500}
${H} .wh-ico{display:block;flex:none}
@media ${COMPACT}{${H} .wh-who b{font-size:17px}${H} .vk-frame{padding-top:12px}}

/* ===== hero card: mobile, dial, number ===== */
${H} .wh-hero{position:relative;box-sizing:border-box;background:var(--wh-hero);box-shadow:var(--wh-shadow);border-radius:32px;padding:14px 14px 16px;text-align:center;flex:1 1 auto;min-height:0;display:flex;flex-direction:column;align-items:center;justify-content:center;border:0;gap:0}
@media ${COMPACT}{${H} .wh-hero{padding:10px 12px 12px;border-radius:28px}}
${H} .wh-dialw{position:relative;flex:none;width:var(--wh-dial);height:var(--wh-dial)}
${H} .wh-dial{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
${H} .wh-gh{position:absolute;left:50%;top:50%;width:40%;transform:translate(-50%,-50%)}
${H} .wh-gh-svg{display:block;width:100%;height:auto;overflow:visible}
${H} .wh-glow{transition:opacity .6s ease,r .6s ease}
${H} .wh-ev{transform-box:fill-box;transform-origin:center}
${H} .wh-dim .wh-evs{opacity:.55;transition:opacity .3s}
${H} .wh-mobile{display:contents}
${H} .wh-mob{position:absolute;top:0;width:28px;transform-origin:50% 0;pointer-events:none}
${H} .wh-mob i{display:block;width:1.2px;margin:0 auto;background:var(--wh-ink3)}
${H} .wh-mob svg{display:block;margin:-1px auto 0}
${H} .wh-hero-text{display:flex;flex-direction:column;align-items:center;min-width:0}
${H} .wh-caps{font-size:12px;font-weight:700;letter-spacing:.16em;color:var(--wh-muted);text-transform:uppercase;margin:6px 0 2px;line-height:1.35}
${H} .wh-caps-feed{color:var(--wh-feed-text)}
${H} .wh-big{font-family:var(--vk-font-numeric);font-size:48px;font-weight:600;letter-spacing:-.01em;line-height:1.05;margin:2px 0;font-variant-numeric:tabular-nums;color:var(--wh-text)}
${H} .wh-big i{font-style:unset;font-size:24px;font-weight:500;color:var(--wh-text);letter-spacing:0;margin:0 8px 0 2px}
${H} .wh-big i:last-child{margin-right:0}
${H} .wh-big-empty{font-size:34px}
${H} .wh-l2{font-size:13.5px;line-height:1.4;color:var(--wh-muted)}
${H} .wh-legend{display:flex;justify-content:center;gap:14px;font-size:12.5px;color:var(--wh-muted);margin:8px 0 6px}
${H} .wh-dialw{margin-top:9px}
${H} .wh-legend span{display:inline-flex;align-items:center;gap:6px}
@media ${COMPACT}{
  ${H} .wh-big{font-size:40px}
  ${H} .wh-big i{font-size:18px}
  ${H} .wh-caps{font-size:11px;margin:4px 0 0}
  ${H} .wh-l2{font-size:12.5px}
  ${H} .wh-legend{margin:4px 0 0;font-size:11.5px}
  ${H} .wh-dialw{margin-top:0}
}

/* ===== one-tap grid and the running-feed row ===== */
${H} .wh-home{display:flex;flex-direction:column;gap:10px}
${H} .wh-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;flex:none}
${H} .wh-tile{box-sizing:border-box;height:74px;border-radius:22px;background:var(--wh-surface);box-shadow:var(--wh-shadow);border:0;padding:0 4px;color:var(--wh-text);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;font:inherit;font-size:14px;font-weight:600;line-height:1.15;cursor:pointer;touch-action:manipulation;transition:transform .12s,box-shadow .2s}
${H} .wh-tile:focus-visible{outline:3px solid var(--vk-focus);outline-offset:2px}
${H} .wh-tile-run{box-shadow:inset 0 0 0 2px var(--wh-sleep)}
${H} .wh-ci{width:30px;height:30px;border-radius:50%;display:grid;place-items:center;color:var(--wh-on-cat);flex:none}
${H} .wh-ci::before{content:"";display:block;width:18px;height:18px;background:currentColor}
${H} .wh-ci-feed{background:var(--wh-feed)}
${H} .wh-ci-diaper{background:var(--wh-diaper)}
${H} .wh-ci-sleep{background:var(--wh-sleep)}
${H} .wh-feedrow{display:grid;grid-template-columns:2fr 1fr;gap:8px;flex:none}
${H} .wh-feedrow button{box-sizing:border-box;height:64px;border-radius:32px;border:0;display:inline-flex;align-items:center;justify-content:center;gap:10px;padding:0 24px;font:inherit;font-size:16.5px;font-weight:600;cursor:pointer;touch-action:manipulation;transition:transform .12s ease,opacity .2s}
${H} .wh-feedrow button:focus-visible{outline:3px solid var(--vk-focus);outline-offset:2px}
${H} .wh-done{background:var(--wh-btn);color:var(--wh-btn-ink)}
${H} .wh-switch{background:var(--wh-surface);box-shadow:var(--wh-shadow);color:var(--wh-feed-text)}
${H} .wh-feedrow button::before{content:"";display:block;width:20px;height:20px;background:currentColor;flex:none}
${H} .wh-done::before{${mask("check")}}
${H} .wh-switch::before{${mask("swap")}}
@media ${COMPACT}{
  ${H} .wh-tile{height:52px;gap:3px;font-size:12.5px;border-radius:18px}
  ${H} .wh-ci{width:24px;height:24px}
  ${H} .wh-ci::before{width:15px;height:15px}
  ${H} .wh-feedrow button{height:56px}
}
${ciIcons}

/* ===== Get help now: filled red pill above the dock ===== */
${H} .vk-dockbar-above>.vk-urgent{box-shadow:0 8px 22px color-mix(in srgb,var(--vk-urgent) 32%,transparent);transition:transform .12s,box-shadow .2s}
${H} .vk-dockbar-above>.vk-urgent:active{transform:scale(.97)}
${H} .vk-dockbar-above>.vk-urgent{background:var(--wh-urgent);color:var(--wh-on-urgent)}
html[data-vk-theme="witching-hour"] body .vk-dockbar-above>.vk-urgent{box-shadow:0 6px 18px rgba(0,0,0,.6)}
${H} .vk-dockbar-above>.vk-urgent.is-current{box-shadow:0 0 0 3px var(--wh-bg),0 0 0 5px var(--wh-urgent)}
${H} .vk-dock-item{transition:background .2s}

/* ===== More sheet: the Get help pill floats over its bottom, so it scrolls clear of the pill ===== */
${H} .vk-lsheet{padding-bottom:calc(104px + 56px + 16px + env(safe-area-inset-bottom,0px))}

/* ===== toast: drops in at the top, never over the tiles ===== */
${H} .vk-toast{top:calc(62px + env(safe-area-inset-top,0px));bottom:auto;min-height:50px;border-radius:25px;font-size:14.5px;font-weight:500;box-shadow:none}
${H} .vk-frame:has(.wh-home-sheet) .vk-toast{visibility:hidden}
@media ${COMPACT}{${H} .vk-toast{top:calc(58px + env(safe-area-inset-top,0px))}}
${H} .vk-toast-btn>span{text-decoration:underline;text-underline-offset:3px;background:transparent;font-weight:700}

/* ===== home page ===== */
${H} .wh-land{box-sizing:border-box;max-width:440px;margin:0 auto;min-height:100dvh;padding:12px 16px calc(66px + 14px + 56px + 40px);display:flex;flex-direction:column}
${H} .wh-land-top{display:flex;align-items:center;justify-content:space-between;gap:8px;height:44px;margin-bottom:10px}
${H} .wh-wm{display:flex;align-items:center;gap:8px;font-weight:800;font-size:19px;letter-spacing:-.02em;color:var(--wh-text)}
${H} .wh-wm .wh-gh-svg{width:22px;height:auto}
${H} .wh-land{--wh-dial:300px}
@media ${COMPACT}{${H} .wh-land{--wh-dial:250px}}
${H} .wh-land .wh-hero{flex:none;padding-bottom:18px}
${H} .wh-land h1{font-size:34px;font-weight:800;letter-spacing:-.035em;line-height:1.05;margin:18px 4px 10px;text-wrap:balance;color:var(--wh-text)}
${H} .wh-land .wh-lead{font-size:16px;color:var(--wh-muted);margin:0 4px 18px;line-height:1.45}
${H} .wh-land .wh-caps{margin:22px 16px 10px;text-align:left}
${H} .wh-land .wh-grp{background:var(--wh-surface);box-shadow:var(--wh-shadow);border-radius:24px;overflow:hidden;margin:0 0 14px}
${H} .wh-land .wh-row{display:flex;align-items:center;gap:14px;padding:14px 16px;min-height:58px;border-top:1px solid var(--wh-line);margin:0}
${H} .wh-land .wh-row:first-child{border-top:0}
${H} .wh-land .wh-row .wh-ci{width:36px;height:36px}
${H} .wh-land .wh-row .wh-ci::before{width:19px;height:19px}
${H} .wh-land .wh-row b{font-size:15px;font-weight:500;color:var(--wh-text);text-align:left}
${H} .wh-land .wh-card{background:var(--wh-surface);box-shadow:var(--wh-shadow);border-radius:28px;padding:18px;margin-bottom:14px;font-size:15px;line-height:1.45;color:var(--wh-text)}
${H} .wh-land .wh-fine{font-size:12.5px;color:var(--wh-muted);line-height:1.45;margin:8px 4px 12px}
${H} .wh-btn{box-sizing:border-box;min-height:54px;border-radius:27px;background:var(--wh-btn);color:var(--wh-btn-ink);font:inherit;font-weight:600;font-size:16.5px;border:0;padding:0 24px;display:inline-flex;align-items:center;justify-content:center;gap:10px;text-decoration:none;cursor:pointer;touch-action:manipulation;transition:transform .12s ease,opacity .2s}
${H} .wh-btn:active,${H} .wh-pw:active,${H} .wh-circ:active,${H} .wh-tile:active,${H} .wh-feedrow button:active,${H} .vk-btn:active,${H} .vk-mrow:active{transform:scale(.97)}
${H} .wh-btn-w{width:100%}
${H} .wh-btn-ghost{background:var(--wh-surface);color:var(--wh-text);box-shadow:inset 0 0 0 1.5px var(--wh-line)}
${H} .wh-btn:focus-visible{outline:3px solid var(--vk-focus);outline-offset:3px}
${H} .wh-land-bar{position:fixed;z-index:50;left:0;right:0;bottom:14px;max-width:440px;margin:0 auto;padding:0 14px;display:flex;flex-direction:column;align-items:center;gap:8px;pointer-events:none}
${H} .wh-land-bar::before{content:"";position:absolute;z-index:-1;left:0;right:0;bottom:-14px;height:170px;background:linear-gradient(transparent,var(--wh-bg) 62%);pointer-events:none}
${H} .wh-land-bar>*{pointer-events:auto}
${H} .wh-open{box-sizing:border-box;width:100%;height:66px;border-radius:33px;background:var(--wh-btn);color:var(--wh-btn-ink);border:0;font:inherit;font-size:17px;font-weight:700;display:inline-flex;align-items:center;justify-content:center;text-decoration:none;order:2;cursor:pointer;transition:transform .12s}
${H} .wh-open:active{transform:scale(.97)}
${H} .wh-open:focus-visible{outline:3px solid var(--vk-focus);outline-offset:3px}
${H} .wh-help{order:1;box-sizing:border-box;height:56px;border-radius:28px;padding:0 22px 0 8px;background:var(--wh-urgent);color:var(--wh-on-urgent);border:0;display:inline-flex;align-items:center;gap:10px;font:inherit;font-weight:700;font-size:15px;white-space:nowrap;box-shadow:0 8px 22px color-mix(in srgb,var(--wh-urgent) 32%,transparent);cursor:pointer;transition:transform .12s,box-shadow .2s}
${H} .wh-help:active{transform:scale(.97)}
${H} .wh-help:focus-visible{outline:3px solid var(--vk-focus);outline-offset:3px}
${H} .wh-help .wh-hi{box-sizing:content-box;width:18px;height:18px;padding:11px;border-radius:50%;background:rgba(255,255,255,.2);display:grid;place-items:center}
${H} .wh-layer{position:fixed;z-index:60;inset:0;overflow-y:auto;background:var(--wh-bg);color:var(--wh-text)}
${H} .wh-layer-in{box-sizing:border-box;max-width:440px;margin:0 auto;padding:0 16px 40px}
${H} .wh-gohead{background:var(--wh-urgent);color:var(--wh-on-urgent);border-radius:0 0 32px 32px;padding:12px 20px 26px;margin:0 -16px 16px}
${H}[data-vk-theme="witching-hour"] .wh-gohead{background:var(--wh-urgent-tint);color:var(--wh-urgent-text)}
${H} .wh-gohead h2{font-size:30px;font-weight:800;letter-spacing:-.03em;line-height:1.08;margin:12px 0 0;color:inherit}
${H} .wh-gohead p{margin:10px 0 0;font-size:15px;font-weight:600;opacity:.92;color:inherit}
${H} .wh-gohead .wh-circ{background:rgba(255,255,255,.18);color:inherit;box-shadow:none}
${H} .wh-qc{background:var(--wh-surface);box-shadow:var(--wh-shadow);border-radius:26px;padding:18px;margin:0 0 10px}
${H} .wh-qc .wh-q{font-family:"WH Quote",Georgia,serif;font-style:italic;font-size:18.5px;line-height:1.38;margin:0;color:var(--wh-text)}
${H} .wh-qc .wh-src{font-size:11px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:var(--wh-muted);margin:10px 0 0}
${H} .wh-qc a{color:var(--wh-text)}

/* ===== motion (all off under reduced motion; the glow value still updates) ===== */
@media (prefers-reduced-motion:no-preference){
  ${H} .vk-main>*{animation:wh-in-f .18s ease-out}
  html[data-vk-nav="fwd"] body .vk-main>*{animation:wh-in-r .28s var(--wh-ease-out)}
  html[data-vk-nav="back"] body .vk-main>*{animation:wh-in-l .28s var(--wh-ease-out)}
  html[data-vk-nav="up"] body .vk-main>*{animation:wh-in-up .26s var(--wh-ease-out)}
  html[data-vk-nav="fade"] body .vk-main>*{animation:wh-in-f .18s ease-out}
  ${H} .wh-layer{animation:wh-in-up .26s var(--wh-ease-out)}
  ${H} .wh-mob{animation:wh-sway 8s ease-in-out infinite alternate}
  ${H} .wh-float{animation:wh-float 6s ease-in-out infinite}
  ${H} .wh-flame{transform-box:fill-box;transform-origin:50% 100%;animation:wh-flick 2.6s ease-in-out infinite}
  ${H} .wh-pop{animation:wh-pop .42s var(--wh-ease-out)}
  ${H} .wh-lrow{animation:wh-row-in .32s var(--wh-ease-out)}
  ${H} .wh-blocked{animation:wh-row-in .3s var(--wh-ease-out)}
  ${H} .vk-toast{animation:wh-toast-in .22s var(--wh-ease-out)}
  ${H} .vk-scrim{animation-duration:250ms}
  @keyframes wh-in-r{from{opacity:0;transform:translateX(28px)}}
  @keyframes wh-in-l{from{opacity:0;transform:translateX(-28px)}}
  @keyframes wh-in-up{from{opacity:0;transform:translateY(36px)}}
  @keyframes wh-in-f{from{opacity:0}}
  @keyframes wh-sway{from{transform:rotate(-3deg)}to{transform:rotate(3deg)}}
  @keyframes wh-float{50%{transform:translateY(-4px)}}
  @keyframes wh-flick{0%,100%{transform:scale(1,1) skewX(0)}30%{transform:scale(.95,1.06) skewX(-2.5deg)}62%{transform:scale(1.03,.97) skewX(1.8deg)}}
  @keyframes wh-pop{from{transform:scale(0)}60%{transform:scale(1.35)}}
  @keyframes wh-row-in{from{opacity:0;transform:translateY(-8px)}}
  @keyframes wh-toast-in{from{opacity:0;transform:translateY(-12px)}}
}
@media (prefers-reduced-motion:reduce){
  ${H} .wh-glow,${H} .wh-dim .wh-evs,${H} .wh-pw,${H} .wh-circ,${H} .wh-tile,${H} .wh-feedrow button,${H} .wh-btn,${H} .wh-open,${H} .wh-help,${H} .vk-dock-item,${H} .vk-dockbar-above>.vk-urgent{transition:none!important}
}
`;
