"use client";

import { FormEvent, useState } from "react";

interface Props {
  titulo: string;
  descricao: string;
  textoConfirmar: string;
  onConfirmar: (senha: string) => Promise<string | null>; // devolve mensagem de erro ou null
  onCancelar: () => void;
}

export default function ModalSenha({ titulo, descricao, textoConfirmar, onConfirmar, onCancelar }: Props) {
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);

  async function enviar(e: FormEvent) {
    e.preventDefault();
    setErro("");
    setEnviando(true);
    const msg = await onConfirmar(senha);
    setEnviando(false);
    if (msg) setErro(msg);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" role="dialog" aria-modal="true" aria-labelledby="modal-titulo">
      <form onSubmit={enviar} className="w-full max-w-lg space-y-5 rounded-2xl border-4 border-black bg-white p-6">
        <h2 id="modal-titulo" className="text-3xl font-extrabold">{titulo}</h2>
        <p className="text-xl">{descricao}</p>
        <div>
          <label htmlFor="senha-confirmacao" className="rotulo">Digite a senha novamente</label>
          <input
            id="senha-confirmacao"
            type="password"
            autoFocus
            className="campo"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
          />
        </div>
        {erro && (
          <p role="alert" className="rounded-xl border-4 border-red-900 bg-red-100 p-3 text-xl font-bold text-red-900">
            {erro}
          </p>
        )}
        <div className="flex flex-col gap-3 sm:flex-row">
          <button type="button" onClick={onCancelar} className="btn btn-neutro flex-1">Cancelar</button>
          <button type="submit" disabled={enviando || !senha} className="btn btn-perigo flex-1">
            {enviando ? "Aguarde..." : textoConfirmar}
          </button>
        </div>
      </form>
    </div>
  );
}
