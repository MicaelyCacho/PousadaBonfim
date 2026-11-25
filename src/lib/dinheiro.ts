/** Formata um número como moeda brasileira: 1250.5 → "R$ 1.250,50" */
export function formatarReais(valor: number): string {
  return (Number(valor) || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

/** Converte o texto digitado ("1.250,50", "1250,5", "1250.50") em número, ou null se inválido. */
export function lerValor(texto: string): number | null {
  let t = texto.replace(/[R$\s]/g, "");
  if (!t) return null;
  if (t.includes(",")) t = t.replace(/\./g, "").replace(",", ".");
  else if (/^\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, ""); // "1.250" = mil duzentos e cinquenta
  const n = Number(t);
  if (!Number.isFinite(n) || n < 0) return null;
  return Math.round(n * 100) / 100;
}

/** Número → texto para o campo de edição ("1250,50"). */
export function valorParaCampo(valor: number): string {
  return valor ? valor.toFixed(2).replace(".", ",") : "";
}
