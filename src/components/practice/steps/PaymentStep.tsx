"use client";

import { useKiosk } from "@/state/KioskProvider";
import { Actions } from "@/state/actions";
import { BigButton } from "@/components/ui/BigButton";

function formatPrice(price: number): string {
  return price.toLocaleString("ko-KR") + "원";
}

export function PaymentStep() {
  const { state, dispatch } = useKiosk();
  const { cart, adaptation } = state;

  return (
    <div className="flex flex-col gap-6">
      <p className="text-lg text-gray-600">주문 내용을 최종 확인해 주세요</p>

      {/* 주문 요약 */}
      <div className="bg-white border-2 border-gray-200 rounded-2xl p-5 flex flex-col gap-3">
        <h3 className="text-lg font-bold text-gray-700 border-b border-gray-100 pb-3">
          주문 내역
        </h3>
        {cart.items.map((ci) => (
          <div key={ci.id} className="flex justify-between items-center">
            <div>
              <span className="text-lg font-semibold text-gray-900">
                {ci.name}
              </span>
              <span className="text-base text-gray-500 ml-2">
                × {ci.quantity}
              </span>
            </div>
            <span className="text-lg font-bold text-gray-800">
              {formatPrice(ci.totalPrice)}
            </span>
          </div>
        ))}
        <div className="border-t border-gray-200 pt-3 flex justify-between items-center">
          <span className="text-xl font-bold text-gray-900">합계</span>
          <span className="text-2xl font-bold text-blue-700">
            {formatPrice(cart.totalPrice)}
          </span>
        </div>
      </div>

      {/* 안내 */}
      <div className="bg-yellow-50 border-2 border-yellow-200 rounded-2xl p-4 flex items-start gap-3">
        <span className="text-2xl" aria-hidden="true">ℹ️</span>
        <p className="text-base text-yellow-800">
          실제 결제는 되지 않습니다. 연습용 결제입니다.
        </p>
      </div>

      {/* 장바구니로 돌아가기 */}
      <BigButton
        variant="secondary"
        onClick={() => dispatch(Actions.back())}
        fullWidth
      >
        ← 장바구니로 돌아가기
      </BigButton>
    </div>
  );
}
