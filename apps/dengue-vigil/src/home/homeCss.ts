// Home page look (mock dv-landing.html). Colors come from the theme variables (tokens.ts); fonts from fonts.ts. The mock's
// values map as: page = --dv-bg, card = --dv-surface, ink = --dv-text, ink2 = --dv-muted, tab = --dv-dock, red = --dv-urgent.
import { fontCss } from "../fonts.js";
import { tokenCss } from "../tokens.js";

export const homeCss = `${fontCss}${tokenCss}
*{box-sizing:border-box}
html,body{margin:0;background:var(--dv-bg);color:var(--dv-text);font-family:var(--vk-font-body);-webkit-font-smoothing:antialiased}
.dvl{position:relative;max-width:560px;margin:0 auto;padding:12px 16px calc(190px + env(safe-area-inset-bottom,0px))}
.dvl a{color:inherit;text-decoration:none}
.dvl a:focus-visible,.dvl button:focus-visible{outline:2px solid var(--dv-text);outline-offset:3px}
.dvl p,.dvl h1,.dvl h2{margin:0}
.dvl-top{display:flex;align-items:center;justify-content:space-between;height:48px;margin-bottom:12px}
.dvl-wm{display:flex;align-items:center;gap:9px;font-weight:800;font-size:19px;letter-spacing:-.02em}
.dvl-pill{height:48px;padding:0 16px;border:0;border-radius:24px;background:var(--dv-surface);box-shadow:var(--dv-shadow);color:var(--dv-text);display:inline-flex;align-items:center;font:inherit;font-weight:600;font-size:14px;cursor:pointer;touch-action:manipulation}
.dvl-draft{display:flex;align-items:center;justify-content:center;min-height:28px;margin:0 0 12px!important;padding:0 14px;border-radius:14px;background:var(--dv-chip);font-size:12px;font-weight:600;line-height:1.3}
.dvl-hero{background:var(--dv-hero);border-radius:32px;padding:26px 20px 22px;text-align:center;box-shadow:var(--dv-shadow)}
.dvl-ring{position:relative;width:210px;height:210px;margin:0 auto 20px}
.dvl-rg{position:absolute;inset:0}
.dvl-bati{position:absolute;left:50%;top:50%;transform:translate(-50%,-46%);overflow:visible}
.dvl .dv-flame,.dvl .dv-glow{transform-box:fill-box;transform-origin:50% 100%}
.dvl .dv-flame{animation:dv-flicker 2.6s ease-in-out infinite}
.dvl .dv-glow{transform-origin:center;animation:dv-breathe 2.6s ease-in-out infinite}
@keyframes dv-flicker{0%,100%{transform:scale(1)}30%{transform:scale(.95,1.06) skewX(-2.5deg)}62%{transform:scale(1.03,.97) skewX(1.8deg)}}
@keyframes dv-breathe{50%{opacity:.28;transform:scale(1.1)}}
@media (prefers-reduced-motion:reduce){.dvl *{animation:none!important;transition:none!important}}
.dvl h1{font-size:32px;font-weight:800;letter-spacing:-.03em;line-height:1.08;margin-bottom:8px;text-wrap:balance}
.dvl-bl{font-size:17px;font-weight:600;color:var(--dv-muted);margin-bottom:12px!important;line-height:1.45}
.dvl-lead{font-size:15px;color:var(--dv-muted);line-height:1.45;margin:0 6px 20px!important}
.dvl-btn{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;min-height:56px;padding:0 16px;border-radius:28px;background:var(--dv-btn);color:var(--dv-btn-ink)!important;font-weight:600;font-size:16.5px;text-align:center;line-height:1.25}
.dvl-ghost{min-height:56px;margin-top:10px;padding:8px 14px;background:transparent;color:var(--dv-text)!important;box-shadow:inset 0 0 0 1.5px var(--dv-line);font-size:15px}
.dvl-caps{font-size:12px;font-weight:700;letter-spacing:.16em;color:var(--dv-muted);text-transform:uppercase;margin:26px 16px 10px!important}
.dvl-grp{background:var(--dv-surface);border-radius:28px;box-shadow:var(--dv-shadow);padding:6px 16px}
.dvl-feat{display:flex;gap:14px;align-items:center;padding:14px 0;border-bottom:1px solid var(--dv-line)}
.dvl-feat:last-child{border:0}
.dvl-ci{width:48px;height:48px;border-radius:50%;background:var(--dv-btn);color:var(--dv-btn-ink);display:grid;place-items:center;flex:none}
.dvl-feat b{display:block;font-size:16px;font-weight:600;line-height:1.25;margin-bottom:3px}
.dvl-feat span span{font-size:13.5px;color:var(--dv-muted);line-height:1.4}
.dvl-not{background:var(--dv-surface);border-radius:28px;box-shadow:var(--dv-shadow);padding:18px;font-size:15.5px;line-height:1.45;font-weight:500}
.dvl-say{display:flex;gap:8px;justify-content:center;align-items:center;font-size:14.5px;font-weight:600;margin:22px 8px 18px!important}
.dvl-rd{flex:none;width:22px;height:22px;border-radius:7px;background:var(--dv-urgent);color:var(--dv-on-urgent);display:grid;place-items:center}
.dvl-chips{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}
.dvl-chip{height:40px;padding:0 14px;border:0;border-radius:20px;background:var(--dv-chip);color:var(--dv-text);display:inline-flex;align-items:center;gap:7px;font:inherit;font-size:13.5px;font-weight:600}
.dvl-chip-btn{min-height:48px;height:48px;cursor:pointer;touch-action:manipulation}
.dvl-foot{font-size:12.5px;color:var(--dv-muted);text-align:center;line-height:1.5;margin:24px 10px 0}
.dvl-foot p{margin:0}
.dvl-links{margin-top:12px!important;display:flex;justify-content:center;flex-wrap:wrap;gap:0 6px}
.dvl-links a{display:inline-flex;align-items:center;min-height:48px;padding:0 8px;color:var(--dv-text);font-weight:600}
.dvl-fade{position:fixed;left:0;right:0;bottom:0;height:170px;pointer-events:none;background:linear-gradient(transparent,var(--dv-bg) 55%)}
.dvl-bar{position:fixed;left:12px;right:12px;bottom:calc(14px + env(safe-area-inset-bottom,0px));max-width:536px;margin:0 auto;height:70px;border-radius:34px;background:var(--dv-dock);border:1px solid var(--dv-line);box-shadow:var(--dv-dock-shadow);padding:6px;display:flex}
.dvl-bar .dvl-btn{height:100%;min-height:0;border-radius:28px;font-size:16px;font-weight:700}
.dvl-hosp{position:fixed;left:50%;bottom:calc(92px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);height:56px;padding:0 22px 0 8px;border-radius:28px;background:var(--dv-urgent);color:var(--dv-on-urgent)!important;display:flex;align-items:center;gap:10px;box-shadow:var(--dv-dock-shadow);white-space:nowrap}
.dvl-hi{width:40px;height:40px;border-radius:50%;background:color-mix(in srgb,var(--dv-on-urgent) 20%,transparent);display:grid;place-items:center}
.dvl-hl{display:flex;flex-direction:column;line-height:1.1;text-align:start}
.dvl-hl b{font-size:15px}
.dvl-hl small{font-size:11.5px;font-weight:600}
@media (max-width:379.98px){.dvl{padding-left:12px;padding-right:12px}.dvl h1{font-size:29px}.dvl-ring{width:184px;height:184px}.dvl-rg{width:184px;height:184px}}
`;
