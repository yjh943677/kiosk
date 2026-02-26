import type { MenuCategory } from "@/engine/types";

export const cafeMenu: MenuCategory[] = [
  {
    id: "coffee",
    label: "커피",
    items: [
      {
        id: "americano",
        categoryId: "coffee",
        name: "아메리카노",
        description: "깔끔하고 진한 에스프레소",
        basePrice: 3500,
        imageEmoji: "☕",
        optionGroups: [
          {
            id: "temperature",
            label: "온도",
            required: true,
            defaultChoiceId: "hot",
            choices: [
              { id: "hot", label: "HOT", extraPrice: 0 },
              { id: "ice", label: "ICE", extraPrice: 0 },
            ],
          },
          {
            id: "size",
            label: "사이즈",
            required: true,
            defaultChoiceId: "m",
            choices: [
              { id: "s", label: "S (소)", extraPrice: 0 },
              { id: "m", label: "M (중)", extraPrice: 500 },
              { id: "l", label: "L (대)", extraPrice: 1000 },
            ],
          },
        ],
      },
      {
        id: "latte",
        categoryId: "coffee",
        name: "카페 라떼",
        description: "부드러운 우유와 에스프레소의 조화",
        basePrice: 4500,
        imageEmoji: "🥛",
        optionGroups: [
          {
            id: "temperature",
            label: "온도",
            required: true,
            defaultChoiceId: "hot",
            choices: [
              { id: "hot", label: "HOT", extraPrice: 0 },
              { id: "ice", label: "ICE", extraPrice: 0 },
            ],
          },
          {
            id: "size",
            label: "사이즈",
            required: true,
            defaultChoiceId: "m",
            choices: [
              { id: "s", label: "S (소)", extraPrice: 0 },
              { id: "m", label: "M (중)", extraPrice: 500 },
              { id: "l", label: "L (대)", extraPrice: 1000 },
            ],
          },
        ],
      },
      {
        id: "cappuccino",
        categoryId: "coffee",
        name: "카푸치노",
        description: "풍성한 우유 거품이 올라간 커피",
        basePrice: 4800,
        imageEmoji: "☕",
        optionGroups: [
          {
            id: "temperature",
            label: "온도",
            required: true,
            defaultChoiceId: "hot",
            choices: [
              { id: "hot", label: "HOT", extraPrice: 0 },
              { id: "ice", label: "ICE", extraPrice: 0 },
            ],
          },
          {
            id: "size",
            label: "사이즈",
            required: true,
            defaultChoiceId: "m",
            choices: [
              { id: "s", label: "S (소)", extraPrice: 0 },
              { id: "m", label: "M (중)", extraPrice: 500 },
              { id: "l", label: "L (대)", extraPrice: 1000 },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "non-coffee",
    label: "논커피",
    items: [
      {
        id: "green-tea-latte",
        categoryId: "non-coffee",
        name: "녹차 라떼",
        description: "향긋한 녹차와 부드러운 우유",
        basePrice: 5000,
        imageEmoji: "🍵",
        optionGroups: [
          {
            id: "temperature",
            label: "온도",
            required: true,
            defaultChoiceId: "hot",
            choices: [
              { id: "hot", label: "HOT", extraPrice: 0 },
              { id: "ice", label: "ICE", extraPrice: 0 },
            ],
          },
          {
            id: "size",
            label: "사이즈",
            required: true,
            defaultChoiceId: "m",
            choices: [
              { id: "s", label: "S (소)", extraPrice: 0 },
              { id: "m", label: "M (중)", extraPrice: 500 },
              { id: "l", label: "L (대)", extraPrice: 1000 },
            ],
          },
        ],
      },
      {
        id: "strawberry-smoothie",
        categoryId: "non-coffee",
        name: "딸기 스무디",
        description: "새콤달콤 딸기로 만든 스무디",
        basePrice: 5500,
        imageEmoji: "🍓",
        optionGroups: [
          {
            id: "size",
            label: "사이즈",
            required: true,
            defaultChoiceId: "m",
            choices: [
              { id: "s", label: "S (소)", extraPrice: 0 },
              { id: "m", label: "M (중)", extraPrice: 500 },
              { id: "l", label: "L (대)", extraPrice: 1000 },
            ],
          },
        ],
      },
    ],
  },
];

/** 카테고리 ID로 카테고리 찾기 */
export function getCafeCategory(categoryId: string): MenuCategory | undefined {
  return cafeMenu.find((c) => c.id === categoryId);
}

/** 메뉴 아이템 ID로 아이템 찾기 */
export function getCafeItem(itemId: string) {
  for (const category of cafeMenu) {
    const item = category.items.find((i) => i.id === itemId);
    if (item) return item;
  }
  return undefined;
}
