import { NextResponse } from "next/server";
import { getSessionProfile } from "@/lib/auth";
import { levelMapOf, loadLevels } from "@/lib/level-data";

/**
 * Faixa e divisão de todo mundo (símbolo ao lado dos nomes). O layout não recarrega
 * ao navegar entre páginas, então o LevelsProvider pede a lista atualizada aqui.
 */
export async function GET() {
  const session = await getSessionProfile();
  if (!session) return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
  const { levels } = await loadLevels(session.supabase);
  return NextResponse.json(levelMapOf(levels), { headers: { "Cache-Control": "no-store" } });
}
