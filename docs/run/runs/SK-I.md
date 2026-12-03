# SK-I: Core shell fixes
Status: DONE (branch sk-i)
Changed (skeleton/ui): Alerts.tsx (seen non-urgent alert = one-line expandable; urgent never collapses; severity/state change re-expands), Transfer.tsx + styles.ts (vk-col gap 2 units, 48/56 px targets, focus ring on file label), App.tsx (nav.vk-nav grid, vk-tab icon+label, inline SVG, aria-current kept; first-run Start awaits meta write before closing: F4), AppShell.tsx (measures nav/bar/notice heights into CSS vars; .vk-main pads by them), CONTRACT.md note.
Public surface: unchanged, snapshot test passes.
Tests: mount.test.ts (+2: F4 gated write, tab icons/aria-current/bar var), ui.test.ts (+2: seen collapse/expand, urgent and escalation).
Checks: tsc ok, eslint ok, npm test 169/169, build ok (WH 32.0 KB gz, DV 35.7), npm run check ok.
Not done: real-browser 360x640 check (apps must rebuild; WH CSS already restyles nav, tab font 12 px with overflow-wrap). Reduced motion unchanged (global rule). Focus ring on .vk-btn already existed.
Risk: app CSS selectors on .vk-shell>nav .vk-btn still apply; icons add height (min 56 px). Measured vars need ResizeObserver (skipped when absent).
Tools: none beyond local tests.
