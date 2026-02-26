import type { AppSettings, Difficulty, TextScale } from "./settingsTypes";
import { DEFAULT_SETTINGS } from "./settingsTypes";
import { saveSettings } from "@/engine/settingsStorage";

// ─── Actions ──────────────────────────────────────────────────────────────────

export type SettingsAction =
  | { type: "SET_DIFFICULTY"; difficulty: Difficulty }
  | { type: "SET_TEXT_SCALE"; textScale: TextScale }
  | { type: "TOGGLE_HIGH_CONTRAST" }
  | { type: "TOGGLE_VOICE" }
  | { type: "LOAD_SAVED"; settings: AppSettings };

// ─── Reducer ──────────────────────────────────────────────────────────────────

export function settingsReducer(
  state: AppSettings,
  action: SettingsAction
): AppSettings {
  let next: AppSettings;

  switch (action.type) {
    case "SET_DIFFICULTY":
      next = { ...state, difficulty: action.difficulty };
      break;
    case "SET_TEXT_SCALE":
      next = { ...state, textScale: action.textScale };
      break;
    case "TOGGLE_HIGH_CONTRAST":
      next = { ...state, highContrast: !state.highContrast };
      break;
    case "TOGGLE_VOICE":
      next = { ...state, voiceEnabled: !state.voiceEnabled };
      break;
    case "LOAD_SAVED":
      return action.settings; // 저장 불필요
    default:
      return state;
  }

  // 변경 시 localStorage에 즉시 저장
  saveSettings(next);
  return next;
}

export { DEFAULT_SETTINGS };
