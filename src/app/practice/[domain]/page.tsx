import { notFound } from "next/navigation";
import type { DomainType } from "@/engine/types";
import { cafeMissions } from "@/missions/cafe";
import { restaurantMissions } from "@/missions/restaurant";
import { KioskProvider } from "@/state/KioskProvider";
import { PracticeClient } from "./PracticeClient";

function isDomainType(value: string): value is DomainType {
  return value === "cafe" || value === "restaurant";
}

interface PageProps {
  params: Promise<{ domain: string }>;
}

export default async function PracticeDomainPage({ params }: PageProps) {
  const { domain } = await params;

  if (!isDomainType(domain)) {
    notFound();
  }

  const missions = domain === "cafe" ? cafeMissions : restaurantMissions;

  return (
    // KioskProvider는 이 페이지 트리 전체를 감쌈
    <KioskProvider>
      <PracticeClient domain={domain} missions={missions} />
    </KioskProvider>
  );
}

export function generateStaticParams() {
  return [{ domain: "cafe" }, { domain: "restaurant" }];
}
