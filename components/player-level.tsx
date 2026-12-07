"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { LevelBadge } from "@/components/level-badge";
import type { LevelMap } from "@/lib/level-tiers";

const LevelsContext = createContext<LevelMap>({});

/**
 * Níveis para o símbolo ao lado dos nomes. Vêm do layout no primeiro carregamento;
 * como o layout não recarrega ao navegar, cada troca de página busca a lista atual
 * (já calculada e gravada, então a resposta é pequena).
 */
export function LevelsProvider({ levels, children }: { levels: LevelMap; children: React.ReactNode }) {
  const [current, setCurrent] = useState(levels);
  const pathname = usePathname();
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const ctrl = new AbortController();
    fetch("/api/levels", { signal: ctrl.signal, cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data: LevelMap | null) => data && setCurrent(data))
      .catch(() => {});
    return () => ctrl.abort();
  }, [pathname]);
  return <LevelsContext.Provider value={current}>{children}</LevelsContext.Provider>;
}

/** Símbolo do nível ao lado do nome (o nome completo aparece ao passar o mouse). */
export function PlayerLevel({ id, className }: { id: string | null | undefined; className?: string }) {
  const level = useContext(LevelsContext)[id ?? ""];
  if (!level) return null;
  return <LevelBadge index={level[0]} division={level[1]} compact className={className} />;
}
