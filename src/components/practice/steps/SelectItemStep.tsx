"use client";

import { useKiosk } from "@/state/KioskProvider";
import { Actions } from "@/state/actions";
import { cafeMenu } from "@/domain/cafe";
import { restaurantMenu } from "@/domain/restaurant";
import { CardButton } from "@/components/ui/CardButton";
import { BigButton } from "@/components/ui/BigButton";

function formatPrice(price: number): string {
  return price.toLocaleString("ko-KR") + "원";
}

export function SelectItemStep() {
  const { state, dispatch } = useKiosk();

  const menu = state.domain === "cafe" ? cafeMenu : restaurantMenu;
  const category = menu.find((c) => c.id === state.selectedCategoryId);

  if (!category) return null;

  return (
    <div className="flex flex-col gap-4">
      <p className="text-lg text-gray-600 mb-2">
        <span className="font-bold text-gray-900">{category.label}</span> 메뉴를 선택해 주세요
      </p>

      {category.items.map((item) => (
        <CardButton
          key={item.id}
          selected={state.selectedItemId === item.id}
          onClick={() => dispatch(Actions.selectItem(item.id))}
          accentColor="border-blue-500"
        >
          <div className="flex items-center gap-4 w-full">
            <span className="text-4xl" aria-hidden="true">
              {item.imageEmoji}
            </span>
            <div className="flex-1">
              <div className="text-xl font-bold text-gray-900">{item.name}</div>
              <div className="text-base text-gray-500 mt-0.5">
                {item.description}
              </div>
            </div>
            <div className="text-xl font-bold text-blue-700 flex-shrink-0">
              {formatPrice(item.basePrice)}~
            </div>
          </div>
        </CardButton>
      ))}

      {/* 뒤로가기 */}
      <div className="mt-2">
        <BigButton
          variant="ghost"
          onClick={() => dispatch(Actions.back())}
          className="text-gray-500"
        >
          ← 카테고리로 돌아가기
        </BigButton>
      </div>
    </div>
  );
}
