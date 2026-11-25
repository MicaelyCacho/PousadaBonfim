// Lista fixa dos 29 quartos da pousada e seus tipos (conforme "Relação de quartos").

export const TIPOS_QUARTO = {
  DUPLO_FLEX: {
    nome: "Duplo Flex (Até 2 pessoas)",
    opcoesCama: ["1 Casal", "2 Solteiro"],
  },
  TRIPLO_FLEX: {
    nome: "Triplo Flex (Até 3 pessoas)",
    opcoesCama: ["3 Solteiro", "1 Casal + 1 Solteiro"],
  },
  QUADRUPLO_FLEX: {
    nome: "Quádruplo Flex (Até 4 pessoas)",
    opcoesCama: ["4 Solteiro", "2 Casal", "1 Casal + 2 Solteiro"],
  },
  SUITE_CASAL: {
    nome: "Suíte Casal Fixa (Até 2 pessoas)",
    opcoesCama: ["1 Casal"],
  },
} as const;

export type TipoQuarto = keyof typeof TIPOS_QUARTO;

export interface Quarto {
  numero: string;
  tipo: TipoQuarto;
}

export const QUARTOS: Quarto[] = [
  { numero: "101", tipo: "SUITE_CASAL" },
  { numero: "102", tipo: "SUITE_CASAL" },
  { numero: "103", tipo: "SUITE_CASAL" },
  { numero: "104", tipo: "SUITE_CASAL" },
  { numero: "105", tipo: "DUPLO_FLEX" },
  { numero: "106", tipo: "DUPLO_FLEX" },
  { numero: "107", tipo: "DUPLO_FLEX" },
  { numero: "108", tipo: "DUPLO_FLEX" },
  { numero: "109", tipo: "DUPLO_FLEX" },
  { numero: "110", tipo: "DUPLO_FLEX" },
  { numero: "201", tipo: "TRIPLO_FLEX" },
  { numero: "202", tipo: "TRIPLO_FLEX" },
  { numero: "203", tipo: "TRIPLO_FLEX" },
  { numero: "204", tipo: "TRIPLO_FLEX" },
  { numero: "205", tipo: "TRIPLO_FLEX" },
  { numero: "206", tipo: "TRIPLO_FLEX" },
  { numero: "207", tipo: "TRIPLO_FLEX" },
  { numero: "208", tipo: "TRIPLO_FLEX" },
  { numero: "209", tipo: "QUADRUPLO_FLEX" },
  { numero: "210", tipo: "QUADRUPLO_FLEX" },
  { numero: "301", tipo: "QUADRUPLO_FLEX" },
  { numero: "302", tipo: "QUADRUPLO_FLEX" },
  { numero: "303", tipo: "QUADRUPLO_FLEX" },
  { numero: "304", tipo: "QUADRUPLO_FLEX" },
  { numero: "305", tipo: "QUADRUPLO_FLEX" },
  { numero: "306", tipo: "QUADRUPLO_FLEX" },
  { numero: "307", tipo: "SUITE_CASAL" },
  { numero: "308", tipo: "SUITE_CASAL" },
  { numero: "309", tipo: "SUITE_CASAL" },
];

export function buscarQuarto(numero: string): Quarto | undefined {
  return QUARTOS.find((q) => q.numero === numero);
}

export function nomeDoTipo(tipo: string): string {
  return TIPOS_QUARTO[tipo as TipoQuarto]?.nome ?? tipo;
}
