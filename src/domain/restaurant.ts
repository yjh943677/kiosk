import type { MenuCategory } from "@/engine/types";

export const restaurantMenu: MenuCategory[] = [
  {
    id: "burger",
    label: "버거",
    items: [
      {
        id: "bulgogi-burger",
        categoryId: "burger",
        name: "불고기 버거",
        description: "달콤한 불고기 패티가 들어간 인기 버거",
        basePrice: 5500,
        imageEmoji: "🍔",
        optionGroups: [
          {
            id: "meal-type",
            label: "구성",
            required: true,
            defaultChoiceId: "single",
            choices: [
              { id: "single", label: "단품", extraPrice: 0 },
              { id: "set", label: "세트 (음료+사이드)", extraPrice: 2500 },
            ],
          },
        ],
      },
      {
        id: "cheese-burger",
        categoryId: "burger",
        name: "치즈 버거",
        description: "진한 체다 치즈가 듬뿍 들어간 버거",
        basePrice: 6000,
        imageEmoji: "🍔",
        optionGroups: [
          {
            id: "meal-type",
            label: "구성",
            required: true,
            defaultChoiceId: "single",
            choices: [
              { id: "single", label: "단품", extraPrice: 0 },
              { id: "set", label: "세트 (음료+사이드)", extraPrice: 2500 },
            ],
          },
        ],
      },
      {
        id: "shrimp-burger",
        categoryId: "burger",
        name: "새우 버거",
        description: "바삭한 새우 패티와 상큼한 소스",
        basePrice: 6500,
        imageEmoji: "🍤",
        optionGroups: [
          {
            id: "meal-type",
            label: "구성",
            required: true,
            defaultChoiceId: "single",
            choices: [
              { id: "single", label: "단품", extraPrice: 0 },
              { id: "set", label: "세트 (음료+사이드)", extraPrice: 2500 },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "side",
    label: "사이드",
    items: [
      {
        id: "fries",
        categoryId: "side",
        name: "감자튀김",
        description: "바삭하고 짭짤한 감자튀김",
        basePrice: 2000,
        imageEmoji: "🍟",
        optionGroups: [
          {
            id: "size",
            label: "사이즈",
            required: true,
            defaultChoiceId: "regular",
            choices: [
              { id: "regular", label: "레귤러", extraPrice: 0 },
              { id: "large", label: "라지", extraPrice: 700 },
            ],
          },
        ],
      },
      {
        id: "nugget",
        categoryId: "side",
        name: "치킨 너겟",
        description: "바삭한 치킨 너겟 6조각",
        basePrice: 2500,
        imageEmoji: "🍗",
        optionGroups: [
          {
            id: "sauce",
            label: "소스",
            required: true,
            defaultChoiceId: "ketchup",
            choices: [
              { id: "ketchup", label: "케첩", extraPrice: 0 },
              { id: "sweet-chili", label: "스위트 칠리", extraPrice: 0 },
              { id: "bbq", label: "바비큐", extraPrice: 0 },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "drink",
    label: "음료",
    items: [
      {
        id: "cola",
        categoryId: "drink",
        name: "콜라",
        description: "시원하고 청량한 콜라",
        basePrice: 1500,
        imageEmoji: "🥤",
        optionGroups: [
          {
            id: "size",
            label: "사이즈",
            required: true,
            defaultChoiceId: "regular",
            choices: [
              { id: "regular", label: "레귤러", extraPrice: 0 },
              { id: "large", label: "라지", extraPrice: 500 },
            ],
          },
        ],
      },
      {
        id: "cider",
        categoryId: "drink",
        name: "사이다",
        description: "깔끔하고 시원한 사이다",
        basePrice: 1500,
        imageEmoji: "🥤",
        optionGroups: [
          {
            id: "size",
            label: "사이즈",
            required: true,
            defaultChoiceId: "regular",
            choices: [
              { id: "regular", label: "레귤러", extraPrice: 0 },
              { id: "large", label: "라지", extraPrice: 500 },
            ],
          },
        ],
      },
    ],
  },
];

/** 카테고리 ID로 카테고리 찾기 */
export function getRestaurantCategory(
  categoryId: string
): MenuCategory | undefined {
  return restaurantMenu.find((c) => c.id === categoryId);
}

/** 메뉴 아이템 ID로 아이템 찾기 */
export function getRestaurantItem(itemId: string) {
  for (const category of restaurantMenu) {
    const item = category.items.find((i) => i.id === itemId);
    if (item) return item;
  }
  return undefined;
}
