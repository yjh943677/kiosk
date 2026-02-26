"use client";

import { useState } from "react";
import Link from "next/link";
import { SettingsPanel } from "@/components/settings/SettingsPanel";
import { useSettings } from "@/state/SettingsProvider";
import { DIFFICULTY_LABEL } from "@/state/settingsTypes";

const DOMAIN_CARDS = [
  {
    href: "/practice/cafe",
    emoji: "☕",
    title: "카페 연습",
    subtitle: "커피숍 키오스크",
    description: "아메리카노, 라떼 등\n음료를 직접 주문해 보세요",
    bgColor: "bg-amber-50",
    borderColor: "border-amber-400",
    textColor: "text-amber-800",
  },
  {
    href: "/practice/restaurant",
    emoji: "🍔",
    title: "음식점 연습",
    subtitle: "패스트푸드 키오스크",
    description: "버거, 사이드, 음료를\n직접 주문해 보세요",
    bgColor: "bg-red-50",
    borderColor: "border-red-400",
    textColor: "text-red-800",
  },
] as const;

export default function HomePage() {
  const [settingsOpen, setSettingsOpen] = useState(false);
  const { settings } = useSettings();

  return (
    <main className="min-h-screen flex flex-col items-center justify-start bg-gray-50 px-4 py-10">
      {/* ── 상단 설정 버튼 ── */}
      <div className="w-full max-w-2xl flex justify-end mb-2">
        <button
          onClick={() => setSettingsOpen(true)}
          data-cta="true"
          className="flex items-center gap-2 px-4 py-2 rounded-xl
                     bg-white border-2 border-gray-200 hover:border-gray-400
                     text-gray-600 hover:text-gray-900 font-semibold
                     transition-colors min-h-[44px] shadow-sm"
          aria-label="설정 열기"
        >
          <span aria-hidden="true">⚙️</span>
          <span className="text-base">설정</span>
          {/* 현재 난이도 배지 */}
          <span className="text-sm bg-blue-100 text-blue-700 rounded-full px-2 py-0.5 font-bold">
            {DIFFICULTY_LABEL[settings.difficulty]}
          </span>
        </button>
      </div>

      {/* ── 헤더 ── */}
      <header className="w-full max-w-2xl text-center mb-10">
        <div className="text-5xl mb-4">🖥️</div>
        <h1 className="text-4xl font-bold text-gray-900 mb-3 leading-tight">
          키오스크 연습
        </h1>
        <p className="text-xl text-gray-600 leading-relaxed">
          실제 키오스크처럼 연습해 보세요.
          <br />
          천천히, 틀려도 괜찮아요!
        </p>
      </header>

      {/* ── 도메인 선택 카드 ── */}
      <section className="w-full max-w-2xl flex flex-col gap-5">
        {DOMAIN_CARDS.map((card) => (
          <Link
            key={card.href}
            href={card.href}
            className={`
              flex items-center gap-6 p-7 rounded-2xl border-2
              ${card.bgColor} ${card.borderColor}
              shadow-md hover:shadow-lg
              active:scale-[0.98]
              transition-all duration-150
              cursor-pointer
              no-underline
            `}
          >
            <span className="text-6xl flex-shrink-0 select-none" aria-hidden="true">
              {card.emoji}
            </span>
            <div className="flex flex-col gap-1">
              <span className={`text-3xl font-bold ${card.textColor}`}>
                {card.title}
              </span>
              <span className="text-lg text-gray-500 font-medium">
                {card.subtitle}
              </span>
              <span className="text-base text-gray-600 whitespace-pre-line leading-relaxed mt-1">
                {card.description}
              </span>
            </div>
            <span className={`ml-auto text-3xl ${card.textColor} flex-shrink-0`} aria-hidden="true">
              ›
            </span>
          </Link>
        ))}
      </section>

      {/* ── 이용 안내 ── */}
      <section className="w-full max-w-2xl mt-8">
        <div className="bg-blue-50 border-2 border-blue-200 rounded-2xl p-6 flex items-start gap-4">
          <span className="text-4xl flex-shrink-0" aria-hidden="true">💡</span>
          <div>
            <h2 className="text-xl font-bold text-blue-900 mb-2">이용 안내</h2>
            <ul className="text-base text-blue-800 space-y-1 leading-relaxed list-none">
              <li>• 미션을 읽고 차근차근 따라해 보세요</li>
              <li>• 막히면 화면에 도움말이 나타납니다</li>
              <li>• 뒤로 가기로 언제든 다시 시작할 수 있어요</li>
              <li>• 실제 결제는 되지 않으니 안심하세요</li>
            </ul>
          </div>
        </div>
      </section>

      {/* ── 현재 설정 요약 ── */}
      <section className="w-full max-w-2xl mt-4">
        <div className="bg-white border border-gray-200 rounded-2xl px-5 py-3
                        flex items-center gap-3 flex-wrap">
          <span className="text-sm text-gray-500 font-medium">현재 설정:</span>
          <span className="text-sm bg-blue-100 text-blue-800 rounded-full px-3 py-1 font-semibold">
            난이도: {DIFFICULTY_LABEL[settings.difficulty]}
          </span>
          {settings.highContrast && (
            <span className="text-sm bg-gray-900 text-white rounded-full px-3 py-1 font-semibold">
              고대비
            </span>
          )}
          {settings.voiceEnabled && (
            <span className="text-sm bg-green-100 text-green-800 rounded-full px-3 py-1 font-semibold">
              음성 ON
            </span>
          )}
          <button
            onClick={() => setSettingsOpen(true)}
            data-cta="true"
            className="text-sm text-blue-600 hover:text-blue-800 font-semibold
                       underline underline-offset-2 min-h-[32px]"
          >
            변경하기
          </button>
        </div>
      </section>

      {/* ── 푸터 ── */}
      <footer className="mt-12 text-sm text-gray-400 text-center">
        <p>키오스크 연습 서비스 — 연습용 앱입니다</p>
      </footer>

      {/* ── 설정 패널 ── */}
      <SettingsPanel isOpen={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </main>
  );
}
