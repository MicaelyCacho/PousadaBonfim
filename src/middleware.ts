import { NextRequest, NextResponse } from "next/server";
import { COOKIE_SESSAO, tokenValido } from "@/lib/auth";

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const publico = pathname === "/login" || pathname === "/api/login";
  const logado = await tokenValido(req.cookies.get(COOKIE_SESSAO)?.value);

  if (publico) {
    if (logado && pathname === "/login") return NextResponse.redirect(new URL("/", req.url));
    return NextResponse.next();
  }
  if (logado) return NextResponse.next();

  if (pathname.startsWith("/api/")) {
    return NextResponse.json({ erro: "Sessão expirada. Entre novamente." }, { status: 401 });
  }
  return NextResponse.redirect(new URL("/login", req.url));
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
