"use client";

import { useKiosk } from "@/state/KioskProvider";
import { Actions } from "@/state/actions";
import { BigButton } from "@/components/ui/BigButton";

function formatPrice(price: number): string {
  return price.toLocaleString("ko-KR") + "원";
}

/** 선택 옵션을 읽기 쉬운 문자열로 변환 */
function formatOptions(opts: Record<string, string>): string {
  return Object.values(opts).join(" / ");
}

export function CartStep() {
  const { state, dispatch } = useKiosk();
  const { cart, adaptation } = state;

  const isEmpty = cart.items.length === 0;

  return (
    <div className="flex flex-col gap-5">
      <p className="text-lg text-gray-600">담은 메뉴를 확인해 주세요</p>

      {isEmpty ? (
        <div className="flex flex-col items-center gap-4 py-12 text-gray-400">
          <span className="text-6xl" aria-hidden="true">🛒</span>
          <p className="text-xl">장바구니가 비어 있어요</p>
          <BigButton
            variant="secondary"
            onClick={() => dispatch(Actions.back())}
          >
            메뉴 담으러 가기
          </BigButton>
        </div>
      ) : (
        <>
          {/* 장바구니 아이템 목록 */}
          <ul className="flex flex-col gap-3">
            {cart.items.map((ci) => (
              <li
                key={ci.id}
                className="bg-white border-2 border-gray-200 rounded-2xl p-4 flex flex-col gap-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <div className="text-xl font-bold text-gray-900">
                      {ci.name}
                    </div>
                    {Object.keys(ci.selectedOptions).length > 0 && (
                      <div className="text-base text-gray-500 mt-0.5">
                        {formatOptions(ci.selectedOptions)}
                      </div>
                    )}
                    <div className="text-lg font-semibold text-blue-700 mt-1">
                      {formatPrice(ci.unitPrice)} × {ci.quantity} ={" "}
                      {formatPrice(ci.totalPrice)}
                    </div>
                  </div>

                  {/* 삭제 버튼 */}
                  <button
                    onClick={() => dispatch(Actions.removeCartItem(ci.id))}
                    className="flex-shrink-0 w-10 h-10 rounded-full bg-red-100 text-red-600
                               hover:bg-red-200 active:bg-red-300 flex items-center justify-center
                               text-xl font-bold transition-colors"
                    aria-label={`${ci.name} 삭제`}
                    data-cta="true"
                  >
                    ×
                  </button>
                </div>

                {/* 수량 조절 */}
                <div className="flex items-center gap-4">
                  <span className="text-base text-gray-600 font-medium">수량</span>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() =>
                        dispatch(
                          Actions.updateCartQuantity(ci.id, ci.quantity - 1)
                        )
                      }
                      disabled={ci.quantity <= 1}
                      className="w-12 h-12 rounded-xl border-2 border-gray-300 text-2xl font-bold
                                 text-gray-700 hover:bg-gray-100 active:bg-gray-200
                                 disabled:opacity-30 disabled:cursor-not-allowed
                                 flex items-center justify-center transition-colors"
                      aria-label="수량 줄이기"
                      data-cta="true"
                    >
                      −
                    </button>
                    <span className="text-2xl font-bold text-gray-900 w-8 text-center">
                      {ci.quantity}
                    </span>
                    <button
                      onClick={() =>
                        dispatch(
                          Actions.updateCartQuantity(ci.id, ci.quantity + 1)
                        )
                      }
                      className="w-12 h-12 rounded-xl border-2 border-gray-300 text-2xl font-bold
                                 text-gray-700 hover:bg-gray-100 active:bg-gray-200
                                 flex items-center justify-center transition-colors"
                      aria-label="수량 늘리기"
                      data-cta="true"
                    >
                      +
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          {/* 합계 */}
          <div className="bg-gray-50 rounded-2xl border-2 border-gray-200 p-5 flex justify-between items-center">
            <span className="text-xl font-bold text-gray-700">
              총 {cart.totalQuantity}개
            </span>
            <span className="text-2xl font-bold text-blue-700">
              {formatPrice(cart.totalPrice)}
            </span>
          </div>

          {/* 더 담기 */}
          <BigButton
            variant="secondary"
            onClick={() => dispatch(Actions.back())}
            fullWidth
          >
            + 메뉴 더 담기
          </BigButton>
        </>
      )}
    </div>
  );
}
