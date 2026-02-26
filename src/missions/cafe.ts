import type { Mission } from "@/engine/types";

export const cafeMissions: Mission[] = [
  {
    id: "cafe-mission-1",
    domain: "cafe",
    title: "아이스 아메리카노 M 주문하기",
    description:
      "아이스 아메리카노를 M 사이즈로 선택하고 결제까지 완료해 보세요.",
    hintPolicy: "onHesitation",
    goal: {
      description: "아이스 아메리카노 M 사이즈 1잔 결제",
      targetItemId: "americano",
      targetOptions: { temperature: "ice", size: "m" },
      targetQuantity: 1,
    },
    stepHints: {
      SELECT_CATEGORY: "커피 카테고리를 선택해 주세요",
      SELECT_ITEM: "아메리카노를 찾아 선택해 주세요",
      CONFIGURE_OPTIONS: "온도는 ICE, 사이즈는 M을 선택해 주세요",
      CART: "장바구니를 확인하고 결제하기를 눌러 주세요",
      PAYMENT: "결제 완료 버튼을 눌러 주세요",
    },
    stepConstraints: {
      SELECT_CATEGORY: {
        allowedCategoryIds: ["coffee"],
        errorMessage: "이 미션에서는 '커피' 카테고리를 선택해야 합니다",
      },
    },
    successRules: {
      requiredItems: [
        {
          itemId: "americano",
          minQuantity: 1,
          requiredOptions: { temperature: "ice", size: "m" },
        },
      ],
      maxExtraItems: 0,
      mustReachStep: "DONE",
    },
  },
  {
    id: "cafe-mission-2",
    domain: "cafe",
    title: "카페 라떼 L 사이즈로 주문하기",
    description:
      "카페 라떼를 L 사이즈로 선택하고 결제까지 완료해 보세요.",
    hintPolicy: "onHesitation",
    goal: {
      description: "카페 라떼 L 사이즈 1잔 결제",
      targetItemId: "latte",
      targetOptions: { size: "l" },
      targetQuantity: 1,
    },
    stepHints: {
      SELECT_CATEGORY: "커피 카테고리를 선택해 주세요",
      SELECT_ITEM: "카페 라떼를 찾아 선택해 주세요",
      CONFIGURE_OPTIONS: "사이즈를 L(대)로 선택해 주세요",
      CART: "장바구니를 확인하고 결제하기를 눌러 주세요",
      PAYMENT: "결제 완료 버튼을 눌러 주세요",
    },
    stepConstraints: {
      SELECT_CATEGORY: {
        allowedCategoryIds: ["coffee"],
        errorMessage: "이 미션에서는 '커피' 카테고리를 선택해야 합니다",
      },
    },
    successRules: {
      requiredItems: [
        {
          itemId: "latte",
          minQuantity: 1,
          requiredOptions: { size: "l" },
        },
      ],
      maxExtraItems: 0,
      mustReachStep: "DONE",
    },
  },
  {
    id: "cafe-mission-3",
    domain: "cafe",
    title: "아메리카노 2잔 주문하기",
    description:
      "아메리카노를 장바구니에 담은 후 수량을 2로 변경하고 결제해 보세요.",
    hintPolicy: "always",
    goal: {
      description: "아메리카노 2잔 결제",
      targetItemId: "americano",
      targetQuantity: 2,
    },
    stepHints: {
      SELECT_CATEGORY: "커피 카테고리를 선택해 주세요",
      SELECT_ITEM: "아메리카노를 찾아 선택해 주세요",
      CONFIGURE_OPTIONS: "원하는 옵션을 선택하고 장바구니에 담아 주세요",
      CART: "수량 + 버튼을 눌러 2개로 만든 뒤 결제하기를 눌러 주세요",
      PAYMENT: "결제 완료 버튼을 눌러 주세요",
    },
    stepConstraints: {
      SELECT_CATEGORY: {
        allowedCategoryIds: ["coffee"],
        errorMessage: "이 미션에서는 '커피' 카테고리를 선택해야 합니다",
      },
    },
    successRules: {
      requiredItems: [
        {
          itemId: "americano",
          minQuantity: 2,
          // 온도/사이즈는 무관 — requiredOptions 없음
        },
      ],
      maxExtraItems: 0,
      mustReachStep: "DONE",
    },
  },
];
