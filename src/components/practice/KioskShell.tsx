"use client";

import { useCallback, useState, useEffect, useRef, type MouseEvent } from "react";
import { useKiosk } from "@/state/KioskProvider";
import { useSettings } from "@/state/SettingsProvider";
import { Actions } from "@/state/actions";
import { useHesitationTimer } from "@/engine/hesitation";
import { useSpeech } from "@/engine/speech";
import { KIOSK_STEP_ORDER, KIOSK_STEP_LABEL } from "@/engine/types";
import { DIFFICULTY_IDLE_MS } from "@/state/settingsTypes";
import type { HesitationSignal, KioskStep } from "@/engine/types";
import { BigButton } from "@/components/ui/BigButton";

import { SelectCategoryStep } from "./steps/SelectCategoryStep";
import { SelectItemStep } from "./steps/SelectItemStep";
import { ConfigureOptionsStep } from "./steps/ConfigureOptionsStep";
import { CartStep } from "./steps/CartStep";
import { PaymentStep } from "./steps/PaymentStep";
import { DoneStep } from "./steps/DoneStep";

const HINT_AUTO_HIDE_MS = 10000;

// ─── Step 진행 바 ─────────────────────────────────────────────────────────────

function StepProgressBar({ currentStep }: { currentStep: KioskStep }) {
  const steps = KIOSK_STEP_ORDER.filter((s) => s !== "DONE");
  const currentIdx = KIOSK_STEP_ORDER.indexOf(currentStep);

  return (
    <div className="flex items-center gap-1" role="progressbar" aria-label="진행 단계">
      {steps.map((step, idx) => {
        const isDone = idx < currentIdx;
        const isCurrent = idx === currentIdx;
        return (
          <div key={step} className="flex items-center gap-1">
            <div
              className={[
                "flex items-center justify-center rounded-full text-sm font-bold transition-all",
                isCurrent
                  ? "w-8 h-8 bg-blue-600 text-white shadow-md"
                  : isDone
                  ? "w-7 h-7 bg-green-500 text-white"
                  : "w-7 h-7 bg-gray-200 text-gray-500",
              ].join(" ")}
              aria-current={isCurrent ? "step" : undefined}
            >
              {isDone ? "✓" : idx + 1}
            </div>
            {idx < steps.length - 1 && (
              <div
                className={`h-1 w-6 rounded-full transition-all ${
                  isDone ? "bg-green-400" : "bg-gray-200"
                }`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

// ─── 힌트 배너 ────────────────────────────────────────────────────────────────

function HintBanner({
  message,
  onDismiss,
}: {
  message: string;
  onDismiss: () => void;
}) {
  return (
    <div
      className="flex items-center gap-3 bg-yellow-50 border-2 border-yellow-400
                 rounded-2xl px-5 py-4 shadow-md"
      role="alert"
      aria-live="polite"
    >
      <span className="text-2xl flex-shrink-0" aria-hidden="true">💡</span>
      <p className="flex-1 text-lg font-semibold text-yellow-900">{message}</p>
      <button
        onClick={onDismiss}
        className="flex-shrink-0 text-yellow-600 hover:text-yellow-800 text-2xl font-bold
                   w-9 h-9 flex items-center justify-center rounded-full hover:bg-yellow-100"
        aria-label="안내 닫기"
        data-cta="true"
      >
        ×
      </button>
    </div>
  );
}

// ─── CTA 하단 영역 ────────────────────────────────────────────────────────────

function StickyCtaArea() {
  const { state, dispatch } = useKiosk();
  const { settings } = useSettings();
  const { step, cart, adaptation } = state;
  const { difficulty } = settings;

  // advanced: banner만 허용, highlight/enlarge 비활성
  const isHighlighted =
    difficulty !== "advanced" && adaptation.highlightCTA;
  const isEnlarged =
    difficulty === "beginner" && adaptation.enlargeCTA;

  if (step === "DONE") return null;

  if (step === "CONFIGURE_OPTIONS") {
    return (
      <div className="p-4 bg-white border-t-2 border-gray-100 shadow-[0_-4px_12px_rgba(0,0,0,0.06)]">
        <BigButton
          variant="primary"
          fullWidth
          enlarged={isEnlarged}
          highlighted={isHighlighted}
          onClick={() => dispatch(Actions.addToCart())}
        >
          🛒 장바구니 담기
        </BigButton>
      </div>
    );
  }

  if (step === "CART" && cart.items.length > 0) {
    return (
      <div className="p-4 bg-white border-t-2 border-gray-100 shadow-[0_-4px_12px_rgba(0,0,0,0.06)]">
        <BigButton
          variant="primary"
          fullWidth
          enlarged={isEnlarged}
          highlighted={isHighlighted}
          onClick={() => dispatch(Actions.enterStep("PAYMENT"))}
        >
          💳 결제하기 ({cart.totalPrice.toLocaleString("ko-KR")}원)
        </BigButton>
      </div>
    );
  }

  if (step === "PAYMENT") {
    return (
      <div className="p-4 bg-white border-t-2 border-gray-100 shadow-[0_-4px_12px_rgba(0,0,0,0.06)]">
        <BigButton
          variant="primary"
          fullWidth
          enlarged={isEnlarged}
          highlighted={isHighlighted}
          onClick={() => dispatch(Actions.pay())}
          className="bg-green-600 hover:bg-green-700 active:bg-green-800"
        >
          ✅ 결제 완료
        </BigButton>
      </div>
    );
  }

  return null;
}

// ─── Step 컨텐츠 라우터 ───────────────────────────────────────────────────────

function StepContent({ step }: { step: KioskStep }) {
  switch (step) {
    case "SELECT_CATEGORY": return <SelectCategoryStep />;
    case "SELECT_ITEM":     return <SelectItemStep />;
    case "CONFIGURE_OPTIONS": return <ConfigureOptionsStep />;
    case "CART":            return <CartStep />;
    case "PAYMENT":         return <PaymentStep />;
    case "DONE":            return <DoneStep />;
    default:                return null;
  }
}

// ─── KioskShell ───────────────────────────────────────────────────────────────

export function KioskShell() {
  const { state, dispatch } = useKiosk();
  const { settings } = useSettings();
  const {
    step,
    mission,
    adaptation,
    activeHesitation,
    phase,
    lastActionAt,
    hintVisible,
  } = state;
  const { difficulty, voiceEnabled } = settings;

  const { speak, cancel } = useSpeech(voiceEnabled);
  // step 진입 음성 안내 — 중복 방지용 ref
  const lastSpokenStep = useRef<KioskStep | null>(null);

  // step 진입 시 음성 안내
  useEffect(() => {
    if (!voiceEnabled || step === lastSpokenStep.current || step === "DONE") return;
    lastSpokenStep.current = step;
    speak(`현재 단계는 ${KIOSK_STEP_LABEL[step]}입니다`);
  }, [step, voiceEnabled, speak]);

  // 힌트 배너 표시 시 음성 안내
  const prevBannerMsg = useRef<string>("");
  useEffect(() => {
    if (!voiceEnabled) return;
    if (
      adaptation.showNextStepBanner &&
      adaptation.bannerMessage &&
      adaptation.bannerMessage !== prevBannerMsg.current
    ) {
      prevBannerMsg.current = adaptation.bannerMessage;
      speak(adaptation.bannerMessage);
    }
  }, [adaptation.showNextStepBanner, adaptation.bannerMessage, voiceEnabled, speak]);

  // phase 변경 시 음성 취소
  useEffect(() => {
    if (phase !== "KIOSK") cancel();
  }, [phase, cancel]);

  // onRequest 정책: 10초 후 힌트 자동 숨김
  useEffect(() => {
    if (!hintVisible) return;
    const timer = setTimeout(() => {
      dispatch(Actions.clearAdaptation());
    }, HINT_AUTO_HIDE_MS);
    return () => clearTimeout(timer);
  }, [hintVisible, dispatch]);

  // ── 난이도별 힌트 정책 결정 ──────────────────────────────────────────────────
  // beginner: 항상 힌트(always처럼), advanced: onRequest만
  const effectiveHintPolicy =
    difficulty === "beginner"
      ? "always"
      : difficulty === "advanced"
      ? "onRequest"
      : (mission?.hintPolicy ?? "onHesitation");

  // 멈칫 감지 콜백
  const handleHesitation = useCallback(
    (signal: HesitationSignal) => {
      // advanced: 자동 힌트 금지
      if (effectiveHintPolicy === "onRequest") return;
      dispatch(Actions.detectHesitation(signal));
    },
    [dispatch, effectiveHintPolicy]
  );

  // 난이도별 idle 임계값
  const idleTimeoutMs = DIFFICULTY_IDLE_MS[difficulty];

  useHesitationTimer({
    step,
    lastActionAt,
    hasActiveHesitation: !!activeHesitation,
    phase,
    idleTimeoutMs,
    onHesitation: handleHesitation,
  });

  // 배경 클릭 → misclick
  const handleBackgroundClick = useCallback(
    (e: MouseEvent<HTMLDivElement>) => {
      const target = e.target as HTMLElement;
      if (target.closest("[data-cta='true']")) return;
      dispatch(Actions.misclick());
    },
    [dispatch]
  );

  if (phase !== "KIOSK") return null;

  // 배너 표시 여부
  const showBanner =
    adaptation.showNextStepBanner && !!adaptation.bannerMessage && step !== "DONE";

  // 도움말 버튼: advanced 또는 onRequest 정책일 때 표시
  const showHelpButton =
    step !== "DONE" &&
    effectiveHintPolicy === "onRequest" &&
    !hintVisible;

  // intermediate: banner + highlight만 (enlarge 없음)
  // advanced: banner만 (highlight/enlarge 없음)
  // beginner: 모두 허용

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      {/* ── 상단 헤더 ── */}
      <header className="bg-white border-b-2 border-gray-100 px-4 py-4 shadow-sm sticky top-0 z-20">
        <div className="max-w-2xl mx-auto flex flex-col gap-3">
          {mission && (
            <div className="flex items-start gap-3">
              <span className="text-2xl flex-shrink-0" aria-hidden="true">🎯</span>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-blue-600 uppercase tracking-wide">
                  미션
                </p>
                <p className="text-lg font-bold text-gray-900 leading-snug truncate">
                  {mission.title}
                </p>
                <p className="text-sm text-gray-500 mt-0.5">
                  {mission.goal.description}
                </p>
              </div>

              {/* 도움말 버튼 */}
              {showHelpButton && (
                <button
                  onClick={() => dispatch(Actions.showHint())}
                  className="flex-shrink-0 flex flex-col items-center gap-0.5
                             bg-blue-50 hover:bg-blue-100 active:bg-blue-200
                             border-2 border-blue-200 rounded-xl px-3 py-2
                             transition-colors min-h-[52px] min-w-[52px]"
                  aria-label="도움말 보기"
                  data-cta="true"
                >
                  <span className="text-2xl" aria-hidden="true">❓</span>
                  <span className="text-xs font-semibold text-blue-700">도움말</span>
                </button>
              )}
            </div>
          )}

          <div className="flex items-center justify-between">
            <StepProgressBar currentStep={step} />
            <span className="text-base font-semibold text-gray-600">
              {KIOSK_STEP_LABEL[step]}
            </span>
          </div>
        </div>
      </header>

      {/* ── 힌트 배너 ── */}
      {showBanner && (
        <div className="max-w-2xl mx-auto w-full px-4 pt-4">
          <HintBanner
            message={adaptation.bannerMessage}
            onDismiss={() => dispatch(Actions.clearAdaptation())}
          />
        </div>
      )}

      {/* ── 본문 ── */}
      <main
        className="flex-1 max-w-2xl mx-auto w-full px-4 py-6 pb-32"
        onClick={handleBackgroundClick}
      >
        <StepContent step={step} />
      </main>

      {/* ── 하단 CTA ── */}
      <div className="sticky bottom-0 z-10 max-w-2xl mx-auto w-full">
        <StickyCtaArea />
      </div>
    </div>
  );
}
