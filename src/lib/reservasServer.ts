import { NextResponse } from "next/server";
import { supabase } from "./supabase";
import { buscarQuarto, TIPOS_QUARTO } from "./quartos";
import { contarNoites, dataValida } from "./datas";
import type { Reserva } from "./tipos";

type Campos = Omit<Reserva, "id" | "entrou">;

export function erro(mensagem: string, status = 400) {
  return NextResponse.json({ erro: mensagem }, { status });
}

/**
 * Converte qualquer falha inesperada (Supabase fora do ar, variável ausente, tabela inexistente...)
 * em uma resposta com a causa provável. A causa real também vai para o log do servidor
 * (terminal do `npm run dev` ou "Logs" da Vercel).
 */
export function tratarErro(e: any, acao: string) {
  console.error(`[reservas] erro ao ${acao}:`, e);
  const msg = String(e?.message ?? e ?? "");
  const code = String(e?.code ?? "");

  let dica = "";
  if (msg.includes("SUPABASE_URL") || msg.includes("SUPABASE_SERVICE_ROLE_KEY")) {
    dica = "Faltam as variáveis SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY. Confira o arquivo .env.local (ou as Environment Variables da Vercel) e reinicie o servidor.";
  } else if (code === "PGRST205" || code === "42P01" || /could not find the table|relation .* does not exist/i.test(msg)) {
    dica = "A tabela 'reservas' não existe no Supabase. Execute o arquivo supabase/schema.sql no SQL Editor.";
  } else if (code === "42703" || code === "PGRST204" || /column .* does not exist|could not find the .* column/i.test(msg)) {
    dica = "O banco está sem as colunas novas (valor e entrou). Execute o arquivo supabase/migracao_v2.sql no SQL Editor do Supabase.";
  } else if (/invalid api key|jwt|unauthorized/i.test(msg) || code === "401") {
    dica = "A chave SUPABASE_SERVICE_ROLE_KEY está incorreta. Copie a chave 'service_role' em Project Settings > API.";
  } else if (/fetch failed|ENOTFOUND|invalid url/i.test(msg)) {
    dica = "Não foi possível falar com o Supabase. Confira se SUPABASE_URL está correta (ex.: https://xxxx.supabase.co, sem /rest/v1 no final) e se o projeto não está pausado.";
  }
  const detalhe = msg ? ` (detalhe técnico: ${msg})` : "";
  return erro(`Não foi possível ${acao}. ${dica}${dica ? "" : "Tente novamente."}${detalhe}`, 500);
}

function lerValorNumerico(v: unknown): number | null {
  if (v === "" || v === null || v === undefined) return 0;
  const n = typeof v === "number" ? v : Number(String(v).replace(",", "."));
  if (!Number.isFinite(n) || n < 0 || n > 10_000_000) return null;
  return Math.round(n * 100) / 100;
}

/** Valida o corpo recebido e devolve os campos limpos ou uma mensagem de erro. */
export function validarReserva(corpo: any): { dados?: Campos; erro?: string } {
  const quarto = buscarQuarto(String(corpo?.quarto ?? ""));
  if (!quarto) return { erro: "Escolha um quarto válido." };

 /* const cama = String(corpo?.config_cama ?? "");
  const opcoes: readonly string[] = TIPOS_QUARTO[quarto.tipo].opcoesCama;
  if (!opcoes.includes(cama)) return { erro: "Escolha uma disposição de camas válida para este quarto." };
*/

  const cama = String(corpo?.config_cama ?? "").trim();
  if (cama.length < 1) return { erro: "Informe a disposição das camas." };
  if (cama.length > 100) return { erro: "A disposição das camas pode ter no máximo 100 caracteres." };
  
  const nome = String(corpo?.nome_cliente ?? "").trim();
  if (nome.length < 2 || nome.length > 120) return { erro: "Informe o nome do cliente." };

  // Telefone é opcional; se vier preenchido, precisa ser válido.
  const telefone = String(corpo?.telefone ?? "").trim();
  if (telefone && (telefone.replace(/\D/g, "").length < 8 || telefone.length > 30)) {
    return { erro: "Telefone inválido. Informe com DDD ou deixe em branco." };
  }

  const entrada = corpo?.data_entrada;
  const saida = corpo?.data_saida;
  if (!dataValida(entrada)) return { erro: "Informe a data de entrada." };
  if (!dataValida(saida)) return { erro: "Informe a data de saída." };
  if (saida <= entrada) return { erro: "A data de saída deve ser depois da data de entrada." };

  const origem = corpo?.origem;
  if (origem !== "BOOKING" && origem !== "DIRETO") return { erro: "Escolha a origem da reserva." };

  // O campo "valor" recebido é o valor da DIÁRIA; o total guardado é diária × número de dias.
  const valorDiaria = lerValorNumerico(corpo?.valor);
  if (valorDiaria === null) return { erro: "Informe um valor da diária válido, por exemplo 450,00." };
  const valor = Math.round(valorDiaria * contarNoites(entrada, saida) * 100) / 100;

  const observacoes = String(corpo?.observacoes ?? "").trim();
  if (observacoes.length > 100) return { erro: "As observações podem ter no máximo 100 caracteres." };

  return {
    dados: {
      quarto: quarto.numero,
      tipo_quarto: quarto.tipo,
      config_cama: cama,
      nome_cliente: nome,
      telefone,
      data_entrada: entrada,
      data_saida: saida,
      origem,
      valor,
      observacoes,
    },
  };
}

/**
 * Regra de ocupação: o intervalo é [entrada, saída). A data de saída não ocupa o quarto
 * (check-out até 10h, check-in a partir das 13h), então saída == entrada de outro não conflita.
 */
export async function buscarConflito(
  quarto: string,
  entrada: string,
  saida: string,
  ignorarId?: string
): Promise<Reserva | null> {
  let consulta = supabase()
    .from("reservas")
    .select("*")
    .eq("quarto", quarto)
    .lt("data_entrada", saida)
    .gt("data_saida", entrada)
    .limit(1);
  if (ignorarId) consulta = consulta.neq("id", ignorarId);
  const { data, error } = await consulta;
  if (error) throw error;
  return data && data.length > 0 ? (data[0] as Reserva) : null;
}

export function mensagemConflito(c: Reserva): string {
  const [a1, m1, d1] = c.data_entrada.split("-");
  const [a2, m2, d2] = c.data_saida.split("-");
  return `O quarto ${c.quarto} já está reservado de ${d1}/${m1}/${a1} a ${d2}/${m2}/${a2} (${c.nome_cliente}). Escolha outro quarto ou outras datas.`;
}
