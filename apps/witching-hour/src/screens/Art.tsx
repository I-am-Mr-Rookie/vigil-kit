import { arcPath, DIAL, diamondPath, dialPoint, DOTTED_END_MIN, NIGHT_MIN, type DialMarks } from "../domain/dial.js";
import { GLOW_CENTRE, glowOf } from "../domain/ghost.js";
import { freshIds } from "./util.js";

// The drawings of Witching Hour: the ghost (docs/design/ui-v2/assets/wh/ghost.svg, drawn for Vigil Kit), the dial and the hanging
// mobile (WH-REVISION 4 to 6). Colours are theme variables; the ghost's own colours are fixed in both themes.

/** The ghost, exactly as ghost.svg. `halo` is the candle halo opacity (0.08 + 0.22 x presence). */
export function GhostArt(props: { halo: number; class?: string }) {
  return (
    <svg class={props.class ?? "wh-gh-svg"} viewBox="0 0 150 180" aria-hidden="true" focusable="false">
      <path d="M24 114 C10 114 6 128 11 136" fill="none" stroke="var(--wh-cream)" stroke-width="10" stroke-linecap="round" />
      <path
        d="M22 72 C22 34 46 10 75 10 C104 10 128 34 128 72 L128 152 L117 142 L106 152 L95 142 L84 152 L75 143 L66 152 L55 142 L44 152 L33 142 L22 152 Z"
        fill="var(--wh-cream)"
        stroke="var(--wh-cream)"
        stroke-width="6"
        stroke-linejoin="round"
      />
      <ellipse cx="57" cy="73" rx="6.6" ry="8.2" fill="var(--wh-eye)" />
      <ellipse cx="93" cy="73" rx="6.6" ry="8.2" fill="var(--wh-eye)" />
      <circle cx="59.6" cy="69.6" r="2.4" fill="var(--wh-hl)" />
      <circle cx="95.6" cy="69.6" r="2.4" fill="var(--wh-hl)" />
      <ellipse cx="44" cy="89" rx="8" ry="4.6" fill="var(--wh-cheek)" opacity=".75" />
      <ellipse cx="106" cy="89" rx="8" ry="4.6" fill="var(--wh-cheek)" opacity=".75" />
      <path d="M66 91 Q75 99 84 91" fill="none" stroke="var(--wh-eye)" stroke-width="3.6" stroke-linecap="round" />
      <circle class="wh-candle-halo" cx="133" cy="118" r="17" fill="var(--wh-candle)" style={{ opacity: props.halo.toFixed(3) }} />
      <rect x="126" y="122" width="14" height="22" rx="3" fill="#F6E7B8" />
      <path d="M126 122 C122 122 120 128 123 132" fill="none" stroke="var(--wh-cream)" stroke-width="9" stroke-linecap="round" />
      <g class="wh-flame">
        <path d="M133 104 C137.5 110 139 115 133 120 C127 115 128.5 110 133 104Z" fill="var(--wh-candle)" />
        <path d="M133 111 C135 114 135.5 116.5 133 118.5 C130.5 116.5 131 114 133 111Z" fill="var(--wh-candle-core)" />
      </g>
    </svg>
  );
}

/** The three strings, shapes from assets/wh/mobile-star.svg and mobile-moon.svg. Sizes are scaled by --wh-k (0.8 at 360). */
const STAR = "M12 2.5l2.8 6 6.6.7-4.9 4.5 1.4 6.5L12 16.8l-5.9 3.4 1.4-6.5-4.9-4.5 6.6-.7z";
const MOON = "M20.5 13.2A8.6 8.6 0 1110.8 3.5a6.8 6.8 0 009.7 9.7z";
const STRINGS: ReadonlyArray<{ pos: Record<string, string>; len: number; shape: "star" | "moon"; size: number; opacity: number; delay: number }> = [
  { pos: { left: "22px" }, len: 40, shape: "star", size: 30, opacity: 0.9, delay: 0 },
  { pos: { left: "68px" }, len: 18, shape: "moon", size: 24, opacity: 0.85, delay: 1.3 },
  { pos: { right: "24px" }, len: 46, shape: "star", size: 26, opacity: 0.85, delay: 2.6 },
];

export function Mobile() {
  return (
    <div class="wh-mobile" aria-hidden="true">
      {STRINGS.map((s, i) => (
        <div key={i} class="wh-mob" style={{ ...s.pos, animationDelay: `-${String(s.delay)}s` }}>
          <i style={{ height: `calc(${String(s.len)}px * var(--wh-k))` }} />
          <svg viewBox="0 0 24 24" style={{ width: `calc(${String(s.size)}px * var(--wh-k))`, height: `calc(${String(s.size)}px * var(--wh-k))`, opacity: s.opacity }} focusable="false">
            {s.shape === "star" ? <path d={STAR} fill="var(--wh-mob)" stroke="var(--wh-mob)" stroke-linejoin="round" /> : <path d={MOON} fill="var(--wh-mob)" />}
          </svg>
        </div>
      ))}
    </div>
  );
}

const LABELS: ReadonlyArray<readonly [number, string]> = [
  [0, "8p"],
  [240, "12a"],
  [480, "4a"],
  [720, "8a"],
];

/**
 * The night dial with the ghost in the middle. `presence` drives only the glow behind the ghost (radius and opacity) and the
 * candle halo. `glowA` is read from the theme in CSS (--wh-glow-a). The glow always updates; only its easing is motion.
 */
export function Dial(props: { marks: DialMarks; presence: number; gid: string }) {
  const { marks, presence } = props;
  const R = DIAL.ring;
  const feeding = marks.runningFeed !== null;
  const glow = glowOf(presence, 1, false);
  const fresh = freshIds(`dial:${props.gid}`, [...marks.feeds, ...marks.diapers].map((m) => m.id), marks.now * 60000);
  const [hx1, hy1] = dialPoint(marks.now, R - 30);
  const [hx2, hy2] = dialPoint(marks.now, R);
  return (
    <div class={`wh-dialw${feeding ? " wh-dim" : ""}`}>
      <svg class="wh-dial" viewBox="0 0 320 320" aria-hidden="true" focusable="false">
        <defs>
          <radialGradient id={props.gid}>
            <stop offset="0" stop-color="var(--wh-candle)" stop-opacity=".55" />
            <stop offset=".55" stop-color="var(--wh-candle)" stop-opacity=".14" />
            <stop offset="1" stop-color="var(--wh-candle)" stop-opacity="0" />
          </radialGradient>
        </defs>
        <circle
          class="wh-glow"
          cx={GLOW_CENTRE.x}
          cy={GLOW_CENTRE.y}
          r={glow.radius.toFixed(1)}
          fill={`url(#${props.gid})`}
          style={`r:${glow.radius.toFixed(1)}px;opacity:calc(${glow.opacity.toFixed(3)} * var(--wh-glow-a))`}
        />
        <path d={arcPath(0, NIGHT_MIN, R)} stroke="var(--wh-track)" stroke-width="14" stroke-linecap="round" fill="none" />
        <path d={arcPath(NIGHT_MIN, DOTTED_END_MIN, R)} stroke="var(--wh-ink3)" stroke-width="2" stroke-dasharray="1 8" stroke-linecap="round" fill="none" />
        <g class="wh-evs">
          {marks.sleeps.map((b) => (
            <path key={b.id} d={arcPath(b.from, b.to, R)} stroke="var(--wh-sleep)" stroke-width="14" stroke-linecap="round" fill="none" opacity=".9" />
          ))}
          {marks.feeds.map((m) => {
            const [x, y] = dialPoint(m.at, R);
            return <circle key={m.id} class={`wh-ev${fresh.has(m.id) ? " wh-pop" : ""}`} cx={x.toFixed(1)} cy={y.toFixed(1)} r="8" fill="var(--wh-feed)" stroke="var(--wh-edge)" stroke-width="2" />;
          })}
          {marks.diapers.map((m) => {
            const [x, y] = dialPoint(m.at, R);
            return <path key={m.id} class={`wh-ev${fresh.has(m.id) ? " wh-pop" : ""}`} d={diamondPath(x, y, 9.5)} fill="var(--wh-diaper)" stroke="var(--wh-edge)" stroke-width="2" stroke-linejoin="round" />;
          })}
        </g>
        {marks.runningSleep !== null ? (
          <path class="wh-ev" d={arcPath(marks.runningSleep.from, marks.runningSleep.to + 0.01, R)} stroke="var(--wh-sleep)" stroke-width="14" stroke-linecap="round" fill="none" />
        ) : null}
        {marks.runningFeed !== null ? (
          <path d={arcPath(marks.runningFeed.from, marks.runningFeed.to + 0.01, R)} stroke="var(--wh-feed)" stroke-width="14" stroke-linecap="round" fill="none" />
        ) : null}
        <line x1={hx1.toFixed(1)} y1={hy1.toFixed(1)} x2={hx2.toFixed(1)} y2={hy2.toFixed(1)} stroke="var(--wh-candle)" stroke-width="3" stroke-linecap="round" />
        <circle cx={hx2.toFixed(1)} cy={hy2.toFixed(1)} r="6" fill="var(--wh-candle)" stroke="var(--wh-edge)" stroke-width="2" />
        {LABELS.map(([m, l]) => {
          const [x, y] = dialPoint(m, R + 24);
          return (
            <text key={l} x={x.toFixed(1)} y={(y + 4).toFixed(1)} text-anchor="middle" font-size="12" font-weight="600" fill="var(--wh-muted)" font-family="inherit">
              {l}
            </text>
          );
        })}
      </svg>
      <div class="wh-gh">
        <div class="wh-float">
          <GhostArt halo={glow.halo} />
        </div>
      </div>
    </div>
  );
}
