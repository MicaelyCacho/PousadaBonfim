"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import CartaoReserva from "@/components/CartaoReserva";
import ModalSenha from "@/components/ModalSenha";
import { formatarReais } from "@/lib/dinheiro";
import type { Reserva } from "@/lib/tipos";
import {
  DIAS_SEMANA, MESES, diasNoMes, formatarDataLonga, hojeISO, paraISO, primeiroDiaSemana,
} from "@/lib/datas";

// A data de "hoje" só é lida no navegador, depois que a página carrega. Se fosse lida durante a
// renderização no servidor (que na Vercel fica em UTC, 3h à frente do Brasil), o servidor e o
// navegador discordariam do dia à noite e o React acusaria erro de hidratação (#418/#423/#425).
export default function Calendario() {
  const [hoje, setHoje] = useState("");
  useEffect(() => { setHoje(hojeISO()); }, []);
  if (!hoje) return <p className="text-xl">Carregando...</p>;
  return <CalendarioMes hoje={hoje} />;
}

function CalendarioMes({ hoje }: { hoje: string }) {
  const [ano, setAno] = useState(Number(hoje.slice(0, 4)));
  const [mes, setMes] = useState(Number(hoje.slice(5, 7)) - 1);
  const [selecionado, setSelecionado] = useState<string>(hoje);
  const [reservas, setReservas] = useState<Reserva[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [excluindo, setExcluindo] = useState<Reserva | null>(null);
  const [salvandoEntrada, setSalvandoEntrada] = useState<string | null>(null);

  const carregar = useCallback(async () => {
    setCarregando(true);
    setErro("");
    const inicio = paraISO(ano, mes, 1);
    const fim = paraISO(ano, mes, diasNoMes(ano, mes));
    try {
      const res = await fetch(`/api/reservas?inicio=${inicio}&fim=${fim}`);
      const j = await res.json();
      if (!res.ok) throw new Error(j.erro);
      setReservas(j.reservas);
    } catch (e: any) {
      setErro(e?.message || "Não foi possível carregar as reservas.");
    } finally {
      setCarregando(false);
    }
  }, [ano, mes]);

  useEffect(() => { carregar(); }, [carregar]);

  function mudarMes(delta: number) {
    const d = new Date(ano, mes + delta, 1);
    setAno(d.getFullYear());
    setMes(d.getMonth());
  }

  // Reserva está "ativa" no dia se o hóspede entra, está hospedado ou sai nesse dia.
  const doDia = (iso: string) => reservas.filter((r) => r.data_entrada <= iso && iso <= r.data_saida);

  async function alternarEntrada(r: Reserva) {
    setSalvandoEntrada(r.id);
    setErro("");
    try {
      const res = await fetch(`/api/reservas/${r.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ entrou: !r.entrou }),
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(j.erro ?? "Não foi possível atualizar.");
      setReservas((lista) => lista.map((x) => (x.id === r.id ? { ...x, entrou: j.reserva.entrou } : x)));
    } catch (e: any) {
      setErro(e?.message || "Sem conexão. Tente novamente.");
    } finally {
      setSalvandoEntrada(null);
    }
  }

  async function confirmarExclusao(senha: string): Promise<string | null> {
    if (!excluindo) return null;
    try {
      const res = await fetch(`/api/reservas/${excluindo.id}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ senha }),
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) return j.erro ?? "Não foi possível excluir.";
      setExcluindo(null);
      await carregar();
      return null;
    } catch {
      return "Sem conexão. Tente novamente.";
    }
  }

  const vazios = primeiroDiaSemana(ano, mes);
  const dias = diasNoMes(ano, mes);
  const listaDia = doDia(selecionado);

  // Total do mês = soma do valor das reservas cuja ENTRADA cai dentro do mês exibido.
  const prefixoMes = paraISO(ano, mes, 1).slice(0, 7);
  const entradasDoMes = reservas.filter((r) => r.data_entrada.startsWith(prefixoMes));
  const totalMes = entradasDoMes.reduce((soma, r) => soma + Number(r.valor || 0), 0);
  const jaEntraramMes = entradasDoMes.filter((r) => r.entrou).length;

  return (
    <div className="space-y-6">
      <Link href="/reserva" className="btn btn-primario w-full !min-h-[4.5rem] !text-3xl">
        ➕ Nova Reserva
      </Link>

      <section aria-label="Valor do mês" className="rounded-2xl border-4 border-black bg-yellow-100 p-5">
        <p className="text-xl font-bold">Valor das reservas com entrada em {MESES[mes]}</p>
        <p className="text-4xl font-extrabold">{carregando ? "Calculando..." : formatarReais(totalMes)}</p>
        <p className="text-lg">
          {entradasDoMes.length} reserva{entradasDoMes.length === 1 ? "" : "s"} no mês · {jaEntraramMes} já entr
          {jaEntraramMes === 1 || jaEntraramMes === 0 ? "ou" : "aram"}
        </p>
      </section>

      <section aria-label="Calendário mensal" className="space-y-4">
        <div className="flex items-center gap-3">
          <button type="button" onClick={() => mudarMes(-1)} className="btn btn-neutro" aria-label="Mês anterior">◀</button>
          <h1 className="flex-1 text-center text-3xl font-extrabold" aria-live="polite">
            {MESES[mes]} de {ano}
          </h1>
          <button type="button" onClick={() => mudarMes(1)} className="btn btn-neutro" aria-label="Próximo mês">▶</button>
        </div>

        <div className="grid grid-cols-7 gap-1 sm:gap-2">
          {DIAS_SEMANA.map((d) => (
            <div key={d} className="py-1 text-center text-lg font-extrabold">{d}</div>
          ))}
          {Array.from({ length: vazios }).map((_, i) => <div key={`v${i}`} />)}
          {Array.from({ length: dias }).map((_, i) => {
            const dia = i + 1;
            const iso = paraISO(ano, mes, dia);
            const qtd = doDia(iso).length;
            const sel = iso === selecionado;
            return (
              <button
                key={iso}
                type="button"
                onClick={() => setSelecionado(iso)}
                aria-pressed={sel}
                aria-label={`${formatarDataLonga(iso)}, ${qtd} reserva${qtd === 1 ? "" : "s"}`}
                className={`flex min-h-[4.5rem] flex-col items-center justify-center rounded-xl border-4 p-1 text-xl font-extrabold ${
                  sel ? "border-black bg-blue-900 text-white" : "border-black bg-white text-black hover:bg-gray-200"
                } ${iso === hoje ? "ring-4 ring-yellow-400" : ""}`}
              >
                <span className="text-2xl">{dia}</span>
                {qtd > 0 && (
                  <span className={`mt-1 rounded-md px-2 text-base ${sel ? "bg-white text-black" : "bg-black text-white"}`}>
                    {qtd}
                  </span>
                )}
              </button>
            );
          })}
        </div>
        <p className="text-lg">O número em cada dia é a quantidade de reservas. O dia de hoje tem contorno amarelo.</p>
      </section>

      <section aria-label="Reservas do dia selecionado" className="space-y-4">
        <h2 className="text-2xl font-extrabold">Reservas em {formatarDataLonga(selecionado)}</h2>
        {erro && <p role="alert" className="rounded-xl border-4 border-red-900 bg-red-100 p-3 text-xl font-bold text-red-900">{erro}</p>}
        {carregando ? (
          <p className="text-xl">Carregando...</p>
        ) : listaDia.length === 0 ? (
          <p className="rounded-xl border-4 border-black p-4 text-xl">Nenhuma reserva neste dia.</p>
        ) : (
          <ul className="space-y-4">
            {listaDia.map((r) => (
              <CartaoReserva key={r.id} reserva={r} dia={selecionado} onExcluir={setExcluindo} onAlternarEntrada={alternarEntrada} salvandoEntrada={salvandoEntrada === r.id} />
            ))}
          </ul>
        )}
      </section>

      {excluindo && (
        <ModalSenha
          titulo="Excluir reserva?"
          descricao={`Reserva de ${excluindo.nome_cliente} no quarto ${excluindo.quarto}. Esta ação não pode ser desfeita.`}
          textoConfirmar="Sim, excluir"
          onConfirmar={confirmarExclusao}
          onCancelar={() => setExcluindo(null)}
        />
      )}
    </div>
  );
}
