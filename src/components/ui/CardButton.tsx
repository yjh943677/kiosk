"use client";

import type { ReactNode, ButtonHTMLAttributes } from "react";
import { useSettings } from "@/state/SettingsProvider";

interface CardButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  selected?: boolean;
  /** 잘못된 선택 시 에러 상태 — 빨간 테두리 + 흔들림 애니메이션 */
  error?: boolean;
  accentColor?: string;
}

export function CardButton({
  children,
  selected = false,
  error = false,
  accentColor = "border-blue-500",
  className = "",
  disabled,
  ...rest
}: CardButtonProps) {
  let highContrast = false;
  try {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    const { settings } = useSettings();
    highContrast = settings.highContrast;
  } catch {
    // Provider 없음 → 기본값
  }

  const base = [
    "flex flex-col items-start gap-2 w-full rounded-2xl border-2 p-5",
    "text-left font-medium transition-all duration-150",
    "active:scale-[0.97] select-none",
    "focus-visible:outline-none focus-visible:ring-4",
    highContrast ? "focus-visible:ring-black" : "focus-visible:ring-blue-400",
    // 에러 상태: 빨간 테두리 + shake 애니메이션
    error
      ? "border-red-500 bg-red-50 animate-shake"
      : selected
      ? highContrast
        ? "border-black bg-gray-100 shadow-md"
        : `${accentColor} bg-blue-50 shadow-md`
      : highContrast
      ? "border-black bg-white hover:bg-gray-50"
      : "border-gray-200 bg-white hover:border-gray-400 hover:shadow-sm",
    disabled ? "opacity-40 cursor-not-allowed" : "cursor-pointer",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <button className={base} disabled={disabled} data-cta="true" {...rest}>
      {children}
    </button>
  );
}
