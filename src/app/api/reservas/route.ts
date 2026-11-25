import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { dataValida } from "@/lib/datas";
import { buscarConflito, erro, mensagemConflito, tratarErro, validarReserva } from "@/lib/reservasServer";

export const dynamic = "force-dynamic";

// Lista reservas que tocam o período [inicio, fim] (usado pelo calendário mensal).
export async function GET(req: NextRequest) {
  const inicio = req.nextUrl.searchParams.get("inicio");
  const fim = req.nextUrl.searchParams.get("fim");
  if (!dataValida(inicio) || !dataValida(fim)) return erro("Período inválido.");

  try {
    const { data, error } = await supabase()
      .from("reservas")
      .select("*")
      .lte("data_entrada", fim)
      .gte("data_saida", inicio)
      .order("quarto");
    if (error) throw error;
    return NextResponse.json({ reservas: data });
  } catch (e) {
    return tratarErro(e, "carregar as reservas");
  }
}

export async function POST(req: NextRequest) {
  const corpo = await req.json().catch(() => null);
  const { dados, erro: msg } = validarReserva(corpo);
  if (!dados) return erro(msg!);

  try {
    const conflito = await buscarConflito(dados.quarto, dados.data_entrada, dados.data_saida);
    if (conflito) return erro(mensagemConflito(conflito), 409);

    const { data, error } = await supabase().from("reservas").insert(dados).select().single();
    if (error) {
      // 23P01 = violação da restrição de exclusão (reserva sobreposta) no banco
      if (error.code === "23P01") return erro("Este quarto já está reservado nesse período.", 409);
      throw error;
    }
    return NextResponse.json({ reserva: data }, { status: 201 });
  } catch (e) {
    return tratarErro(e, "salvar a reserva");
  }
}
