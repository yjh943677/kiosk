import type { Mission } from "@/engine/types";

export const restaurantMissions: Mission[] = [
  {
    id: "restaurant-mission-1",
    domain: "restaurant",
    title: "불고기버거 세트 주문하기",
    description:
      "불고기버거를 세트 구성으로 선택하고 결제까지 완료해 보세요.",
    hintPolicy: "onHesitation",
    goal: {
      description: "불고기버거 세트 1개 결제",
      targetItemId: "bulgogi-burger",
      targetOptions: { "meal-type": "set" },
      targetQuantity: 1,
    },
    stepHints: {
      SELECT_CATEGORY: "버거 카테고리를 선택해 주세요",
      SELECT_ITEM: "불고기 버거를 찾아 선택해 주세요",
      CONFIGURE_OPTIONS: "구성에서 '세트(음료+사이드)'를 선택해 주세요",
      CART: "장바구니를 확인하고 결제하기를 눌러 주세요",
      PAYMENT: "결제 완료 버튼을 눌러 주세요",
    },
    stepConstraints: {
      SELECT_CATEGORY: {
        allowedCategoryIds: ["burger"],
        errorMessage: "이 미션에서는 '버거' 카테고리를 선택해야 합니다",
      },
    },
    successRules: {
      requiredItems: [
        {
          itemId: "bulgogi-burger",
          minQuantity: 1,
          requiredOptions: { "meal-type": "set" },
        },
      ],
      maxExtraItems: 0,
      mustReachStep: "DONE",
    },
  },
  {
    id: "restaurant-mission-2",
    domain: "restaurant",
    title: "치즈버거 단품 + 콜라 주문하기",
    description:
      "치즈버거 단품과 콜라를 각각 장바구니에 담고 결제해 보세요.",
    hintPolicy: "onHesitation",
    goal: {
      description: "치즈버거 단품 + 콜라 결제",
      targetItemId: "cheese-burger",
      targetOptions: { "meal-type": "single" },
      targetQuantity: 1,
    },
    stepHints: {
      SELECT_CATEGORY: "버거 또는 음료 카테고리를 선택해 주세요",
      SELECT_ITEM: "치즈 버거를 찾아 선택해 주세요",
      CONFIGURE_OPTIONS: "구성에서 '단품'을 선택하고 장바구니에 담아 주세요",
      CART: "콜라도 추가로 담으려면 '메뉴 더 담기'를 눌러 주세요",
      PAYMENT: "결제 완료 버튼을 눌러 주세요",
    },
    stepConstraints: {
      SELECT_CATEGORY: {
        allowedCategoryIds: ["burger", "drink"],
        errorMessage: "이 미션에서는 '버거' 또는 '음료' 카테고리만 선택할 수 있습니다",
      },
    },
    successRules: {
      requiredItems: [
        {
          itemId: "cheese-burger",
          minQuantity: 1,
          requiredOptions: { "meal-type": "single" },
        },
        {
          itemId: "cola",
          minQuantity: 1,
          // 사이즈는 무관
        },
      ],
      maxExtraItems: 0,
      mustReachStep: "DONE",
    },
  },
  {
    id: "restaurant-mission-3",
    domain: "restaurant",
    title: "너겟 바비큐 소스로 주문하기",
    description:
      "치킨 너겟의 소스를 바비큐로 변경하고 결제까지 완료해 보세요.",
    hintPolicy: "always",
    goal: {
      description: "치킨 너겟 (바비큐 소스) 결제",
      targetItemId: "nugget",
      targetOptions: { sauce: "bbq" },
      targetQuantity: 1,
    },
    stepHints: {
      SELECT_CATEGORY: "사이드 카테고리를 선택해 주세요",
      SELECT_ITEM: "치킨 너겟을 찾아 선택해 주세요",
      CONFIGURE_OPTIONS: "소스에서 '바비큐'를 선택해 주세요",
      CART: "장바구니를 확인하고 결제하기를 눌러 주세요",
      PAYMENT: "결제 완료 버튼을 눌러 주세요",
    },
    stepConstraints: {
      SELECT_CATEGORY: {
        allowedCategoryIds: ["side"],
        errorMessage: "이 미션에서는 '사이드' 카테고리를 선택해야 합니다",
      },
    },
    successRules: {
      requiredItems: [
        {
          itemId: "nugget",
          minQuantity: 1,
          requiredOptions: { sauce: "bbq" },
        },
      ],
      maxExtraItems: 0,
      mustReachStep: "DONE",
    },
  },
];
