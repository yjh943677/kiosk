"use client";

import { useEffect, useRef } from "react";
import { useSettings } from "@/state/SettingsProvider";
import {
  DIFFICULTY_LABEL,
  DIFFICULTY_DESCRIPTION,
  TEXT_SCALE_LABEL,
  type Difficulty,
  type TextScale,
} from "@/state/settingsTypes";

// ─── 보조 컴포넌트 ────────────────────────────────────────────────────────────

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="text-base font-bold text-gray-500 uppercase tracking-wide mb-3">
      {children}
    </h3>
  );
}

function SegmentOption<T extends string>({
  value,
  current,
  label,
  sub,
  onClick,
}: {
  value: T;
  current: T;
  label: string;
  sub?: string;
  onClick: (v: T) => void;
}) {
  const isSelected = value === current;
  return (
    <button
      onClick={() => onClick(value)}
      data-cta="true"
      className={[
        "flex-1 flex flex-col items-center gap-1 py-3 px-2 rounded-xl border-2",
        "text-center transition-all duration-100 min-h-[64px]",
        "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-400",
        isSelected
          ? "border-blue-500 bg-blue-50 shadow-sm"
          : "border-gray-200 bg-white hover:border-gray-300",
      ].join(" ")}
      aria-pressed={isSelected}
    >
      <span
        className={`text-base font-bold ${
          isSelected ? "text-blue-700" : "text-gray-700"
        }`}
      >
        {label}
      </span>
      {sub && (
        <span className="text-xs text-gray-400 leading-tight">{sub}</span>
      )}
    </button>
  );
}

function ToggleRow({
  label,
  description,
  checked,
  onChange,
  disabled,
  disabledReason,
}: {
  label: string;
  description?: string;
  checked: boolean;
  onChange: () => void;
  disabled?: boolean;
  disabledReason?: string;
}) {
  return (
    <div
      className={`flex items-center justify-between gap-4 py-3 ${
        disabled ? "opacity-50" : ""
      }`}
    >
      <div className="flex-1">
        <p className="text-base font-semibold text-gray-800">{label}</p>
        {description && (
          <p className="text-sm text-gray-500 mt-0.5">{description}</p>
        )}
        {disabled && disabledReason && (
          <p className="text-xs text-orange-500 mt-0.5">{disabledReason}</p>
        )}
      </div>
      <button
        onClick={onChange}
        disabled={disabled}
        data-cta="true"
        role="switch"
        aria-checked={checked}
        className={[
          "relative w-14 h-8 rounded-full transition-colors duration-200",
          "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-400",
          checked ? "bg-blue-600" : "bg-gray-300",
          disabled ? "cursor-not-allowed" : "cursor-pointer",
        ].join(" ")}
      >
        <span
          className={[
            "absolute top-1 w-6 h-6 bg-white rounded-full shadow transition-transform duration-200",
            checked ? "translate-x-7" : "translate-x-1",
          ].join(" ")}
        />
      </button>
    </div>
  );
}

// ─── SettingsPanel ────────────────────────────────────────────────────────────

interface SettingsPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SettingsPanel({ isOpen, onClose }: SettingsPanelProps) {
  const { settings, dispatch } = useSettings();
  const panelRef = useRef<HTMLDivElement>(null);

  // ESC 키로 닫기
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [isOpen, onClose]);

  // 포커스 트랩
  useEffect(() => {
    if (isOpen) {
      panelRef.current?.focus();
    }
  }, [isOpen]);

  // 음성 지원 여부 확인
  const isSpeechSupported =
    typeof window !== "undefined" && "speechSynthesis" in window;

  if (!isOpen) return null;

  const difficulties: Difficulty[] = ["beginner", "intermediate", "advanced"];
  const textScales: TextScale[] = ["md", "lg", "xl"];

  return (
    <>
      {/* 오버레이 */}
      <div
        className="fixed inset-0 bg-black/40 z-40"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* 패널 */}
      <div
        ref={panelRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label="설정"
        className="fixed inset-x-0 bottom-0 z-50 bg-white rounded-t-3xl shadow-2xl
                   max-h-[90vh] overflow-y-auto outline-none
                   md:inset-auto md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2
                   md:w-full md:max-w-lg md:rounded-3xl md:max-h-[85vh]"
      >
        {/* 핸들 바 (모바일) */}
        <div className="flex justify-center pt-3 pb-1 md:hidden">
          <div className="w-10 h-1.5 bg-gray-300 rounded-full" />
        </div>

        {/* 헤더 */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-2xl font-bold text-gray-900">⚙️ 설정</h2>
          <button
            onClick={onClose}
            data-cta="true"
            className="w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200
                       flex items-center justify-center text-xl text-gray-600
                       transition-colors"
            aria-label="설정 닫기"
          >
            ×
          </button>
        </div>

        <div className="px-6 py-5 flex flex-col gap-7">
          {/* ── 난이도 ── */}
          <section>
            <SectionTitle>🎯 난이도</SectionTitle>
            <div className="flex gap-2">
              {difficulties.map((d) => (
                <SegmentOption
                  key={d}
                  value={d}
                  current={settings.difficulty}
                  label={DIFFICULTY_LABEL[d]}
                  sub={DIFFICULTY_DESCRIPTION[d]}
                  onClick={(v) =>
                    dispatch({ type: "SET_DIFFICULTY", difficulty: v })
                  }
                />
              ))}
            </div>
            <p className="text-sm text-gray-500 mt-3 leading-relaxed">
              {settings.difficulty === "beginner" &&
                "힌트가 항상 표시되고, 6초 후 자동으로 도움말이 나타납니다."}
              {settings.difficulty === "intermediate" &&
                "미션 설정에 따라 힌트가 표시되고, 8초 후 도움말이 나타납니다."}
              {settings.difficulty === "advanced" &&
                "힌트가 표시되지 않으며, 10초 후 도움말 버튼을 눌러야 합니다."}
            </p>
          </section>

          {/* ── 글자 크기 ── */}
          <section>
            <SectionTitle>🔤 글자 크기</SectionTitle>
            <div className="flex gap-2">
              {textScales.map((s) => (
                <SegmentOption
                  key={s}
                  value={s}
                  current={settings.textScale}
                  label={TEXT_SCALE_LABEL[s]}
                  onClick={(v) =>
                    dispatch({ type: "SET_TEXT_SCALE", textScale: v })
                  }
                />
              ))}
            </div>
          </section>

          {/* ── 접근성 ── */}
          <section>
            <SectionTitle>♿ 접근성</SectionTitle>
            <div className="divide-y divide-gray-100">
              <ToggleRow
                label="고대비 모드"
                description="텍스트와 버튼의 색상 대비를 높입니다"
                checked={settings.highContrast}
                onChange={() => dispatch({ type: "TOGGLE_HIGH_CONTRAST" })}
              />
              <ToggleRow
                label="음성 안내"
                description="단계 진입 및 도움말을 음성으로 읽어줍니다"
                checked={settings.voiceEnabled}
                onChange={() => dispatch({ type: "TOGGLE_VOICE" })}
                disabled={!isSpeechSupported}
                disabledReason={
                  !isSpeechSupported
                    ? "이 브라우저는 음성 안내를 지원하지 않습니다"
                    : undefined
                }
              />
            </div>
          </section>

          {/* ── 현재 설정 요약 ── */}
          <section className="bg-gray-50 rounded-2xl p-4 border border-gray-200">
            <p className="text-sm font-semibold text-gray-600 mb-2">현재 설정</p>
            <div className="flex flex-wrap gap-2">
              <span className="text-sm bg-blue-100 text-blue-800 rounded-full px-3 py-1 font-medium">
                {DIFFICULTY_LABEL[settings.difficulty]}
              </span>
              <span className="text-sm bg-gray-200 text-gray-700 rounded-full px-3 py-1 font-medium">
                글자 {TEXT_SCALE_LABEL[settings.textScale]}
              </span>
              {settings.highContrast && (
                <span className="text-sm bg-gray-900 text-white rounded-full px-3 py-1 font-medium">
                  고대비
                </span>
              )}
              {settings.voiceEnabled && (
                <span className="text-sm bg-green-100 text-green-800 rounded-full px-3 py-1 font-medium">
                  음성 ON
                </span>
              )}
            </div>
          </section>

          {/* 닫기 버튼 */}
          <button
            onClick={onClose}
            data-cta="true"
            className="w-full py-4 rounded-2xl bg-blue-600 text-white text-xl font-bold
                       hover:bg-blue-700 active:bg-blue-800 transition-colors min-h-[56px]"
          >
            확인
          </button>
        </div>
      </div>
    </>
  );
}
