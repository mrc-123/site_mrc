begin;

create table public.project_contracts_publication (
  project_id bigint primary key references public.projects(id) on delete cascade,
  source_project_id text not null,
  units jsonb not null default '{}'::jsonb check (jsonb_typeof(units) = 'object'),
  revision uuid not null default gen_random_uuid()
);

alter table public.project_contracts_publication enable row level security;
revoke all on public.project_contracts_publication from public, anon, authenticated;
grant select, insert, update on public.project_contracts_publication to service_role;

commit;
