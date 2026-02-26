/**
 * localStorage 기반 설정 저장/복원 유틸.
 * SSR 환경(서버)에서는 window가 없으므로 typeof window 가드를 사용.
 */

import type { AppSettings } from "@/state/settingsTypes";
import { DEFAULT_SETTINGS } from "@/state/settingsTypes";

const STORAGE_KEY = "kiosk-practice-settings";

export function loadSettings(): AppSettings {
  if (typeof window === "undefined") return DEFAULT_SETTINGS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    // 알 수 없는 키가 들어와도 DEFAULT로 fallback
    return {
      difficulty: parsed.difficulty ?? DEFAULT_SETTINGS.difficulty,
      textScale: parsed.textScale ?? DEFAULT_SETTINGS.textScale,
      highContrast: parsed.highContrast ?? DEFAULT_SETTINGS.highContrast,
      voiceEnabled: parsed.voiceEnabled ?? DEFAULT_SETTINGS.voiceEnabled,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: AppSettings): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // localStorage 접근 불가(시크릿 모드 등) 시 무시
  }
}
