"use client";

import Link from "next/link";
import type { DomainType, Mission } from "@/engine/types";
import { useKiosk } from "@/state/KioskProvider";
import { Actions } from "@/state/actions";
import { BigButton } from "@/components/ui/BigButton";

const HINT_POLICY_LABEL: Record<Mission["hintPolicy"], string> = {
  always: "항상 힌트 표시",
  onHesitation: "막힐 때 힌트",
  onRequest: "요청 시 힌트",
};

const DOMAIN_META: Record<
  DomainType,
  { label: string; emoji: string; accentBg: string; accentBorder: string; accentText: string; btnBg: string }
> = {
  cafe: {
    label: "카페",
    emoji: "☕",
    accentBg: "bg-amber-50",
    accentBorder: "border-amber-400",
    accentText: "text-amber-800",
    btnBg: "bg-amber-500 hover:bg-amber-600",
  },
  restaurant: {
    label: "음식점",
    emoji: "🍔",
    accentBg: "bg-red-50",
    accentBorder: "border-red-400",
    accentText: "text-red-800",
    btnBg: "bg-red-500 hover:bg-red-600",
  },
};

interface MissionPickerProps {
  domain: DomainType;
  missions: Mission[];
}

export function MissionPicker({ domain, missions }: MissionPickerProps) {
  const { dispatch } = useKiosk();
  const meta = DOMAIN_META[domain];

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8">
      <div className="max-w-2xl mx-auto">
        {/* 뒤로가기 */}
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-gray-500 hover:text-gray-800
                     text-lg mb-6 transition-colors min-h-[44px]"
        >
          ← 홈으로
        </Link>

        {/* 헤더 */}
        <header className="flex items-center gap-4 mb-8">
          <span className="text-5xl" aria-hidden="true">{meta.emoji}</span>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              {meta.label} 키오스크 연습
            </h1>
            <p className="text-lg text-gray-500 mt-1">
              미션을 선택하고 연습을 시작해 보세요
            </p>
          </div>
        </header>

        {/* 미션 목록 */}
        <section className="flex flex-col gap-5">
          <h2 className="text-xl font-semibold text-gray-700">
            📋 미션 목록 ({missions.length}개)
          </h2>

          {missions.map((mission, index) => (
            <div
              key={mission.id}
              className={`flex flex-col gap-3 p-6 rounded-2xl border-2
                ${meta.accentBg} ${meta.accentBorder} shadow-sm`}
            >
              {/* 번호 + 제목 */}
              <div className="flex items-center gap-3">
                <span
                  className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center
                    justify-center text-lg font-bold text-white ${meta.btnBg}`}
                >
                  {index + 1}
                </span>
                <h3 className={`text-xl font-bold ${meta.accentText}`}>
                  {mission.title}
                </h3>
              </div>

              {/* 설명 */}
              <p className="text-base text-gray-700 leading-relaxed">
                {mission.description}
              </p>

              {/* 목표 */}
              <div className="bg-white/70 rounded-xl px-4 py-3 border border-gray-200">
                <span className="text-sm font-semibold text-gray-500 block mb-1">
                  🎯 목표
                </span>
                <span className="text-base text-gray-800">
                  {mission.goal.description}
                </span>
              </div>

              {/* 힌트 정책 배지 */}
              <span className="self-start text-xs bg-white/80 border border-gray-200
                               text-gray-500 rounded-full px-3 py-1">
                💡 {HINT_POLICY_LABEL[mission.hintPolicy]}
              </span>

              {/* 시작 버튼 */}
              <button
                onClick={() => dispatch(Actions.startMission(domain, mission))}
                className={`mt-2 w-full py-4 rounded-xl text-xl font-bold text-white
                  transition-all duration-150 active:scale-[0.98] shadow-md
                  ${meta.btnBg} min-h-[56px]`}
                data-cta="true"
              >
                연습 시작하기 →
              </button>
            </div>
          ))}
        </section>

        {/* 안내 */}
        <div className="mt-8 bg-blue-50 border-2 border-blue-200 rounded-2xl p-5
                        flex items-start gap-3">
          <span className="text-3xl flex-shrink-0" aria-hidden="true">ℹ️</span>
          <div>
            <p className="text-base text-blue-800 font-semibold mb-1">연습 안내</p>
            <p className="text-sm text-blue-700 leading-relaxed">
              미션을 읽고 화면의 안내를 따라 주문을 완성해 보세요.
              막히면 자동으로 도움말이 나타납니다.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
