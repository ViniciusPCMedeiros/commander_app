-- Nível (XP → faixa) e habilidade (Elo), calculados do histórico pela sincronização
-- (lib/level-sync.ts) e gravados aqui: as páginas só leem o resultado pronto, em vez
-- de reler todas as partidas a cada acesso.

-- XP de cada pessoa (a faixa e a divisão saem do XP, em lib/level-tiers.ts)
CREATE TABLE public.user_levels (
  user_id UUID PRIMARY KEY REFERENCES public.users(id) ON DELETE CASCADE,
  xp INTEGER NOT NULL DEFAULT 0,
  by_source JSONB NOT NULL DEFAULT '{}',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Quando cada pessoa chegou em cada faixa (1 = Conjurador … 4 = Planinauta): Histórico
CREATE TABLE public.level_promotions (
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  tier SMALLINT NOT NULL CHECK (tier BETWEEN 1 AND 4),
  reached_at TIMESTAMPTZ NOT NULL,
  PRIMARY KEY (user_id, tier)
);
CREATE INDEX idx_level_promotions_reached ON public.level_promotions(reached_at);

-- Elo (habilidade): escondido, só o root lê. Vai servir para montar mesas na Liga.
CREATE TABLE public.user_skill (
  user_id UUID PRIMARY KEY REFERENCES public.users(id) ON DELETE CASCADE,
  rating INTEGER NOT NULL,
  games INTEGER NOT NULL
);

-- Assinatura dos dados do último cálculo: sem mudança, a sincronização não recalcula
CREATE TABLE public.level_sync_state (
  id BOOLEAN PRIMARY KEY DEFAULT true CHECK (id),
  signature TEXT NOT NULL,
  synced_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.user_levels ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.level_promotions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_skill ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.level_sync_state ENABLE ROW LEVEL SECURITY;

-- Só leitura: quem grava é o servidor (service role)
CREATE POLICY "Leitura autenticada user_levels" ON public.user_levels FOR SELECT TO authenticated
  USING (NOT public.is_hidden_user(user_id) OR user_id = auth.uid() OR public.is_root());
CREATE POLICY "Leitura autenticada level_promotions" ON public.level_promotions FOR SELECT TO authenticated
  USING (NOT public.is_hidden_user(user_id) OR user_id = auth.uid() OR public.is_root());
CREATE POLICY "Root lê user_skill" ON public.user_skill FOR SELECT TO authenticated USING (public.is_root());
-- level_sync_state: nenhuma policy (só a service role)
