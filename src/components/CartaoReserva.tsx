import Link from "next/link";
import type { Reserva } from "@/lib/tipos";
import { nomeDoTipo } from "@/lib/quartos";
import { formatarData } from "@/lib/datas";
import { formatarReais } from "@/lib/dinheiro";

interface Props {
  reserva: Reserva;
  dia: string;
  onExcluir: (r: Reserva) => void;
  onAlternarEntrada: (r: Reserva) => void;
  salvandoEntrada?: boolean;
}

function Linha({ rotulo, valor }: { rotulo: string; valor: string }) {
  return (
    <div className="flex flex-col sm:flex-row sm:gap-2">
      <dt className="font-bold">{rotulo}:</dt>
      <dd>{valor}</dd>
    </div>
  );
}

export default function CartaoReserva({ reserva: r, dia, onExcluir, onAlternarEntrada, salvandoEntrada }: Props) {
  const booking = r.origem === "BOOKING";
  return (
    <li className="space-y-4 rounded-2xl border-4 border-black p-5 text-xl">
      <div className="flex flex-wrap items-center gap-3">
        <span className="rounded-xl border-4 border-black bg-yellow-200 px-4 py-1 text-3xl font-extrabold">
          Quarto {r.quarto}
        </span>
        <span
          className={`rounded-xl border-4 px-4 py-1 text-xl font-extrabold ${
            booking ? "border-blue-950 bg-blue-900 text-white" : "border-green-950 bg-green-800 text-white"
          }`}
        >
          {booking ? "🅱 Booking.com" : "✔ Direto"}
        </span>
        <span
          className={`rounded-xl border-4 px-4 py-1 text-xl font-extrabold ${
            r.entrou ? "border-green-950 bg-green-800 text-white" : "border-black bg-white text-black"
          }`}
        >
          {r.entrou ? "✔ Já entrou" : "⏳ Ainda não entrou"}
        </span>
        {r.data_saida === dia && (
          <span className="rounded-xl border-4 border-black bg-white px-3 py-1 font-bold">Sai hoje (até 10h)</span>
        )}
        {r.data_entrada === dia && (
          <span className="rounded-xl border-4 border-black bg-white px-3 py-1 font-bold">Entra hoje (a partir das 13h)</span>
        )}
      </div>

      <dl className="space-y-1">
        <Linha rotulo="Tipo do quarto" valor={nomeDoTipo(r.tipo_quarto)} />
        <Linha rotulo="Camas" valor={r.config_cama} />
        <Linha rotulo="Cliente" valor={r.nome_cliente} />
        <Linha rotulo="Telefone" valor={r.telefone || "Não informado"} />
        <Linha rotulo="Entrada" valor={formatarData(r.data_entrada)} />
        <Linha rotulo="Saída" valor={formatarData(r.data_saida)} />
        <Linha rotulo="Valor total da reserva" valor={formatarReais(r.valor)} />
        <Linha rotulo="Observações" valor={r.observacoes || "Nenhuma"} />
      </dl>

      <button
        type="button"
        onClick={() => onAlternarEntrada(r)}
        disabled={salvandoEntrada}
        aria-pressed={r.entrou}
        className={`btn w-full ${r.entrou ? "btn-neutro" : "btn-primario"}`}
      >
        {r.entrou ? "↩ Desfazer: hóspede ainda não entrou" : "✔ Marcar que o hóspede já entrou"}
      </button>

      <div className="flex flex-col gap-3 sm:flex-row">
        <Link href={`/reserva?id=${r.id}`} className="btn btn-primario flex-1">✏️ Editar</Link>
        <button type="button" onClick={() => onExcluir(r)} className="btn btn-perigo flex-1">🗑 Excluir</button>
      </div>
    </li>
  );
}
