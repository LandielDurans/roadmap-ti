"use client";
import { useSite } from "@/application/progress/ProgressProvider";
import { areaHref, type ViewId } from "@/application/routing/hashRoute";
import { compactLabel } from "@/components/area/identity";
import { Icon } from "@/components/ui/icons";
import type { AreaId } from "@/domain/ids";
import { viewToKeep } from "./nav";

/** Troca de roadmap mantendo a mesma tela (de #backend-plano para #ciber-plano). */
export function AreaSwitch({
  current,
  area,
  className = "",
}: {
  current: ViewId;
  area: AreaId | null;
  className?: string;
}) {
  const { areas } = useSite();
  const view = viewToKeep(current);
  return (
    <nav aria-label="Trocar de roadmap" className={className}>
      <ul className="area-switch">
        {areas.map(({ area: a }) => (
          <li key={a.id}>
            <a
              href={areaHref(a.id, view)}
              data-area={a.id}
              className="area-pill"
              aria-current={a.id === area ? "true" : undefined}
              aria-label={a.short}
              title={a.label}
            >
              <Icon name={a.icon} size={18} className="flex-none text-primary-text" />
              <span className="pill-short">{compactLabel(a)}</span>
              <span className="pill-full">{a.short}</span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
