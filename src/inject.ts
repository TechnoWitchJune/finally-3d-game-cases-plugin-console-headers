// Fallback entry point: this whole file is bundled into dist/inject.js and pushed into Steam's library page through
// the debug port by the plugin's Python part, when the plugin cannot reach the library window itself.
// It runs the same engine inside the page. Game names, collections and playtime are pushed in as plain data.
import { CheckLine, Engine, Provider, Settings, PlayInfo, TemplateIn, loadTemplates, normId, registerTemplates, sanitize } from "./engine";

interface PushedData {
  apps: { k: string; n: string; sc?: number; m?: number; l?: number }[];
  colls: { id: string; n: string; a: string[] }[];
}

let engine: Engine | null = null;
let byKey = new Map<string, { n: string; m: number; l: number; sc: boolean }>();
let byName = new Map<string, string | null>();
let collOf = new Map<string, string[]>();
let collNames = new Map<string, string>();
let collSizes = new Map<string, number>();
let current: Settings = sanitize({});

function setData(d: PushedData | null): void {
  byKey = new Map(); byName = new Map(); collOf = new Map(); collNames = new Map(); collSizes = new Map();
  if (!d) return;
  (d.apps || []).forEach((a) => {
    byKey.set(a.k, { n: a.n, m: a.m || 0, l: a.l || 0, sc: a.sc === 1 });
    const ln = a.n.toLowerCase();
    byName.set(ln, byName.has(ln) ? null : a.k);
  });
  (d.colls || []).forEach((c) => {
    collNames.set(c.id, c.n);
    collSizes.set(c.id, (c.a || []).length);
    (c.a || []).forEach((k) => { const arr = collOf.get(k); if (arr) arr.push(c.id); else collOf.set(k, [c.id]); });
  });
}

/** The screen this window is on, from Steam's own router. This copy runs inside Steam's page, where Decky's
 *  Router is not imported, so the same stores are looked for on the window itself. With none of them there the
 *  engine falls back to the window's address. */
function screenOf(doc: Document): string {
  const w: any = doc.defaultView || window;
  const tries: (() => any)[] = [
    () => w.SteamUIStore.WindowStore.GamepadUIMainWindowInstance.m_history.location.pathname,
    () => w.SteamUIStore.GamepadUIMainWindowInstance.m_history.location.pathname,
    () => w.App.BMainWindowInstance().m_history.location.pathname,
    () => w.Router.WindowStore.GamepadUIMainWindowInstance.m_history.location.pathname,
  ];
  for (const t of tries) {
    try { const v = t(); if (typeof v === "string" && v) return v; } catch (e) { /* try the next one */ }
  }
  return "";
}

const prov: Provider = {
  getDocs: () => [document],
  screen: screenOf,
  appName: (k) => (byKey.get(k) || { n: "" }).n,
  collectionsOf: (k) => collOf.get(k) || [],
  collectionName: (id) => collNames.get(id) || "",
  collectionSize: (id) => collSizes.get(id) || 0,
  resolveId: (cands) => {
    for (const c of cands) { const k = normId(c); if (k && byKey.has(k)) return k; }
    return null;
  },
  byName: (n) => byName.get(n.trim().toLowerCase()) || null,
  playInfo: (k): PlayInfo | null => { const a = byKey.get(k); return a ? { minutes: a.m, last: a.l } : null; },
  isShortcut: (k) => { const a = byKey.get(k); return !!a && a.sc; },
  // This runs inside Steam's own library page, so Steam's app store is usually right here. It is not guaranteed,
  // so every call is guarded; with none of it available the engine still has your custom art to fall back on.
  artUrls: (k) => {
    const out: string[] = [];
    try {
      const st: any = (window as any).appStore;
      if (!st || typeof st.GetAppOverviewByAppID !== "function") return out;
      const o = st.GetAppOverviewByAppID(Number(k)) || st.GetAppOverviewByAppID(Number(k) | 0);
      if (!o) return out;
      const add = (v: any) => { (Array.isArray(v) ? v : [v]).forEach((u: any) => { if (typeof u === "string" && u && out.indexOf(u) < 0) out.push(u); }); };
      try { add(st.GetCustomVerticalCapsuleURLs(o)); } catch (e) { /* ignore */ }
      try { add(st.GetCachedVerticalCapsuleURL(o)); } catch (e) { /* ignore */ }
      try { add(st.GetVerticalCapsuleURLForApp(o)); } catch (e) { /* ignore */ }
    } catch (e) { /* ignore */ }
    return out;
  },
};

const api = {
  start(settings: any, data: PushedData | null): string {
    current = sanitize(settings);
    setData(data);
    if (engine) { engine.update(current); return "updated"; }
    engine = new Engine(current, prov, { owner: "inject" });
    engine.start();
    return "started";
  },
  update(settings: any): string { current = sanitize(settings); if (engine) engine.update(current); return "ok"; },
  setData(data: PushedData): string { setData(data); if (engine) engine.refreshWear(); return "ok"; },
  setTemplates(list: TemplateIn[]): string {
    loadTemplates(document, Array.isArray(list) ? list : []).then((r) => { if (engine) engine.setTemplates(r); else registerTemplates(r); });
    return "loading";
  },
  playInsert(key: string | null): boolean { return engine ? engine.playInsert(key) : false; },
  playEject(key: string | null): boolean { return engine ? engine.playInsert(key, { eject: true }) : false; },
  refresh(): string { if (engine) engine.refreshWear(); return "ok"; },
  stop(): string { if (engine) { engine.stop(); engine = null; } return "stopped"; },
  selfCheck(): CheckLine[] { return engine ? engine.selfCheck() : []; },
  report(): string[] { return engine ? engine.report() : ["not running"]; },
  snapshot(): string { return engine ? engine.snapshot() : ""; },
  errors(): number { return engine ? engine.errors : 0; },
};

(window as any).__sansoCases = api;
