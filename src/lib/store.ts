import { useSyncExternalStore } from "react";

export type Finish = "indigo" | "graphite" | "champagne";

type State = { finish: Finish; frozen: boolean };

const initial: State = { finish: "indigo", frozen: false };
let state = initial;
const listeners = new Set<() => void>();

// Mały wspólny stan: DOM (przełączniki) pisze, scena WebGL czyta co klatkę bez re-renderów.
export const store = {
  get: () => state,
  set(patch: Partial<State>) {
    state = { ...state, ...patch };
    listeners.forEach((l) => l());
  },
  subscribe(l: () => void) {
    listeners.add(l);
    return () => {
      listeners.delete(l);
    };
  },
};

export function useAppState<T>(select: (s: State) => T): T {
  return useSyncExternalStore(
    store.subscribe,
    () => select(state),
    () => select(initial),
  );
}

export const FINISHES: Record<
  Finish,
  { label: string; tier: string; price: string; perks: string[]; tint: string; swatch: string }
> = {
  indigo: {
    label: "Indygo",
    tier: "Standard",
    price: "0 zł / mies.",
    perks: ["Karta wielowalutowa", "0,5% zwrotu za zakupy"],
    tint: "#4a50c8",
    swatch: "#3d41b8",
  },
  graphite: {
    label: "Grafit",
    tier: "Plus",
    price: "19 zł / mies.",
    perks: ["1% zwrotu za zakupy", "Ubezpieczenie w podróży"],
    tint: "#80828f",
    swatch: "#4a4c58",
  },
  champagne: {
    label: "Szampan",
    tier: "Premium",
    price: "39 zł / mies.",
    perks: ["2% zwrotu i saloniki", "Osobisty doradca"],
    tint: "#e8c27e",
    swatch: "#e4bc72",
  },
};
