/**
 * 데이터 기반 미션 성공 판정 엔진.
 * 함수형 콜백 없이 MissionSuccessRules 데이터만으로 판정한다.
 */

import type {
  CartState,
  KioskStep,
  MissionSuccessRules,
  MissionResult,
  MissionFailReason,
  RequiredItemRule,
} from "@/engine/types";

// ─── 개별 규칙 검사 함수들 ────────────────────────────────────────────────────

/**
 * 필수 아이템 규칙 하나를 검사한다.
 * 장바구니에서 itemId가 일치하고 옵션 조건을 만족하는 항목의 총 수량을 확인.
 */
function checkRequiredItem(
  cart: CartState,
  rule: RequiredItemRule
): MissionFailReason[] {
  const failures: MissionFailReason[] = [];

  // 해당 itemId를 가진 CartItem들 수집
  const matchingItems = cart.items.filter(
    (ci) => ci.menuItemId === rule.itemId
  );

  if (matchingItems.length === 0) {
    failures.push({
      code: "MISSING_ITEM",
      message: `'${rule.itemId}' 메뉴를 담지 않았어요. 다음엔 해당 메뉴를 선택해 보세요.`,
      relatedId: rule.itemId,
    });
    return failures;
  }

  // requiredOptions 검사: 옵션이 정확히 일치하는 항목이 있어야 함
  if (rule.requiredOptions && Object.keys(rule.requiredOptions).length > 0) {
    const hasMatchingOptions = matchingItems.some((ci) =>
      Object.entries(rule.requiredOptions!).every(
        ([groupId, choiceId]) => ci.selectedOptions[groupId] === choiceId
      )
    );

    if (!hasMatchingOptions) {
      const optionDesc = Object.entries(rule.requiredOptions)
        .map(([g, c]) => `${g}=${c}`)
        .join(", ");
      failures.push({
        code: "WRONG_OPTION",
        message: `옵션이 맞지 않아요 (필요: ${optionDesc}). 다음엔 옵션을 다시 확인해 보세요.`,
        relatedId: rule.itemId,
      });
    }
  }

  // allowedOptionValues 검사: 허용 범위 내 옵션인지 확인
  if (
    rule.allowedOptionValues &&
    Object.keys(rule.allowedOptionValues).length > 0
  ) {
    const hasAllowedOptions = matchingItems.some((ci) =>
      Object.entries(rule.allowedOptionValues!).every(([groupId, allowed]) => {
        const chosen = ci.selectedOptions[groupId];
        return !chosen || allowed.includes(chosen);
      })
    );

    if (!hasAllowedOptions) {
      failures.push({
        code: "WRONG_OPTION",
        message: `허용되지 않은 옵션을 선택했어요. 다음엔 안내된 옵션을 선택해 보세요.`,
        relatedId: rule.itemId,
      });
    }
  }

  // 수량 검사: 옵션이 일치하는 항목들의 총 수량
  const totalQty = matchingItems.reduce((sum, ci) => sum + ci.quantity, 0);
  if (totalQty < rule.minQuantity) {
    failures.push({
      code: "INSUFFICIENT_QUANTITY",
      message: `수량이 부족해요 (필요: ${rule.minQuantity}개, 현재: ${totalQty}개). 다음엔 수량을 확인해 보세요.`,
      relatedId: rule.itemId,
    });
  }

  return failures;
}

/**
 * 금지 아이템 검사.
 */
function checkForbiddenItems(
  cart: CartState,
  forbiddenItems: string[]
): MissionFailReason[] {
  return cart.items
    .filter((ci) => forbiddenItems.includes(ci.menuItemId))
    .map((ci) => ({
      code: "FORBIDDEN_ITEM" as const,
      message: `'${ci.name}'은(는) 이 미션에서 담으면 안 돼요. 다음엔 미션 목표를 다시 읽어 보세요.`,
      relatedId: ci.menuItemId,
    }));
}

/**
 * 추가 아이템 초과 검사.
 * requiredItems에 포함되지 않는 아이템이 maxExtraItems를 초과하면 실패.
 */
function checkExtraItems(
  cart: CartState,
  rules: MissionSuccessRules
): MissionFailReason[] {
  const requiredIds = new Set(rules.requiredItems.map((r) => r.itemId));
  const extraItems = cart.items.filter(
    (ci) => !requiredIds.has(ci.menuItemId)
  );
  const extraCount = extraItems.reduce((s, ci) => s + ci.quantity, 0);

  if (extraCount > rules.maxExtraItems) {
    return [
      {
        code: "EXTRA_ITEMS_EXCEEDED",
        message: `미션 목표 외 메뉴를 너무 많이 담았어요 (추가 허용: ${rules.maxExtraItems}개). 다음엔 목표 메뉴만 담아 보세요.`,
      },
    ];
  }
  return [];
}

// ─── 메인 판정 함수 ───────────────────────────────────────────────────────────

/**
 * 미션 성공 여부를 판정한다.
 *
 * @param cart - 현재 장바구니 상태
 * @param rules - 미션 성공 규칙 (순수 데이터)
 * @param currentStep - 현재 도달한 step
 * @param startedAt - 미션 시작 타임스탬프
 * @returns MissionResult
 */
export function evaluateMission(
  cart: CartState,
  rules: MissionSuccessRules,
  currentStep: KioskStep,
  startedAt: number
): MissionResult {
  const completedAt = Date.now();
  const durationMs = completedAt - startedAt;
  const failures: MissionFailReason[] = [];

  // 1. step 도달 여부
  const stepOrder: KioskStep[] = [
    "SELECT_CATEGORY",
    "SELECT_ITEM",
    "CONFIGURE_OPTIONS",
    "CART",
    "PAYMENT",
    "DONE",
  ];
  const requiredIdx = stepOrder.indexOf(rules.mustReachStep);
  const currentIdx = stepOrder.indexOf(currentStep);
  if (currentIdx < requiredIdx) {
    failures.push({
      code: "STEP_NOT_REACHED",
      message: `결제까지 완료하지 않았어요. 다음엔 마지막 단계까지 진행해 보세요.`,
    });
  }

  // 2. 필수 아이템 검사
  for (const rule of rules.requiredItems) {
    failures.push(...checkRequiredItem(cart, rule));
  }

  // 3. 금지 아이템 검사
  if (rules.forbiddenItems && rules.forbiddenItems.length > 0) {
    failures.push(...checkForbiddenItems(cart, rules.forbiddenItems));
  }

  // 4. 추가 아이템 초과 검사
  failures.push(...checkExtraItems(cart, rules));

  return {
    success: failures.length === 0,
    reasons: failures,
    startedAt,
    completedAt,
    durationMs,
  };
}
