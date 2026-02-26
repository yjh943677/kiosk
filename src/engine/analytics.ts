/**
 * 이벤트 로그 분석 / 세션 통계 순수 함수 모음.
 * 외부 의존성 없음.
 */

import type { EventLog, KioskStep } from "@/engine/types";
import { KIOSK_STEP_LABEL } from "@/engine/types";

// ─── 타입 ─────────────────────────────────────────────────────────────────────

export interface StepTimeline {
  step: KioskStep;
  enteredAt: number;
  /** 다음 step 진입 또는 세션 종료까지의 체류 시간(ms) */
  dwellMs: number;
  hesitationCount: number;
  misclickCount: number;
  backCount: number;
}

export interface SessionStats {
  /** 전체 소요 시간 (ms) */
  durationMs: number;
  /** step별 타임라인 */
  stepsTimeline: StepTimeline[];
  /** step별 멈칫 횟수 집계 */
  hesitationByStep: Partial<Record<KioskStep, number>>;
  /** 전체 misclick 횟수 */
  misclicks: number;
  /** 전체 back 횟수 */
  backs: number;
  /** 힌트 표시 횟수 */
  hintsShown: number;
}

// ─── computeSessionStats ──────────────────────────────────────────────────────

/**
 * 이벤트 로그 배열로부터 세션 통계를 계산한다.
 */
export function computeSessionStats(eventLogs: EventLog[]): SessionStats {
  if (eventLogs.length === 0) {
    return {
      durationMs: 0,
      stepsTimeline: [],
      hesitationByStep: {},
      misclicks: 0,
      backs: 0,
      hintsShown: 0,
    };
  }

  const firstTs = eventLogs[0].ts;
  const lastTs = eventLogs[eventLogs.length - 1].ts;
  const durationMs = lastTs - firstTs;

  // step별 집계 맵
  const stepMap = new Map<
    KioskStep,
    { enteredAt: number; hesitation: number; misclick: number; back: number }
  >();

  // STEP_ENTER 이벤트 기준으로 타임라인 구성
  const stepEnterEvents = eventLogs.filter((e) => e.type === "STEP_ENTER");

  for (const e of stepEnterEvents) {
    if (!stepMap.has(e.step)) {
      stepMap.set(e.step, {
        enteredAt: e.ts,
        hesitation: 0,
        misclick: 0,
        back: 0,
      });
    }
  }

  // 각 이벤트를 현재 step에 귀속
  let currentStep: KioskStep = eventLogs[0].step;
  for (const e of eventLogs) {
    if (e.type === "STEP_ENTER") {
      currentStep = e.step;
    }
    const stepData = stepMap.get(currentStep);
    if (!stepData) continue;

    if (e.type === "HINT_SHOWN") stepData.hesitation += 1;
    if (e.type === "MISCLICK") stepData.misclick += 1;
    if (e.type === "STEP_BACK") stepData.back += 1;
  }

  // StepTimeline 배열 생성
  const stepEntries = Array.from(stepMap.entries()).sort(
    ([, a], [, b]) => a.enteredAt - b.enteredAt
  );

  const stepsTimeline: StepTimeline[] = stepEntries.map(
    ([step, data], idx) => {
      const nextEntry = stepEntries[idx + 1];
      const dwellMs = nextEntry
        ? nextEntry[1].enteredAt - data.enteredAt
        : lastTs - data.enteredAt;

      return {
        step,
        enteredAt: data.enteredAt,
        dwellMs: Math.max(0, dwellMs),
        hesitationCount: data.hesitation,
        misclickCount: data.misclick,
        backCount: data.back,
      };
    }
  );

  // hesitationByStep 집계
  const hesitationByStep: Partial<Record<KioskStep, number>> = {};
  for (const tl of stepsTimeline) {
    if (tl.hesitationCount > 0) {
      hesitationByStep[tl.step] = tl.hesitationCount;
    }
  }

  const misclicks = eventLogs.filter((e) => e.type === "MISCLICK").length;
  const backs = eventLogs.filter((e) => e.type === "STEP_BACK").length;
  const hintsShown = eventLogs.filter((e) => e.type === "HINT_SHOWN").length;

  return {
    durationMs,
    stepsTimeline,
    hesitationByStep,
    misclicks,
    backs,
    hintsShown,
  };
}

// ─── summarizeBottlenecks ─────────────────────────────────────────────────────

/**
 * 세션 통계에서 병목/어려움 요약 문구를 생성한다.
 * 학습형 긍정 표현 사용.
 */
export function summarizeBottlenecks(stats: SessionStats): string[] {
  const messages: string[] = [];

  if (stats.stepsTimeline.length === 0) return messages;

  // 멈칫이 가장 많았던 step Top 2
  const hesitationEntries = Object.entries(stats.hesitationByStep) as [
    KioskStep,
    number
  ][];
  hesitationEntries.sort((a, b) => b[1] - a[1]);

  const top2 = hesitationEntries.slice(0, 2);
  for (const [step, count] of top2) {
    const label = KIOSK_STEP_LABEL[step];
    messages.push(
      `'${label}' 단계에서 ${count}번 도움말이 표시됐어요. 다음엔 좀 더 익숙해질 거예요!`
    );
  }

  // 가장 오래 머문 step (DONE 제외)
  const nonDoneTimeline = stats.stepsTimeline.filter(
    (tl) => tl.step !== "DONE"
  );
  if (nonDoneTimeline.length > 0) {
    const longest = nonDoneTimeline.reduce((a, b) =>
      a.dwellMs > b.dwellMs ? a : b
    );
    if (longest.dwellMs > 10000) {
      const label = KIOSK_STEP_LABEL[longest.step];
      messages.push(
        `'${label}' 단계에서 가장 오래 머물렀어요 (${Math.round(longest.dwellMs / 1000)}초). 반복 연습하면 빨라질 거예요!`
      );
    }
  }

  // misclick 많을 때
  if (stats.misclicks >= 3) {
    messages.push(
      `버튼이 아닌 곳을 ${stats.misclicks}번 눌렀어요. 파란색 버튼을 찾아 눌러 보세요!`
    );
  }

  // back 많을 때
  if (stats.backs >= 3) {
    messages.push(
      `뒤로 가기를 ${stats.backs}번 사용했어요. 미션 목표를 먼저 읽으면 도움이 돼요!`
    );
  }

  return messages;
}

// ─── formatDuration ───────────────────────────────────────────────────────────

/** ms → "X분 Y초" 형식 */
export function formatDuration(ms: number): string {
  const totalSec = Math.floor(ms / 1000);
  const min = Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  if (min === 0) return `${sec}초`;
  return `${min}분 ${sec}초`;
}
