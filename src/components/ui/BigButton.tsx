"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";
import { useSettings } from "@/state/SettingsProvider";

interface BigButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  variant?: "primary" | "secondary" | "danger" | "ghost";
  highlighted?: boolean;
  enlarged?: boolean;
  fullWidth?: boolean;
}

// 일반 모드 variant 클래스
const VARIANT_CLASSES: Record<NonNullable<BigButtonProps["variant"]>, string> = {
  primary:
    "bg-blue-600 text-white hover:bg-blue-700 active:bg-blue-800 shadow-md",
  secondary:
    "bg-gray-100 text-gray-800 border-2 border-gray-300 hover:bg-gray-200 active:bg-gray-300",
  danger:
    "bg-red-500 text-white hover:bg-red-600 active:bg-red-700 shadow-md",
  ghost:
    "bg-transparent text-gray-600 hover:bg-gray-100 active:bg-gray-200",
};

// 고대비 모드 variant 클래스
const HC_VARIANT_CLASSES: Record<NonNullable<BigButtonProps["variant"]>, string> = {
  primary:
    "bg-black text-white border-2 border-black hover:bg-gray-900 active:bg-gray-800 shadow-md",
  secondary:
    "bg-white text-black border-2 border-black hover:bg-gray-100 active:bg-gray-200",
  danger:
    "bg-black text-white border-2 border-red-600 hover:bg-gray-900 shadow-md",
  ghost:
    "bg-transparent text-black border-2 border-transparent hover:bg-gray-100 active:bg-gray-200",
};

export function BigButton({
  children,
  variant = "primary",
  highlighted = false,
  enlarged = false,
  fullWidth = false,
  className = "",
  disabled,
  ...rest
}: BigButtonProps) {
  // SettingsProvider가 없는 환경(예: Storybook)에서도 동작하도록 try-catch
  let highContrast = false;
  try {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    const { settings } = useSettings();
    highContrast = settings.highContrast;
  } catch {
    // Provider 없음 → 기본값 사용
  }

  const variantClass = highContrast
    ? HC_VARIANT_CLASSES[variant]
    : VARIANT_CLASSES[variant];

  const base = [
    "inline-flex items-center justify-center gap-2 rounded-2xl font-bold",
    "transition-all duration-150 active:scale-[0.97] select-none",
    "focus-visible:outline-none focus-visible:ring-4",
    highContrast
      ? "focus-visible:ring-black ring-offset-2"
      : "focus-visible:ring-blue-400",
    enlarged ? "px-8 py-6 text-2xl min-h-[72px]" : "px-6 py-4 text-xl min-h-[56px]",
    fullWidth ? "w-full" : "",
    variantClass,
    highlighted && !disabled
      ? "ring-4 ring-offset-2 ring-yellow-400 animate-pulse"
      : "",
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
