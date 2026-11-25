-- Execute este script no Supabase: SQL Editor > New query > Run
-- (Se a tabela já existia de uma versão anterior, execute supabase/migracao_v2.sql em vez deste.)

create extension if not exists btree_gist;

create table if not exists public.reservas (
  id uuid primary key default gen_random_uuid(),
  quarto text not null,
  tipo_quarto text not null,
  config_cama text not null,
  nome_cliente text not null,
  telefone text not null,
  data_entrada date not null,
  data_saida date not null,
  origem text not null check (origem in ('BOOKING', 'DIRETO')),
  observacoes varchar(100) not null default '',
  valor numeric(10,2) not null default 0,
  entrou boolean not null default false,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now(),

  constraint saida_apos_entrada check (data_saida > data_entrada),

  -- Impede reservas sobrepostas no mesmo quarto.
  -- O intervalo é [entrada, saida): a data de saída fica livre, então um hóspede
  -- pode sair às 10h e outro entrar às 13h do mesmo dia sem conflito.
  constraint sem_sobreposicao exclude using gist (
    quarto with =,
    daterange(data_entrada, data_saida, '[)') with &&
  )
);

create index if not exists reservas_datas_idx on public.reservas (data_entrada, data_saida);

-- O acesso é feito apenas pelo servidor (service_role). Bloqueia acesso direto pela chave pública.
alter table public.reservas enable row level security;
