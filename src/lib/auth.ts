// Autenticação simples: administrador único, sessão em cookie assinado (HMAC-SHA256).
// Usa Web Crypto, então funciona tanto no middleware (Edge) quanto nas rotas de API.

export const COOKIE_SESSAO = "pousada_sessao";
export const DURACAO_SESSAO_MS = 7 * 24 * 60 * 60 * 1000; // 7 dias

const SENHA_ADMIN = () => process.env.ADMIN_PASSWORD || "12345678";
const SEGREDO = () => process.env.SESSION_SECRET || "segredo-padrao-troque-em-producao";

const enc = new TextEncoder();

async function assinar(texto: string): Promise<string> {
  const chave = await crypto.subtle.importKey(
    "raw",
    enc.encode(SEGREDO()),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", chave, enc.encode(texto));
  return Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function iguais(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export function senhaConfere(senha: unknown): boolean {
  return typeof senha === "string" && iguais(senha, SENHA_ADMIN());
}

export async function criarToken(): Promise<string> {
  const expira = String(Date.now() + DURACAO_SESSAO_MS);
  return `${expira}.${await assinar(expira)}`;
}

export async function tokenValido(token: string | undefined): Promise<boolean> {
  if (!token) return false;
  const [expira, assinatura] = token.split(".");
  if (!expira || !assinatura) return false;
  if (!iguais(assinatura, await assinar(expira))) return false;
  return Number(expira) > Date.now();
}
