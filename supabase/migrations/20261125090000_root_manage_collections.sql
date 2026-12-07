-- O root também gerencia a coleção dos jogadores (adicionar, ajustar e remover cartas),
-- além da própria (policy "Gerenciar propria colecao").
CREATE POLICY "Root gerencia colecoes" ON public.user_cards FOR ALL TO authenticated
  USING (public.is_root()) WITH CHECK (public.is_root());
