"use client";

import { useKiosk } from "@/state/KioskProvider";
import { MissionPicker } from "@/components/practice/MissionPicker";
import { KioskShell } from "@/components/practice/KioskShell";
import type { DomainType, Mission } from "@/engine/types";

interface PracticeClientProps {
  domain: DomainType;
  missions: Mission[];
}

export function PracticeClient({ domain, missions }: PracticeClientProps) {
  const { state } = useKiosk();

  // phase에 따라 미션 선택 화면 vs 키오스크 화면 조건부 렌더링
  if (state.phase === "KIOSK") {
    return <KioskShell />;
  }

  return <MissionPicker domain={domain} missions={missions} />;
}
