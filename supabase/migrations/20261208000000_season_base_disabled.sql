-- Conquistas base do código que o root tirou da lista: não entram nas próximas
-- temporadas lançadas (as já lançadas têm a lista congelada). Restaurar = apagar a linha.
CREATE TABLE public.season_base_disabled (
  -- Chave da conquista em BASE_SEASON_ACHIEVEMENTS (lib/seasons.ts)
  key TEXT PRIMARY KEY,
  disabled_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
  disabled_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.season_base_disabled ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Leitura autenticada season_base_disabled" ON public.season_base_disabled FOR SELECT TO authenticated USING (true);
CREATE POLICY "Root gerencia season_base_disabled" ON public.season_base_disabled FOR ALL TO authenticated
  USING (public.is_root()) WITH CHECK (public.is_root());

-- Pódio e Hat-trick saem da lista base (pedido do grupo em 08/12/2026)
INSERT INTO public.season_base_disabled (key) VALUES ('podio'), ('hat-trick');
