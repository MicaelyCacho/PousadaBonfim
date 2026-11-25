-- Execute no Supabase (SQL Editor > New query > Run) se você JÁ tinha criado a tabela antes.
-- Adiciona o valor da reserva e o controle "hóspede já entrou". Pode ser executado mais de uma vez.

alter table public.reservas add column if not exists valor numeric(10,2) not null default 0;
alter table public.reservas add column if not exists entrou boolean not null default false;
