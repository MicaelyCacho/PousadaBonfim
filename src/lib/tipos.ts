export type Origem = "BOOKING" | "DIRETO";

export interface Reserva {
  id: string;
  quarto: string;
  tipo_quarto: string;
  config_cama: string;
  nome_cliente: string;
  telefone: string;
  data_entrada: string; // AAAA-MM-DD
  data_saida: string; // AAAA-MM-DD
  origem: Origem;
  observacoes: string;
  valor: number; // valor total da reserva, em reais
  entrou: boolean; // hóspede já fez check-in
}

export const HORA_CHECKIN = "13h";
export const HORA_CHECKOUT = "10h";
