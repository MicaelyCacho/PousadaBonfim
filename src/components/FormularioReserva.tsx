"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { QUARTOS, TIPOS_QUARTO, buscarQuarto } from "@/lib/quartos";
import CampoData from "./CampoData";
import { contarNoites } from "@/lib/datas";
import { formatarReais, lerValor, valorParaCampo } from "@/lib/dinheiro";
import { HORA_CHECKIN, HORA_CHECKOUT, type Origem, type Reserva } from "@/lib/tipos";

export default function FormularioReserva() {
  const router = useRouter();
  const params = useSearchParams();
  const idEdicao = params.get("id");

  const [quarto, setQuarto] = useState(params.get("quarto") ?? "");
  const [cama, setCama] = useState("");
  const [nome, setNome] = useState("");
  const [telefone, setTelefone] = useState("");
  const [entrada, setEntrada] = useState(params.get("entrada") ?? "");
  const [saida, setSaida] = useState(params.get("saida") ?? "");
  const [origem, setOrigem] = useState<Origem | "">("");
  const [valor, setValor] = useState(""); // valor da DIÁRIA digitado
  const [obs, setObs] = useState("");
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [carregando, setCarregando] = useState(!!idEdicao);

  useEffect(() => {
    if (!idEdicao) return;
    fetch(`/api/reservas/${idEdicao}`)
      .then(async (res) => {
        const j = await res.json();
        if (!res.ok) throw new Error(j.erro);
        const r: Reserva = j.reserva;
        setQuarto(r.quarto); setCama(r.config_cama); setNome(r.nome_cliente);
        setTelefone(r.telefone); setEntrada(r.data_entrada); setSaida(r.data_saida);
        setOrigem(r.origem); setObs(r.observacoes);
        // O banco guarda o TOTAL; o campo do formulário mostra a diária (total ÷ número de dias).
        const n = contarNoites(r.data_entrada, r.data_saida);
        setValor(valorParaCampo(n > 0 ? Math.round((r.valor / n) * 100) / 100 : r.valor));
      })
      .catch((e) => setErro(e.message || "Não foi possível carregar a reserva."))
      .finally(() => setCarregando(false));
  }, [idEdicao]);

  const tipo = buscarQuarto(quarto)?.tipo;
  const opcoesCama: readonly string[] = tipo ? TIPOS_QUARTO[tipo].opcoesCama : [];

  // Quando o quarto muda, mantém a cama só se ainda for válida; se há uma única opção, já seleciona.
  useEffect(() => {
    if (!tipo) { setCama(""); return; }
    if (!opcoesCama.includes(cama)) setCama(opcoesCama.length === 1 ? opcoesCama[0] : "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quarto]);

  // Total mostrado na tela: diária × número de dias.
  const noites = contarNoites(entrada, saida);
  const diaria = valor.trim() === "" ? 0 : lerValor(valor);
  const totalPrevisto = diaria !== null ? Math.round(diaria * noites * 100) / 100 : 0;

  async function salvar(e: FormEvent) {
    e.preventDefault();
    setErro("");
    if (!entrada || !saida) { setErro("Preencha a data de entrada e a data de saída no formato dd/mm/aaaa."); return; }
    if (!origem) { setErro("Escolha a origem da reserva (Booking.com ou Direto)."); return; }
    const valorNumero = valor.trim() === "" ? 0 : lerValor(valor);
    if (valorNumero === null) { setErro("Informe o valor da diária só com números, por exemplo 450,00."); return; }
    setEnviando(true);
    try {
      const res = await fetch(idEdicao ? `/api/reservas/${idEdicao}` : "/api/reservas", {
        method: idEdicao ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          quarto, config_cama: cama, nome_cliente: nome, telefone,
          data_entrada: entrada, data_saida: saida, origem, valor: valorNumero, observacoes: obs,
        }),
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) { setErro(j.erro ?? "Não foi possível salvar."); return; }
      router.push("/");
      router.refresh();
    } catch {
      setErro("Sem conexão. Verifique a internet e tente de novo.");
    } finally {
      setEnviando(false);
    }
  }

  if (carregando) return <p className="text-xl">Carregando...</p>;

  return (
    <form onSubmit={salvar} className="space-y-6">
      <h1 className="text-3xl font-extrabold">{idEdicao ? "Editar Reserva" : "Nova Reserva"}</h1>
      <p className="text-lg">Check-in a partir das {HORA_CHECKIN}. Check-out até as {HORA_CHECKOUT}.</p>

      <div>
        <label htmlFor="quarto" className="rotulo">Quarto</label>
        <select id="quarto" required className="campo" value={quarto} onChange={(e) => setQuarto(e.target.value)}>
          <option value="">Escolha o quarto...</option>
          {QUARTOS.map((q) => (
            <option key={q.numero} value={q.numero}>
              Quarto {q.numero} — {TIPOS_QUARTO[q.tipo].nome}
            </option>
          ))}
        </select>
      </div>

      {/*  <div>
        <label htmlFor="cama" className="rotulo">Disposição das camas</label>
        <select id="cama" required className="campo" value={cama} onChange={(e) => setCama(e.target.value)} disabled={!tipo}>
          <option value="">{tipo ? "Escolha as camas..." : "Escolha o quarto primeiro"}</option>
          {opcoesCama.map((o) => <option key={o} value={o}>{o}</option>)}
        </select>
      </div>
      */}

      <div>
        <label htmlFor="cama" className="rotulo">Disposição das camas</label>
        <input
          id="cama"
          required
          maxLength={100}
          placeholder="Ex.: 1 casal + 1 solteiro"
          className="campo"
          value={cama}
          onChange={(e) => setCama(e.target.value)}
        />
      </div>

      <div>
        <label htmlFor="nome" className="rotulo">Nome do cliente</label>
        <input id="nome" required maxLength={120} className="campo" value={nome} onChange={(e) => setNome(e.target.value)} />
      </div>

      <div>
        <label htmlFor="telefone" className="rotulo">Telefone com DDD (opcional)</label>
        <input id="telefone" type="tel" inputMode="tel" maxLength={30} className="campo" value={telefone} onChange={(e) => setTelefone(e.target.value)} />
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <CampoData id="entrada" rotulo="Data de entrada" valor={entrada} onChange={setEntrada} />
        <CampoData id="saida" rotulo="Data de saída" valor={saida} onChange={setSaida} />
      </div>

      <div>
        <label htmlFor="valor" className="rotulo">Valor da diária (R$)</label>
        <input
          id="valor"
          type="text"
          inputMode="decimal"
          placeholder="Ex.: 450,00"
          className="campo"
          value={valor}
          onChange={(e) => setValor(e.target.value.replace(/[^\d.,]/g, ""))}
        />
        <p className="mt-1 text-lg">
          {noites > 0 && diaria
            ? `${noites} diária${noites === 1 ? "" : "s"} × ${formatarReais(diaria)} = total de ${formatarReais(totalPrevisto)}`
            : "Valor cobrado por dia. O total é calculado sozinho pelas datas. Pode deixar em branco se ainda não souber."}
        </p>
      </div>

      <fieldset>
        <legend className="rotulo">Origem da reserva</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          {([["BOOKING", "Booking.com"], ["DIRETO", "Direto"]] as const).map(([opcao, texto]) => (
            <label
              key={opcao}
              className={`flex min-h-[3.5rem] cursor-pointer items-center gap-3 rounded-xl border-4 border-black px-4 py-3 text-xl font-bold ${
                origem === opcao ? "bg-blue-900 text-white" : "bg-white"
              }`}
            >
              <input type="radio" name="origem" className="h-7 w-7" checked={origem === opcao} onChange={() => setOrigem(opcao)} />
              {texto}
            </label>
          ))}
        </div>
      </fieldset>

      <div>
        <label htmlFor="obs" className="rotulo">Observações (opcional)</label>
        <textarea id="obs" rows={3} maxLength={100} className="campo" value={obs} onChange={(e) => setObs(e.target.value)} />
        <p className="mt-1 text-lg">{obs.length} de 100 letras</p>
      </div>

      {erro && (
        <p role="alert" className="rounded-xl border-4 border-red-900 bg-red-100 p-4 text-xl font-bold text-red-900">{erro}</p>
      )}

      <div className="flex flex-col gap-3 sm:flex-row">
        <Link href="/" className="btn btn-neutro flex-1">Cancelar</Link>
        <button type="submit" disabled={enviando} className="btn btn-primario flex-1">
          {enviando ? "Salvando..." : idEdicao ? "Salvar alterações" : "Salvar reserva"}
        </button>
      </div>
    </form>
  );
}
