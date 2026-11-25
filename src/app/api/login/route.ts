import { NextRequest, NextResponse } from "next/server";
import { COOKIE_SESSAO, DURACAO_SESSAO_MS, criarToken, senhaConfere } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const corpo = await req.json().catch(() => ({}));
  if (!senhaConfere(corpo?.senha)) {
    return NextResponse.json({ erro: "Senha incorreta." }, { status: 401 });
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE_SESSAO, await criarToken(), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: DURACAO_SESSAO_MS / 1000,
  });
  return res;
}
