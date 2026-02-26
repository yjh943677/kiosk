"use client";

import { useState, useCallback, useRef } from "react";
import { useKiosk } from "@/state/KioskProvider";
import { Actions } from "@/state/actions";
import { cafeMenu } from "@/domain/cafe";
import { restaurantMenu } from "@/domain/restaurant";
import { CardButton } from "@/components/ui/CardButton";

export function SelectCategoryStep() {
  const { state, dispatch } = useKiosk();
  const { mission } = state;

  const menu = state.domain === "cafe" ? cafeMenu : restaurantMenu;

  // 에러 배너 메시지 — 사용자가 직접 닫거나 올바른 카테고리 클릭 시 해제
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // 흔들림 애니메이션 대상 카드 ID — 0.45s 후 자동 초기화
  const [shakingId, setShakingId] = useState<string | null>(null);
  const shakeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const triggerShake = useCallback((categoryId: string) => {
    // 이전 타이머 정리 후 재시작 (연속 클릭 시 애니메이션 재실행)
    if (shakeTimerRef.current) clearTimeout(shakeTimerRef.current);
    setShakingId(categoryId);
    shakeTimerRef.current = setTimeout(() => setShakingId(null), 450);
  }, []);

  const handleCategoryClick = useCallback(
    (categoryId: string) => {
      const constraint = mission?.stepConstraints?.SELECT_CATEGORY;

      if (constraint && !constraint.allowedCategoryIds.includes(categoryId)) {
        // 잘못된 선택: MISCLICK 기록 + 에러 배너 + 카드 흔들림
        dispatch(Actions.misclick());
        setErrorMessage(constraint.errorMessage);
        triggerShake(categoryId);
        return;
      }

      // 올바른 선택: 에러 초기화 후 step 전환
      setErrorMessage(null);
      dispatch(Actions.selectCategory(categoryId));
    },
    [dispatch, mission, triggerShake]
  );

  return (
    <div className="flex flex-col gap-4">
      <p className="text-lg text-gray-600 mb-2">
        어떤 종류의 메뉴를 주문하시겠어요?
      </p>

      {/* 에러 배너 — 올바른 선택 전까지 유지, × 버튼으로 수동 닫기 가능 */}
      {errorMessage && (
        <div
          role="alert"
          aria-live="assertive"
          className="flex items-center gap-3 bg-red-50 border-2 border-red-400
                     rounded-2xl px-5 py-4 shadow-sm"
        >
          <span className="text-2xl flex-shrink-0" aria-hidden="true">⚠️</span>
          <p className="flex-1 text-lg font-semibold text-red-800">
            {errorMessage}
          </p>
          <button
            onClick={() => setErrorMessage(null)}
            className="flex-shrink-0 w-9 h-9 rounded-full flex items-center justify-center
                       text-red-500 hover:bg-red-100 text-xl font-bold transition-colors"
            aria-label="경고 닫기"
            data-cta="true"
          >
            ×
          </button>
        </div>
      )}

      {menu.map((category) => (
        <CardButton
          key={category.id}
          error={shakingId === category.id}
          onClick={() => handleCategoryClick(category.id)}
          accentColor="border-blue-500"
        >
          <span className="text-2xl font-bold text-gray-900">
            {category.label}
          </span>
          <span className="text-base text-gray-500">
            {category.items.length}가지 메뉴
          </span>
        </CardButton>
      ))}
    </div>
  );
}
