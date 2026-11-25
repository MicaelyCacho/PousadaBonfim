import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { dataValida } from "@/lib/datas";
import { QUARTOS, nomeDoTipo } from "@/lib/quartos";
import { erro, tratarErro } from "@/lib/reservasServer";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const entrada = req.nextUrl.searchParams.get("entrada");
  const saida = req.nextUrl.searchParams.get("saida");
  if (!dataValida(entrada) || !dataValida(saida)) return erro("Informe as duas datas.");
  if (saida <= entrada) return erro("A data de saída deve ser depois da data de entrada.");

  try {
    // Reserva conflita se entrada_existente < saida_nova E saida_existente > entrada_nova.
    // Quem sai no dia da nova entrada (até 10h) NÃO conflita.
    const { data, error } = await supabase()
      .from("reservas")
      .select("quarto")
      .lt("data_entrada", saida)
      .gt("data_saida", entrada);
    if (error) throw error;

    const ocupados = new Set((data ?? []).map((r: { quarto: string }) => r.quarto));
    const livres = QUARTOS.filter((q) => !ocupados.has(q.numero)).map((q) => ({
      numero: q.numero,
      tipo: q.tipo,
      tipoNome: nomeDoTipo(q.tipo),
    }));
    return NextResponse.json({ livres });
  } catch (e) {
    return tratarErro(e, "consultar a disponibilidade");
  }
}
