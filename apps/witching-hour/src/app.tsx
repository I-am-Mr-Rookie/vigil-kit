import {
  createVigil,
  deviceIdSource,
  makeFormatter,
  makeTranslator,
  openIdbStore,
  SystemClock,
  type Alert,
  type EventStore,
  type Vigil,
  type WatchSnapshot,
} from "@vigil/core";
import { AlertStack, AppShell, FirstRun, mountApp, WhyView, withCore } from "@vigil/core/ui";
import { render } from "preact";
import { useEffect, useState } from "preact/hooks";
import { config } from "./config.js";
import { screens } from "./screens/index.js";

const FIRST_RUN_KEY = "wh.firstRunDone";
const DEVICE_KEY = "wh.device";
const COUNTER_KEY = "wh.counter";

// App-level inputs, kept here because the core inputs are plain styles (no pure white, theme variables only).
const appCss = `.wh-input{display:block;width:100%;min-height:48px;margin-top:6px;padding:0 12px;border-radius:var(--vk-radius);border:2px solid var(--vk-border);background:var(--vk-bg);color:var(--vk-text);font:inherit}
.wh-input:focus-visible{outline:3px solid var(--vk-focus);outline-offset:2px}`;

/** shortcut: device id and counter live in localStorage; clearing site data restarts the counter, ids stay unique via the device id. */
function ids(clock: typeof SystemClock) {
  let device = localStorage.getItem(DEVICE_KEY);
  if (device === null) {
    device = crypto.randomUUID().slice(0, 8);
    localStorage.setItem(DEVICE_KEY, device);
  }
  return deviceIdSource(device, clock, {
    next: () => {
      const n = Number(localStorage.getItem(COUNTER_KEY) ?? "0") + 1;
      localStorage.setItem(COUNTER_KEY, String(n));
      return n;
    },
  });
}

function Root(props: { vigil: Vigil; store: EventStore; first: boolean; watchId: WatchSnapshot["watch"]["id"] }) {
  const { vigil, store } = props;
  const t = makeTranslator("en", withCore(config.catalogs), () => undefined);
  const fmt = makeFormatter("en", "western", t);
  const [snap, setSnap] = useState<WatchSnapshot | null>(null);
  const [first, setFirst] = useState(props.first);
  const [why, setWhy] = useState<Alert | null>(null);
  useEffect(() => vigil.watch$(props.watchId, setSnap), [vigil, props.watchId]);
  if (snap === null) return <AppShell config={config} t={t} />;
  const ctx = { vigil, snapshot: snap, t, fmt, lang: "en" as const };
  const alerts = snap.eval.alerts;
  return (
    <AppShell
      config={config}
      t={t}
      banner={
        <AlertStack
          alerts={alerts}
          t={t}
          onAck={(a) => void vigil.acknowledge(props.watchId, a.id)}
          onWhy={setWhy}
        />
      }
    >
      {first ? (
        <FirstRun
          config={config.firstRun}
          t={t}
          onStart={() => {
            setFirst(false);
            void store.setMeta(FIRST_RUN_KEY, true);
          }}
        />
      ) : why !== null ? (
        <WhyView alert={alerts.find((a) => a.id === why.id) ?? why} t={t} onBack={() => setWhy(null)} />
      ) : (
        screens.home(ctx)
      )}
    </AppShell>
  );
}

export async function start(root: HTMLElement): Promise<void> {
  await mountApp(config, root);
  const style = root.ownerDocument.createElement("style");
  style.textContent = appCss;
  root.ownerDocument.head.appendChild(style);
  const store = await openIdbStore(config.appId, config.migrations);
  const vigil = await createVigil({ config, store, clock: SystemClock, ids: ids(SystemClock) });
  const existing = (await vigil.watches())[0];
  const watch = existing ?? (await vigil.createWatch("Baby"));
  const first = (await store.getMeta<boolean>(FIRST_RUN_KEY)) !== true;
  render(<Root vigil={vigil} store={store} first={first} watchId={watch.id} />, root);
}
