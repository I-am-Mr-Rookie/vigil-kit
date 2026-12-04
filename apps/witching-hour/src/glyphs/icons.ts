// Hand-drawn line icons, 24 by 24, one stroke weight (1.8, round caps and joins). No third-party icons.
// Used as CSS masks, so they take the text colour of the control they sit in.
const S = 'fill="none" stroke="#000" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"';
const F = 'fill="#000"';
const B = 'fill="none" stroke="#000" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"';

export const icons: Readonly<Record<string, string>> = {
  home: `<path ${S} d="M4 10.5 12 4l8 6.5V19a1 1 0 0 1-1 1h-4.5v-5.5h-5V20H5a1 1 0 0 1-1-1z"/>`,
  night: `<path ${S} d="M19.5 14.6A7.5 7.5 0 0 1 9.4 4.5a7.5 7.5 0 1 0 10.1 10.1z"/><path ${S} d="M16 4.5v2M15 5.5h2"/>`,
  medicine: `<g transform="rotate(-45 12 12)"><rect ${S} x="3.5" y="8.25" width="17" height="7.5" rx="3.75"/><path ${S} d="M12 8.25v7.5"/></g>`,
  handoff: `<path ${S} d="M4 8.5h13M14 5.5l3 3-3 3M20 15.5H7M10 12.5l-3 3 3 3"/>`,
  transfer: `<rect ${S} x="6.5" y="3" width="11" height="18" rx="2.5"/><path ${S} d="M12 7.5v7M9.25 11.75 12 14.5l2.75-2.75M10.5 18h3"/>`,
  settings: `<path ${S} d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle ${S} cx="15" cy="7" r="2"/><circle ${S} cx="9" cy="17" r="2"/>`,
  sideLeft: `<circle ${S} cx="12" cy="12" r="8"/><path ${F} d="M12 4a8 8 0 0 0 0 16z"/>`,
  sideRight: `<circle ${S} cx="12" cy="12" r="8"/><path ${F} d="M12 4a8 8 0 0 1 0 16z"/>`,
  bottle: `<path ${S} d="M9.5 3h5M10.5 3v3.2L8.6 8.4A3 3 0 0 0 8 10.2V19a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2v-8.8a3 3 0 0 0-.6-1.8l-1.9-2.2V3M8 13h3M8 16.5h3"/>`,
  drop: `<path ${S} d="M12 3.5c3.2 4 5.5 7 5.5 10.2a5.5 5.5 0 0 1-11 0C6.5 10.5 8.8 7.5 12 3.5z"/>`,
  diaper: `<path ${S} d="M4 7h16v3a8 8 0 0 1-16 0z"/><path ${S} d="M8.5 7v2.5M15.5 7v2.5"/>`,
  sleep: `<path ${S} d="M17 14.8A6.5 6.5 0 0 1 8.2 6a6.5 6.5 0 1 0 8.8 8.8z"/><path ${S} d="M14.5 3.5h4l-4 4h4"/>`,
  swap: `<path ${S} d="M7 7h11l-3-3M17 17H6l3 3"/>`,
  chevron: `<path ${S} d="M9.5 6l6 6-6 6"/>`,
  check: `<path ${B} d="M5 12.5l4.5 4.5L19 7.5"/>`,
  dash: `<path ${B} d="M6 12h12"/>`,
  warn: `<path ${S} d="M12 4l9 16H3zM12 10v4M12 17h.01"/>`,
  copy: `<rect ${S} x="8" y="8" width="12" height="12" rx="3"/><path ${S} d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>`,
  phone: `<path ${S} d="M6.5 4h3l1.5 4-2 1.5a11 11 0 0 0 5.5 5.5l1.5-2 4 1.5v3a2 2 0 0 1-2 2A15.5 15.5 0 0 1 4.5 6a2 2 0 0 1 2-2z"/>`,
  link: `<path ${S} d="M10 14l4-4M8.5 11.5l-2 2a3 3 0 0 0 4.2 4.2l2-2M15.5 12.5l2-2a3 3 0 0 0-4.2-4.2l-2 2"/>`,
  ghost: `<path ${F} fill-rule="evenodd" d="M5 21V11a7 7 0 0 1 14 0v10l-2.5-2-2 2-2.5-2-2.5 2-2-2zM8.6 10.5a1.1 1.1 0 1 0 2.2 0 1.1 1.1 0 1 0-2.2 0zM13.2 10.5a1.1 1.1 0 1 0 2.2 0 1.1 1.1 0 1 0-2.2 0z"/>`,
};

/** CSS `url(...)` for an icon, ready for mask-image. */
export function iconUrl(name: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">${icons[name] ?? ""}</svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}
