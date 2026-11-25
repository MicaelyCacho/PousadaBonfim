"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export default function Login() {
  const router = useRouter();
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);

  async function entrar(e: FormEvent) {
    e.preventDefault();
    setErro("");
    setEnviando(true);
    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ senha }),
      });
      if (res.ok) {
        router.replace("/");
        router.refresh();
      } else {
        const j = await res.json().catch(() => ({}));
        setErro(j.erro ?? "Não foi possível entrar.");
      }
    } catch {
      setErro("Sem conexão. Verifique a internet e tente de novo.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="mx-auto mt-10 max-w-lg rounded-2xl border-4 border-black p-6">
      <h1 className="mb-6 text-3xl font-extrabold">Reservas da Pousada</h1>
      <form onSubmit={entrar} className="space-y-5">
        <div>
          <label htmlFor="senha" className="rotulo">Digite a senha</label>
          <input
            id="senha"
            type="password"
            autoFocus
            autoComplete="current-password"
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
        <button type="submit" disabled={enviando || !senha} className="btn btn-primario w-full">
          {enviando ? "Entrando..." : "Entrar"}
        </button>
      </form>
    </div>
  );
}
