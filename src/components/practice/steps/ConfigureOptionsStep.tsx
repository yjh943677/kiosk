"use client";

import { useKiosk } from "@/state/KioskProvider";
import { Actions } from "@/state/actions";
import { cafeMenu } from "@/domain/cafe";
import { restaurantMenu } from "@/domain/restaurant";
import { BigButton } from "@/components/ui/BigButton";
import type { OptionGroup } from "@/engine/types";

function formatPrice(price: number): string {
  return price.toLocaleString("ko-KR") + "원";
}

function OptionGroupSelector({
  group,
  selectedChoiceId,
  onSelect,
}: {
  group: OptionGroup;
  selectedChoiceId: string;
  onSelect: (choiceId: string) => void;
}) {
  return (
    <div className="flex flex-col gap-3">
      <h3 className="text-lg font-bold text-gray-800">{group.label}</h3>
      <div className="flex flex-wrap gap-3">
        {group.choices.map((choice) => {
          const isSelected = selectedChoiceId === choice.id;
          return (
            <button
              key={choice.id}
              data-cta="true"
              onClick={() => onSelect(choice.id)}
              className={[
                "px-6 py-3 rounded-xl border-2 text-lg font-semibold",
                "transition-all duration-100 active:scale-95 min-h-[52px]",
                "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-400",
                isSelected
                  ? "bg-blue-600 border-blue-600 text-white shadow-md"
                  : "bg-white border-gray-300 text-gray-700 hover:border-blue-400",
              ].join(" ")}
              aria-pressed={isSelected}
            >
              {choice.label}
              {choice.extraPrice > 0 && (
                <span className="ml-1 text-sm opacity-80">
                  (+{formatPrice(choice.extraPrice)})
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function ConfigureOptionsStep() {
  const { state, dispatch } = useKiosk();

  const menu = state.domain === "cafe" ? cafeMenu : restaurantMenu;
  let item = null;
  for (const cat of menu) {
    const found = cat.items.find((i) => i.id === state.selectedItemId);
    if (found) { item = found; break; }
  }

  if (!item) return null;

  // 현재 선택 기준 총 가격 계산
  const extraPrice = item.optionGroups.reduce((sum, group) => {
    const choiceId = state.selectedOptions[group.id] ?? group.defaultChoiceId;
    const choice = group.choices.find((c) => c.id === choiceId);
    return sum + (choice?.extraPrice ?? 0);
  }, 0);
  const totalPrice = item.basePrice + extraPrice;

  return (
    <div className="flex flex-col gap-6">
      {/* 선택 아이템 요약 */}
      <div className="flex items-center gap-4 bg-gray-50 rounded-2xl p-4 border border-gray-200">
        <span className="text-5xl" aria-hidden="true">{item.imageEmoji}</span>
        <div>
          <div className="text-2xl font-bold text-gray-900">{item.name}</div>
          <div className="text-lg text-blue-700 font-semibold mt-1">
            {formatPrice(totalPrice)}
          </div>
        </div>
      </div>

      {/* 옵션 그룹들 */}
      {item.optionGroups.map((group) => (
        <OptionGroupSelector
          key={group.id}
          group={group}
          selectedChoiceId={
            state.selectedOptions[group.id] ?? group.defaultChoiceId
          }
          onSelect={(choiceId) =>
            dispatch(Actions.setOption(group.id, choiceId))
          }
        />
      ))}

      {/* 뒤로가기 */}
      <BigButton
        variant="ghost"
        onClick={() => dispatch(Actions.back())}
        className="text-gray-500"
      >
        ← 메뉴로 돌아가기
      </BigButton>
    </div>
  );
}
