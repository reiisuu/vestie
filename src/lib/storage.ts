import { isSimState, type Recap, type SimState } from "./simulate.ts";

export const SIM_KEY = "vestie:sim:v1";
export const RECAP_KEY = "vestie:recap:v1";

export type KeyValueStore = Pick<Storage, "getItem" | "setItem" | "removeItem">;

export interface SavedRecap extends Recap {
  savedAt: string;
}

/** Reading `localStorage` can throw when storage is blocked, so access goes through here. */
function browserStore(): KeyValueStore | null {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

export function loadSim(fallback: SimState, store: KeyValueStore | null = browserStore()): SimState {
  if (!store) return fallback;
  try {
    const raw = store.getItem(SIM_KEY);
    if (raw === null) return fallback;
    const parsed: unknown = JSON.parse(raw);
    return isSimState(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown, store: KeyValueStore | null): boolean {
  if (!store) return false;
  try {
    store.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function saveSim(state: SimState, store: KeyValueStore | null = browserStore()): boolean {
  return write(SIM_KEY, state, store);
}

export function saveRecap(recap: Recap, store: KeyValueStore | null = browserStore()): boolean {
  const saved: SavedRecap = { ...recap, savedAt: new Date().toISOString() };
  return write(RECAP_KEY, saved, store);
}
