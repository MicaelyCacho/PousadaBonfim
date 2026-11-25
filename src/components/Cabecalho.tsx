"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

export default function Cabecalho() {
  const pathname = usePathname();
  const router = useRouter();

  if (pathname === "/login") return null;

  async function sair() {
    await fetch("/api/logout", { method: "POST" });
    router.replace("/login");
    router.refresh();
  }

  const aba = (href: string, texto: string) => {
    const ativa = pathname === href;
    return (
      <Link
        href={href}
        aria-current={ativa ? "page" : undefined}
        className={`btn ${ativa ? "btn-primario" : "btn-neutro"} flex-1`}
      >
        {texto}
      </Link>
    );
  };

  return (
    <header className="border-b-4 border-black bg-white">
      <nav aria-label="Menu principal" className="mx-auto flex max-w-5xl flex-wrap gap-3 px-4 py-4">
        {aba("/", "📅 Calendário")}
        {aba("/disponibilidade", "🔍 Disponibilidade")}
        <button type="button" onClick={sair} className="btn btn-neutro">
          Sair
        </button>
      </nav>
    </header>
  );
}
