// ─── Difficulty ───────────────────────────────────────────────────────────────

export type Difficulty = "beginner" | "intermediate" | "advanced";

export const DIFFICULTY_LABEL: Record<Difficulty, string> = {
  beginner: "초급",
  intermediate: "중급",
  advanced: "고급",
};

export const DIFFICULTY_DESCRIPTION: Record<Difficulty, string> = {
  beginner: "힌트 항상 표시, 6초 후 도움말",
  intermediate: "미션 설정 따름, 8초 후 도움말",
  advanced: "힌트 없음, 10초 후 요청 시만",
};

/** 난이도별 idle 임계값(ms) */
export const DIFFICULTY_IDLE_MS: Record<Difficulty, number> = {
  beginner: 6000,
  intermediate: 8000,
  advanced: 10000,
};

// ─── TextScale ────────────────────────────────────────────────────────────────

export type TextScale = "md" | "lg" | "xl";

export const TEXT_SCALE_LABEL: Record<TextScale, string> = {
  md: "보통",
  lg: "크게",
  xl: "매우 크게",
};

// ─── AppSettings ──────────────────────────────────────────────────────────────

export interface AppSettings {
  difficulty: Difficulty;
  textScale: TextScale;
  highContrast: boolean;
  voiceEnabled: boolean;
}

export const DEFAULT_SETTINGS: AppSettings = {
  difficulty: "beginner",
  textScale: "md",
  highContrast: false,
  voiceEnabled: false,
};
