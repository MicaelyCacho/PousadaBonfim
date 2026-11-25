import { createClient, SupabaseClient } from "@supabase/supabase-js";

let cliente: SupabaseClient | null = null;

// Uso exclusivo no servidor (rotas de API). A chave service_role nunca vai para o navegador.
export function supabase(): SupabaseClient {
  if (cliente) return cliente;
  const url = process.env.SUPABASE_URL;
  const chave = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !chave) {
    throw new Error("Variáveis SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY não configuradas.");
  }
  cliente = createClient(url, chave, { auth: { persistSession: false } });
  return cliente;
}
