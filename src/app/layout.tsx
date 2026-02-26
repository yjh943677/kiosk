import type { Metadata } from "next";
import "./globals.css";
import { SettingsProvider } from "@/state/SettingsProvider";
import { AppShell } from "@/components/AppShell";

export const metadata: Metadata = {
  title: "키오스크 연습 서비스",
  description: "미션 기반 키오스크 연습 서비스 — 노년층 친화 UI",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body className="antialiased">
        {/*
          SettingsProvider를 최상위에 두어 모든 페이지에서 설정 접근 가능.
          AppShell이 html class를 동적으로 변경(textScale, highContrast).
        */}
        <SettingsProvider>
          <AppShell>{children}</AppShell>
        </SettingsProvider>
      </body>
    </html>
  );
}
