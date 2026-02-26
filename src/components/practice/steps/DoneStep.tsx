"use client";

import { useMemo } from "react";
import { useKiosk } from "@/state/KioskProvider";
import { useSettings } from "@/state/SettingsProvider";
import { Actions } from "@/state/actions";
import { BigButton } from "@/components/ui/BigButton";
import {
  computeSessionStats,
  summarizeBottlenecks,
  formatDuration,
} from "@/engine/analytics";
import type { MissionResult } from "@/engine/types";
import { KIOSK_STEP_LABEL } from "@/engine/types";
import { DIFFICULTY_LABEL, DIFFICULTY_IDLE_MS } from "@/state/settingsTypes";

// ─── 포맷 헬퍼 ───────────────────────────────────────────────────────────────

function formatPrice(price: number): string {
  return price.toLocaleString("ko-KR") + "원";
}

// ─── 성공/실패 배지 ───────────────────────────────────────────────────────────

function ResultBadge({ success }: { success: boolean }) {
  return (
    <div
      className={`w-28 h-28 rounded-full flex items-center justify-center mx-auto
        ${success ? "bg-green-100" : "bg-orange-100"}`}
    >
      <span className="text-6xl" aria-hidden="true">
        {success ? "🎉" : "📚"}
      </span>
    </div>
  );
}

// ─── 실패 이유 카드 ───────────────────────────────────────────────────────────

function FailReasonCard({ result }: { result: MissionResult }) {
  if (result.success || result.reasons.length === 0) return null;

  return (
    <div className="bg-orange-50 border-2 border-orange-200 rounded-2xl p-5 w-full">
      <h3 className="text-lg font-bold text-orange-800 mb-3 flex items-center gap-2">
        <span aria-hidden="true">📋</span> 이번에 놓친 부분
      </h3>
      <ul className="flex flex-col gap-2">
        {result.reasons.map((reason, idx) => (
          <li key={idx} className="flex items-start gap-2 text-base text-orange-700">
            <span className="flex-shrink-0 mt-0.5" aria-hidden="true">•</span>
            <span>{reason.message}</span>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-base font-semibold text-orange-800">
        💪 다시 도전하면 분명 성공할 수 있어요!
      </p>
    </div>
  );
}

// ─── 통계 카드 ────────────────────────────────────────────────────────────────

function StatsCard({
  label,
  value,
  emoji,
  subtext,
}: {
  label: string;
  value: string;
  emoji: string;
  subtext?: string;
}) {
  return (
    <div className="bg-white border-2 border-gray-200 rounded-2xl p-4 flex flex-col items-center gap-1 text-center">
      <span className="text-3xl" aria-hidden="true">{emoji}</span>
      <span className="text-2xl font-bold text-gray-900">{value}</span>
      <span className="text-sm font-semibold text-gray-600">{label}</span>
      {subtext && <span className="text-xs text-gray-400">{subtext}</span>}
    </div>
  );
}

// ─── DoneStep ─────────────────────────────────────────────────────────────────

export function DoneStep() {
  const { state, dispatch } = useKiosk();
  const { settings } = useSettings();
  const { cart, mission, missionResult, eventLogs } = state;

  // 세션 통계 계산 (메모이즈)
  const stats = useMemo(() => computeSessionStats(eventLogs), [eventLogs]);
  const bottlenecks = useMemo(() => summarizeBottlenecks(stats), [stats]);

  const isSuccess = missionResult?.success ?? false;

  // 멈칫 Top 2 step
  const hesitationTop2 = Object.entries(stats.hesitationByStep)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 2);

  return (
    <div className="flex flex-col items-center gap-6 py-6 w-full max-w-lg mx-auto">
      {/* ── 결과 아이콘 ── */}
      <ResultBadge success={isSuccess} />

      {/* ── 결과 헤딩 ── */}
      <div className="text-center">
        <h2 className="text-3xl font-bold text-gray-900 mb-2">
          {isSuccess ? "미션 성공!" : "결제 완료!"}
        </h2>
        <p className="text-xl text-gray-600">
          {isSuccess
            ? "완벽하게 주문을 완성했어요 🎊"
            : "결제는 됐어요. 아래에서 결과를 확인해 보세요"}
        </p>
      </div>

      {/* ── 미션 타이틀 + 난이도 배지 ── */}
      {mission && (
        <div
          className={`rounded-2xl px-6 py-4 w-full border-2 ${
            isSuccess
              ? "bg-green-50 border-green-300"
              : "bg-orange-50 border-orange-300"
          }`}
        >
          <div className="flex items-center justify-between mb-1 flex-wrap gap-2">
            <p
              className={`text-sm font-semibold ${
                isSuccess ? "text-green-700" : "text-orange-700"
              }`}
            >
              🎯 미션
            </p>
            {/* 난이도 배지 */}
            <span className="text-xs bg-blue-100 text-blue-800 rounded-full px-3 py-1 font-bold">
              난이도: {DIFFICULTY_LABEL[settings.difficulty]} (임계값 {DIFFICULTY_IDLE_MS[settings.difficulty] / 1000}초)
            </span>
          </div>
          <p
            className={`text-lg font-bold ${
              isSuccess ? "text-green-900" : "text-orange-900"
            }`}
          >
            {mission.title}
          </p>
        </div>
      )}

      {/* ── 실패 이유 ── */}
      {missionResult && <FailReasonCard result={missionResult} />}

      {/* ── 통계 그리드 ── */}
      <div className="w-full">
        <h3 className="text-lg font-bold text-gray-700 mb-3">📊 이번 연습 기록</h3>
        <div className="grid grid-cols-2 gap-3">
          <StatsCard
            emoji="⏱️"
            label="총 소요 시간"
            value={formatDuration(missionResult?.durationMs ?? stats.durationMs)}
          />
          <StatsCard
            emoji="💳"
            label="결제 금액"
            value={formatPrice(cart.totalPrice)}
            subtext="(연습용)"
          />
          <StatsCard
            emoji="💡"
            label="도움말 표시"
            value={`${stats.hintsShown}회`}
          />
          <StatsCard
            emoji="↩️"
            label="뒤로가기"
            value={`${stats.backs}회`}
          />
          {stats.misclicks > 0 && (
            <StatsCard
              emoji="👆"
              label="잘못된 클릭"
              value={`${stats.misclicks}회`}
            />
          )}
        </div>
      </div>

      {/* ── 멈칫 발생 step ── */}
      {hesitationTop2.length > 0 && (
        <div className="w-full bg-blue-50 border-2 border-blue-200 rounded-2xl p-5">
          <h3 className="text-base font-bold text-blue-800 mb-3">
            🔍 도움말이 표시된 단계
          </h3>
          <ul className="flex flex-col gap-2">
            {hesitationTop2.map(([step, count]) => (
              <li key={step} className="flex justify-between items-center">
                <span className="text-base text-blue-700">
                  {KIOSK_STEP_LABEL[step as keyof typeof KIOSK_STEP_LABEL]}
                </span>
                <span className="text-base font-bold text-blue-900">
                  {count}회
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* ── 학습 코멘트 ── */}
      {bottlenecks.length > 0 && (
        <div className="w-full bg-gray-50 border-2 border-gray-200 rounded-2xl p-5">
          <h3 className="text-base font-bold text-gray-700 mb-3">
            📝 다음엔 이렇게 해보세요
          </h3>
          <ul className="flex flex-col gap-2">
            {bottlenecks.map((msg, idx) => (
              <li key={idx} className="flex items-start gap-2 text-sm text-gray-600">
                <span className="flex-shrink-0 mt-0.5" aria-hidden="true">•</span>
                <span>{msg}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* ── 액션 버튼 ── */}
      <div className="w-full flex flex-col gap-3 pt-2">
        {/* 다시 도전 (같은 미션) */}
        <BigButton
          variant="primary"
          fullWidth
          enlarged
          onClick={() => dispatch(Actions.retryMission())}
        >
          🔄 다시 도전하기
        </BigButton>

        {/* 미션 선택으로 */}
        <BigButton
          variant="secondary"
          fullWidth
          onClick={() => dispatch(Actions.reset())}
        >
          📋 미션 선택으로
        </BigButton>
      </div>
    </div>
  );
}
