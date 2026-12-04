/** The round category mark (feeds, diapers, sleep) with an ink icon. The colour and the icon both say what it is. */
export type Cat = "feed" | "diaper" | "sleep" | "plain";

export function Ci(props: { cat: Cat; icon: string; size?: number }) {
  return <span class={`wh-ci wh-ci-${props.cat} wh-i-${props.icon}`} style={props.size !== undefined ? { width: `${props.size}px`, height: `${props.size}px` } : undefined} aria-hidden="true" />;
}

/** Category and icon for a logged event type (the Night rows). */
export function markOf(type: string): { cat: Cat; icon: string } {
  switch (type) {
    case "wh.feed_left":
      return { cat: "feed", icon: "sideLeft" };
    case "wh.feed_right":
      return { cat: "feed", icon: "sideRight" };
    case "wh.feed_bottle":
      return { cat: "feed", icon: "bottle" };
    case "wh.feed_end":
      return { cat: "feed", icon: "check" };
    case "wh.diaper_wet":
      return { cat: "diaper", icon: "drop" };
    case "wh.diaper_dirty":
      return { cat: "diaper", icon: "diaper" };
    case "wh.sleep_start":
    case "wh.sleep_end":
      return { cat: "sleep", icon: "sleep" };
    case "core.dose":
      return { cat: "plain", icon: "medicine" };
    default:
      return { cat: "plain", icon: "ghost" };
  }
}
