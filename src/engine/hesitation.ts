"use client";

import { useEffect, useRef } from "react";
import type { KioskStep, HesitationSignal } from "@/engine/types";

interface UseHesitationTimerOptions {
  step: KioskStep;
  lastActionAt: number;
  hasActiveHesitation: boolean;
  phase: "MISSION_SELECT" | "KIOSK";
  /** 난이도별 idle 임계값(ms) — 기본 8000 */
  idleTimeoutMs?: number;
  onHesitation: (signal: HesitationSignal) => void;
}

/**
 * idle 타이머 기반 멈칫 감지 훅.
 * idleTimeoutMs는 난이도 설정에 따라 외부에서 주입(beginner:6s / intermediate:8s / advanced:10s).
 */
export function useHesitationTimer({
  step,
  lastActionAt,
  hasActiveHesitation,
  phase,
  idleTimeoutMs = 8000,
  onHesitation,
}: UseHesitationTimerOptions): void {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (phase !== "KIOSK" || hasActiveHesitation || step === "DONE") {
      if (timerRef.current) clearTimeout(timerRef.current);
      return;
    }

    const elapsed = Date.now() - lastActionAt;
    const remaining = Math.max(0, idleTimeoutMs - elapsed);

    if (timerRef.current) clearTimeout(timerRef.current);

    timerRef.current = setTimeout(() => {
      const signal: HesitationSignal = {
        type: "IDLE_TIMEOUT",
        step,
        detectedAt: Date.now(),
        details: { idleMs: idleTimeoutMs },
      };
      onHesitation(signal);
    }, remaining);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [step, lastActionAt, hasActiveHesitation, phase, idleTimeoutMs, onHesitation]);
}
