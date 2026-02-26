"use client";

import { useEffect, type ReactNode } from "react";
import { useSettings } from "@/state/SettingsProvider";

/**
 * 설정(textScale, highContrast)을 html 태그의 class에 반영.
 * layout.tsx의 <html>은 Server Component라 직접 수정 불가하므로
 * 이 Client Component에서 useEffect로 동적 적용.
 */
export function AppShell({ children }: { children: ReactNode }) {
  const { settings } = useSettings();
  const { textScale, highContrast } = settings;

  useEffect(() => {
    const html = document.documentElement;

    // textScale 클래스 교체
    html.classList.remove("text-scale-md", "text-scale-lg", "text-scale-xl");
    html.classList.add(`text-scale-${textScale}`);

    // highContrast 클래스 토글
    if (highContrast) {
      html.classList.add("high-contrast");
    } else {
      html.classList.remove("high-contrast");
    }
  }, [textScale, highContrast]);

  return <>{children}</>;
}
