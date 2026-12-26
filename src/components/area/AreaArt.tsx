import { HeroBoard } from "@/components/illustrations/HeroBoard";
import { HeroCanvas } from "@/components/illustrations/HeroCanvas";
import { HeroKnowledge } from "@/components/illustrations/HeroKnowledge";
import { HeroLinux } from "@/components/illustrations/HeroLinux";
import { HeroRadar } from "@/components/illustrations/HeroRadar";
import { HeroServices } from "@/components/illustrations/HeroServices";
import type { AreaId } from "@/domain/ids";

const ART: Partial<Record<AreaId, (p: { className?: string }) => React.ReactNode>> = {
  hardware: HeroBoard,
  backend: HeroServices,
  frontend: HeroCanvas,
  ia: HeroKnowledge,
  ciber: HeroRadar,
  linux: HeroLinux,
};

/** Ilustração da área. Uma por página de cada área: os ids dos gradientes são fixos. */
export function AreaArt({ area, className }: { area: AreaId; className?: string }) {
  const Art = ART[area];
  return Art ? <Art className={className} /> : null;
}
