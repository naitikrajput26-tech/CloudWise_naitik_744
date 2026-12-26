create table if not exists scenarios (id uuid primary key default gen_random_uuid(), data jsonb not null, created_at timestamptz not null default now());
