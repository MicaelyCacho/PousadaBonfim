"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { formatarData } from "@/lib/datas";
import CampoData from "@/components/CampoData";
import { HORA_CHECKIN, HORA_CHECKOUT } from "@/lib/tipos";

interface Livre { numero: string; tipo: string; tipoNome: string }

export default function Disponibilidade() {
  const [entrada, setEntrada] = useState("");
  const [saida, setSaida] = useState("");
  const [livres, setLivres] = useState<Livre[] | null>(null);
  const [periodo, setPeriodo] = useState({ entrada: "", saida: "" });
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);

  async function consultar(e: FormEvent) {
    e.preventDefault();
    setErro("");
    setLivres(null);
    if (!entrada || !saida) { setErro("Preencha as duas datas no formato dd/mm/aaaa."); return; }
    if (saida <= entrada) { setErro("A data de saída deve ser depois da data de entrada."); return; }
    setCarregando(true);
    try {
      const res = await fetch(`/api/disponibilidade?entrada=${entrada}&saida=${saida}`);
      const j = await res.json();
      if (!res.ok) throw new Error(j.erro);
      setLivres(j.livres);
      setPeriodo({ entrada, saida });
    } catch (e: any) {
      setErro(e?.message || "Não foi possível consultar.");
    } finally {
      setCarregando(false);
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-extrabold">Verificar Disponibilidade</h1>
      <p className="text-lg">
        Check-in a partir das {HORA_CHECKIN} e check-out até as {HORA_CHECKOUT}: o quarto de quem sai
        no dia da sua entrada já aparece como livre.
      </p>

      <form onSubmit={consultar} className="space-y-5">
        <div className="grid gap-6 sm:grid-cols-2">
          <CampoData id="entrada" rotulo="Data de entrada" valor={entrada} onChange={setEntrada} />
          <CampoData id="saida" rotulo="Data de saída" valor={saida} onChange={setSaida} />
        </div>
        <button type="submit" disabled={carregando} className="btn btn-primario w-full">
          {carregando ? "Consultando..." : "🔍 Ver quartos livres"}
        </button>
      </form>

      {erro && <p role="alert" className="rounded-xl border-4 border-red-900 bg-red-100 p-4 text-xl font-bold text-red-900">{erro}</p>}

      {livres && (
        <section aria-live="polite" className="space-y-4">
          <h2 className="text-2xl font-extrabold">
            {livres.length === 0
              ? "Nenhum quarto livre neste período."
              : `${livres.length} quarto${livres.length === 1 ? "" : "s"} livre${livres.length === 1 ? "" : "s"} de ${formatarData(periodo.entrada)} a ${formatarData(periodo.saida)}`}
          </h2>
          <ul className="space-y-3">
            {livres.map((q) => (
              <li key={q.numero} className="flex flex-col gap-3 rounded-2xl border-4 border-black p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="text-xl">
                  <p className="text-3xl font-extrabold">Quarto {q.numero}</p>
                  <p>{q.tipoNome}</p>
                </div>
                <Link
                  href={`/reserva?quarto=${q.numero}&entrada=${periodo.entrada}&saida=${periodo.saida}`}
                  className="btn btn-primario sm:min-w-[12rem]"
                >
                  Reservar
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
