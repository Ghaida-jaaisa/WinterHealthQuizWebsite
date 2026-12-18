-- Quiz data. Only the Next.js server (secret key) touches these tables:
-- RLS is on with no policies, and the public API roles get no grants.

create table public.quiz_questions (
  id uuid primary key default gen_random_uuid(),
  legacy_id text unique, -- Payload document id, kept so the import can be re-run safely
  prompt text not null check (char_length(btrim(prompt)) between 1 and 300),
  topic text not null check (topic in ('health', 'road')),
  options text[] not null check (cardinality(options) = 4),
  correct smallint not null check (correct between 0 and 3),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index quiz_questions_order on public.quiz_questions (created_at, id);

create table public.quiz_results (
  id uuid primary key default gen_random_uuid(),
  legacy_id text unique,
  attempt_key text not null unique,
  score integer not null check (score >= 0),
  total integer not null check (total between 1 and 15),
  created_at timestamptz not null default now(),
  check (score <= total)
);

alter table public.quiz_questions enable row level security;
alter table public.quiz_results enable row level security;
revoke all on public.quiz_questions, public.quiz_results from anon, authenticated;
