// Internamente as datas trafegam como texto AAAA-MM-DD (sem fuso horário, evita erros de um dia).
// Na tela, tudo é mostrado e digitado como dd/mm/aaaa.

export const MESES = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro",
];

export const DIAS_SEMANA = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

const pad = (n: number) => String(n).padStart(2, "0");

export function paraISO(ano: number, mes0: number, dia: number): string {
  return `${ano}-${pad(mes0 + 1)}-${pad(dia)}`;
}

export function hojeISO(): string {
  const d = new Date();
  return paraISO(d.getFullYear(), d.getMonth(), d.getDate());
}

export function dataValida(iso: unknown): iso is string {
  if (typeof iso !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return false;
  const [a, m, d] = iso.split("-").map(Number);
  const dt = new Date(Date.UTC(a, m - 1, d));
  return dt.getUTCFullYear() === a && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

/** AAAA-MM-DD → dd/mm/aaaa */
export function formatarData(iso: string): string {
  if (!iso) return "";
  const [a, m, d] = iso.split("-");
  return `${d}/${m}/${a}`;
}

/** dd/mm/aaaa → AAAA-MM-DD, ou "" se estiver incompleta/inválida. */
export function brParaISO(br: string): string {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(br.trim());
  if (!m) return "";
  const iso = `${m[3]}-${m[2]}-${m[1]}`;
  return dataValida(iso) ? iso : "";
}

/** Aplica a máscara dd/mm/aaaa enquanto a pessoa digita (só números). */
export function mascararData(texto: string): string {
  const n = texto.replace(/\D/g, "").slice(0, 8);
  if (n.length <= 2) return n;
  if (n.length <= 4) return `${n.slice(0, 2)}/${n.slice(2)}`;
  return `${n.slice(0, 2)}/${n.slice(2, 4)}/${n.slice(4)}`;
}

export function formatarDataLonga(iso: string): string {
  const [a, m, d] = iso.split("-").map(Number);
  const dia = new Date(Date.UTC(a, m - 1, d)).getUTCDay();
  const nomes = ["domingo", "segunda-feira", "terça-feira", "quarta-feira", "quinta-feira", "sexta-feira", "sábado"];
  return `${nomes[dia]}, ${d} de ${MESES[m - 1].toLowerCase()} de ${a}`;
}

export function diasNoMes(ano: number, mes0: number): number {
  return new Date(ano, mes0 + 1, 0).getDate();
}

export function primeiroDiaSemana(ano: number, mes0: number): number {
  return new Date(ano, mes0, 1).getDay();
}

/** Quantidade de diárias entre duas datas AAAA-MM-DD (a data de saída não conta). Ex.: 10 → 13 = 3. */
export function contarNoites(entrada: string, saida: string): number {
  if (!dataValida(entrada) || !dataValida(saida)) return 0;
  const [a1, m1, d1] = entrada.split("-").map(Number);
  const [a2, m2, d2] = saida.split("-").map(Number);
  const ms = Date.UTC(a2, m2 - 1, d2) - Date.UTC(a1, m1 - 1, d1);
  return Math.max(0, Math.round(ms / 86_400_000));
}
