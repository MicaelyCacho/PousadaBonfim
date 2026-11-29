// Lista fixa dos 29 quartos da pousada e seus tipos (conforme "Relação de quartos").

export const TIPOS_QUARTO = {
  TRIPLO_FLEX: {
    nome: "Triplo (até 3 pessoas)",
   // opcoesCama: ["1 Casal", "2 Solteiro", "1 Casal (Individual)"],
  },
  DUPLO_FLEX: {
    nome: "Duplo (até duas pessoas)",
  //  opcoesCama: ["3 Solteiro", "1 Casal + 1 Solteiro"],
  },
  QUADRUPLO_FLEX: {
    nome: "Quádruplo (Até 4 pessoas)",
  //  opcoesCama: ["4 Solteiro", "2 Casal", "1 Casal + 2 Solteiro"],
  },
  QUINTUPLO_FLEX: {
    nome: "Quintuplo (até 5 pessoas)",
  }
    
} as const;

export type TipoQuarto = keyof typeof TIPOS_QUARTO;

export interface Quarto {
  numero: string;
  tipo: TipoQuarto;
}

export const QUARTOS: Quarto[] = [
  { numero: "1", tipo: "TRIPLO_FLEX" },
  { numero: "2", tipo: "DUPLO_FLEX" },
  { numero: "3", tipo: "DUPLO_FLEX" },
  { numero: "4", tipo: "DUPLO_FLEX" },
  { numero: "5", tipo: "TRIPLO_FLEX" },
  { numero: "7", tipo: "DUPLO_FLEX" },
  { numero: "8", tipo: "DUPLO_FLEX" },
  { numero: "9", tipo: "DUPLO_FLEX" },
  { numero: "10", tipo: "TRIPLO_FLEX" },
  { numero: "11", tipo: "QUINTUPLO_FLEX" },
  { numero: "12", tipo: "TRIPLO_FLEX" },
  { numero: "13", tipo: "DUPLO_FLEX" },
  { numero: "14", tipo: "DUPLO_FLEX" },
  { numero: "15", tipo: "DUPLO_FLEX" },
  { numero: "16", tipo: "TRIPLO_FLEX" },
  { numero: "17", tipo: "TRIPLO_FLEX" },
  { numero: "18", tipo: "QUINTUPLO_FLEX" },
  { numero: "19", tipo: "DUPLO_FLEX" },
  { numero: "20", tipo: "DUPLO_FLEX" },
  { numero: "21", tipo: "DUPLO_FLEX" },
  { numero: "22", tipo: "DUPLO_FLEX" },
  { numero: "23", tipo: "TRIPLO_FLEX" },
  { numero: "24", tipo: "TRIPLO_FLEX" },
  { numero: "25", tipo: "QUADRUPLO_FLEX" },
  { numero: "26", tipo: "DUPLO_FLEX" },
  { numero: "27", tipo: "DUPLO_FLEX" },
  { numero: "28", tipo: "DUPLO_FLEX" },
  { numero: "29", tipo: "DUPLO_FLEX" },
  { numero: "30", tipo: "DUPLO_FLEX" },
  { numero: "31", tipo: "DUPLO_FLEX" },
];

export function buscarQuarto(numero: string): Quarto | undefined {
  return QUARTOS.find((q) => q.numero === numero);
}

export function nomeDoTipo(tipo: string): string {
  return TIPOS_QUARTO[tipo as TipoQuarto]?.nome ?? tipo;
}
