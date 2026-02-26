"use client";

import {
  createContext,
  useContext,
  useReducer,
  useEffect,
  useCallback,
  type ReactNode,
} from "react";
import { settingsReducer } from "./settingsReducer";
import { DEFAULT_SETTINGS } from "./settingsTypes";
import { loadSettings } from "@/engine/settingsStorage";
import type { AppSettings } from "./settingsTypes";
import type { SettingsAction } from "./settingsReducer";

// ─── Context ──────────────────────────────────────────────────────────────────

interface SettingsContextValue {
  settings: AppSettings;
  dispatch: (action: SettingsAction) => void;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

// ─── Provider ─────────────────────────────────────────────────────────────────

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, dispatch] = useReducer(settingsReducer, DEFAULT_SETTINGS);

  // 클라이언트 마운트 후 localStorage에서 복원
  useEffect(() => {
    const saved = loadSettings();
    dispatch({ type: "LOAD_SAVED", settings: saved });
  }, []);

  const safeDispatch = useCallback((action: SettingsAction) => {
    dispatch(action);
  }, []);

  return (
    <SettingsContext.Provider value={{ settings, dispatch: safeDispatch }}>
      {children}
    </SettingsContext.Provider>
  );
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useSettings(): SettingsContextValue {
  const ctx = useContext(SettingsContext);
  if (!ctx) {
    throw new Error("useSettings must be used inside SettingsProvider");
  }
  return ctx;
}
