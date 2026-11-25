import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { senhaConfere } from "@/lib/auth";
import { buscarConflito, erro, mensagemConflito, tratarErro, validarReserva } from "@/lib/reservasServer";

export const dynamic = "force-dynamic";

type Ctx = { params: { id: string } };

export async function GET(_req: NextRequest, { params }: Ctx) {
  try {
    const { data, error } = await supabase().from("reservas").select("*").eq("id", params.id).maybeSingle();
    if (error) throw error;
    if (!data) return erro("Reserva não encontrada.", 404);
    return NextResponse.json({ reserva: data });
  } catch (e) {
    return tratarErro(e, "carregar a reserva");
  }
}

export async function PUT(req: NextRequest, { params }: Ctx) {
  const corpo = await req.json().catch(() => null);
  const { dados, erro: msg } = validarReserva(corpo);
  if (!dados) return erro(msg!);

  try {
    const conflito = await buscarConflito(dados.quarto, dados.data_entrada, dados.data_saida, params.id);
    if (conflito) return erro(mensagemConflito(conflito), 409);

    const { data, error } = await supabase()
      .from("reservas")
      .update({ ...dados, atualizado_em: new Date().toISOString() })
      .eq("id", params.id)
      .select()
      .maybeSingle();
    if (error) {
      if (error.code === "23P01") return erro("Este quarto já está reservado nesse período.", 409);
      throw error;
    }
    if (!data) return erro("Reserva não encontrada.", 404);
    return NextResponse.json({ reserva: data });
  } catch (e) {
    return tratarErro(e, "salvar a reserva");
  }
}

// Marca ou desmarca que o hóspede já entrou na pousada.
export async function PATCH(req: NextRequest, { params }: Ctx) {
  const corpo = await req.json().catch(() => null);
  if (typeof corpo?.entrou !== "boolean") return erro("Informe se o hóspede entrou (sim ou não).");

  try {
    const { data, error } = await supabase()
      .from("reservas")
      .update({ entrou: corpo.entrou, atualizado_em: new Date().toISOString() })
      .eq("id", params.id)
      .select()
      .maybeSingle();
    if (error) throw error;
    if (!data) return erro("Reserva não encontrada.", 404);
    return NextResponse.json({ reserva: data });
  } catch (e) {
    return tratarErro(e, "atualizar a reserva");
  }
}

// Exclusão exige a senha do administrador novamente.
export async function DELETE(req: NextRequest, { params }: Ctx) {
  const corpo = await req.json().catch(() => ({}));
  if (!senhaConfere(corpo?.senha)) return erro("Senha incorreta. A reserva não foi excluída.", 403);

  try {
    const { error } = await supabase().from("reservas").delete().eq("id", params.id);
    if (error) throw error;
    return NextResponse.json({ ok: true });
  } catch (e) {
    return tratarErro(e, "excluir a reserva");
  }
}
