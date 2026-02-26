"use client";

import {
  createContext,
  useContext,
  useReducer,
  useCallback,
  type ReactNode,
} from "react";
import { kioskReducer, initialKioskState, type KioskState } from "./kioskReducer";
import type { KioskAction } from "./actions";

// ─── Context ──────────────────────────────────────────────────────────────────

interface KioskContextValue {
  state: KioskState;
  dispatch: (action: KioskAction) => void;
}

const KioskContext = createContext<KioskContextValue | null>(null);

// ─── Provider ─────────────────────────────────────────────────────────────────

export function KioskProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(kioskReducer, initialKioskState);

  const safeDispatch = useCallback((action: KioskAction) => {
    dispatch(action);
  }, []);

  return (
    <KioskContext.Provider value={{ state, dispatch: safeDispatch }}>
      {children}
    </KioskContext.Provider>
  );
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useKiosk(): KioskContextValue {
  const ctx = useContext(KioskContext);
  if (!ctx) {
    throw new Error("useKiosk must be used inside KioskProvider");
  }
  return ctx;
}
