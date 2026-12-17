-- 聴取実験: 参加者 ID（フォーム発行ラベル）と listen session

create table if not exists public.participants (
  id uuid primary key default gen_random_uuid(),
  label text not null,
  created_at timestamptz not null default now()
);

create index if not exists participants_label_created_idx
  on public.participants (label, created_at desc);

create table if not exists public.listen_sessions (
  id uuid primary key default gen_random_uuid(),
  participant_id uuid not null references public.participants (id) on delete cascade,
  texts text[] not null,
  created_at timestamptz not null default now(),
  constraint listen_sessions_texts_len check (cardinality(texts) = 6)
);

create index if not exists listen_sessions_participant_idx
  on public.listen_sessions (participant_id, created_at desc);

-- 参加者生成を許す（管理者 Google 行は従来どおり user_id）
alter table public.generations
  alter column user_id drop not null;

alter table public.generations
  add column if not exists participant_id uuid references public.participants (id) on delete set null;

alter table public.generations
  add column if not exists listen_session_id uuid references public.listen_sessions (id) on delete set null;

alter table public.generations
  add column if not exists text_index int;

alter table public.generations
  add column if not exists slot int;

create index if not exists generations_session_slot_idx
  on public.generations (listen_session_id, slot, created_at desc);

alter table public.participants enable row level security;
alter table public.listen_sessions enable row level security;

-- 読み書きは service role（ローカル API）。anon / authenticated は触らない。
