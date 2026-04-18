-- ============================================================================
-- SideQuest — Initial Schema (001_init.sql)
-- Run this in your Supabase SQL Editor.
-- ============================================================================

-- Enable required extensions
create extension if not exists "uuid-ossp";

-- ============================================================================
-- ENUMS
-- ============================================================================
create type difficulty_level as enum ('easy', 'medium', 'hard');
create type quest_category as enum ('mental', 'creative', 'adventure', 'social', 'physical');
create type quest_status as enum ('pending', 'approved', 'rejected');
create type completion_status as enum ('pending', 'verified', 'rejected');
create type vote_type as enum ('legit', 'sus');

-- ============================================================================
-- USERS (anonymous identities — no Supabase Auth)
-- ============================================================================
create table users (
  id uuid primary key default uuid_generate_v4(),
  handle text unique not null check (char_length(handle) between 3 and 20),
  emoji text not null default '🎮',
  total_xp integer not null default 0,
  created_at timestamptz not null default now()
);

create index idx_users_handle on users(handle);
create index idx_users_total_xp on users(total_xp desc);

-- ============================================================================
-- QUESTS (the pool the generator pulls from)
-- ============================================================================
create table quests (
  id uuid primary key default uuid_generate_v4(),
  title text not null check (char_length(title) between 3 and 100),
  description text not null check (char_length(description) between 5 and 500),
  difficulty difficulty_level not null,
  category quest_category not null,
  xp_reward integer not null check (xp_reward between 10 and 10000),
  rules text,
  proof_required text default 'Photo evidence required',
  submitted_by uuid references users(id) on delete set null,
  status quest_status not null default 'pending',
  upvotes integer not null default 0,
  times_shown integer not null default 0,
  created_at timestamptz not null default now()
);

create index idx_quests_status on quests(status);
create index idx_quests_difficulty_category on quests(difficulty, category) where status = 'approved';
create index idx_quests_submitted_by on quests(submitted_by);

-- ============================================================================
-- COMPLETIONS (user submissions with photo evidence)
-- ============================================================================
create table completions (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references users(id) on delete cascade,
  quest_id uuid not null references quests(id) on delete cascade,
  evidence_urls text[] not null default '{}',
  caption text check (char_length(caption) <= 280),
  legit_votes integer not null default 0,
  sus_votes integer not null default 0,
  status completion_status not null default 'pending',
  xp_awarded integer not null default 0,
  created_at timestamptz not null default now()
);

create index idx_completions_user on completions(user_id);
create index idx_completions_quest on completions(quest_id);
create index idx_completions_status on completions(status);
create index idx_completions_created on completions(created_at desc);

-- ============================================================================
-- COMPLETION VOTES (LEGIT or SUS)
-- ============================================================================
create table completion_votes (
  user_id uuid not null references users(id) on delete cascade,
  completion_id uuid not null references completions(id) on delete cascade,
  vote vote_type not null,
  created_at timestamptz not null default now(),
  primary key (user_id, completion_id)
);

create index idx_completion_votes_completion on completion_votes(completion_id);

-- ============================================================================
-- QUEST VOTES (upvotes to promote pending quests to approved)
-- ============================================================================
create table quest_votes (
  user_id uuid not null references users(id) on delete cascade,
  quest_id uuid not null references quests(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, quest_id)
);

create index idx_quest_votes_quest on quest_votes(quest_id);

-- ============================================================================
-- COMMENTS (on completions)
-- ============================================================================
create table comments (
  id uuid primary key default uuid_generate_v4(),
  completion_id uuid not null references completions(id) on delete cascade,
  user_id uuid not null references users(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 280),
  created_at timestamptz not null default now()
);

create index idx_comments_completion on comments(completion_id);

-- ============================================================================
-- TRIGGERS & FUNCTIONS
-- ============================================================================

-- Auto-update completion vote counts and verify completion when threshold met
create or replace function handle_completion_vote()
returns trigger as $$
declare
  v_legit_count int;
  v_sus_count int;
  v_total int;
  v_status completion_status;
  v_xp int;
  v_user_id uuid;
begin
  -- Recount votes
  select
    count(*) filter (where vote = 'legit'),
    count(*) filter (where vote = 'sus')
  into v_legit_count, v_sus_count
  from completion_votes
  where completion_id = coalesce(NEW.completion_id, OLD.completion_id);

  v_total := v_legit_count + v_sus_count;

  -- Determine new status
  -- Verified: 5+ legit votes AND >=70% legit ratio
  -- Rejected: 10+ total votes AND sus > legit
  if v_legit_count >= 5 and (v_legit_count::float / v_total) >= 0.7 then
    v_status := 'verified';
  elsif v_total >= 10 and v_sus_count > v_legit_count then
    v_status := 'rejected';
  else
    v_status := 'pending';
  end if;

  -- Update the completion
  update completions
  set legit_votes = v_legit_count,
      sus_votes = v_sus_count,
      status = v_status
  where id = coalesce(NEW.completion_id, OLD.completion_id);

  -- If newly verified, award XP to the completer
  if v_status = 'verified' then
    select c.user_id, q.xp_reward
    into v_user_id, v_xp
    from completions c
    join quests q on q.id = c.quest_id
    where c.id = coalesce(NEW.completion_id, OLD.completion_id)
      and c.xp_awarded = 0;

    if v_xp is not null then
      update completions set xp_awarded = v_xp where id = coalesce(NEW.completion_id, OLD.completion_id);
      update users set total_xp = total_xp + v_xp where id = v_user_id;
    end if;
  end if;

  return NEW;
end;
$$ language plpgsql
set search_path = public;

create trigger trg_completion_vote_insert
  after insert on completion_votes
  for each row execute function handle_completion_vote();

create trigger trg_completion_vote_delete
  after delete on completion_votes
  for each row execute function handle_completion_vote();

-- Auto-promote quest from pending to approved when upvotes >= 10
create or replace function handle_quest_vote()
returns trigger as $$
declare
  v_count int;
begin
  select count(*) into v_count from quest_votes where quest_id = NEW.quest_id;

  update quests
  set upvotes = v_count,
      status = case when v_count >= 10 and status = 'pending' then 'approved' else status end
  where id = NEW.quest_id;

  return NEW;
end;
$$ language plpgsql
set search_path = public;

create trigger trg_quest_vote_insert
  after insert on quest_votes
  for each row execute function handle_quest_vote();

-- ============================================================================
-- ROW LEVEL SECURITY
-- Enabled but permissive for MVP. Server-side API routes do validation.
-- ============================================================================

alter table users enable row level security;
alter table quests enable row level security;
alter table completions enable row level security;
alter table completion_votes enable row level security;
alter table quest_votes enable row level security;
alter table comments enable row level security;

-- Public read access
create policy "Public read users"        on users        for select using (true);
create policy "Public read quests"       on quests       for select using (status = 'approved' or status = 'pending');
create policy "Public read completions"  on completions  for select using (true);
create policy "Public read votes"        on completion_votes for select using (true);
create policy "Public read quest votes"  on quest_votes  for select using (true);
create policy "Public read comments"     on comments     for select using (true);

-- Writes happen via service role from API routes (bypasses RLS)
-- No INSERT/UPDATE/DELETE policies for anon role.

-- ============================================================================
-- STORAGE BUCKET POLICY
-- Run this AFTER creating the 'quest-evidence' bucket in Supabase Storage UI.
-- ============================================================================

-- Public read access to quest evidence
-- (Set bucket to public in Supabase Dashboard → Storage → quest-evidence → Settings)

-- ============================================================================
-- HELPFUL VIEWS
-- ============================================================================

create or replace view leaderboard
with (security_invoker = true) as
select
  u.id,
  u.handle,
  u.emoji,
  u.total_xp,
  count(distinct c.id) filter (where c.status = 'verified') as completed_quests,
  rank() over (order by u.total_xp desc) as rank
from users u
left join completions c on c.user_id = u.id
group by u.id, u.handle, u.emoji, u.total_xp
order by u.total_xp desc;

create or replace view quest_stats
with (security_invoker = true) as
select
  q.id,
  q.title,
  q.difficulty,
  q.category,
  q.xp_reward,
  q.status,
  count(distinct c.id) as total_attempts,
  count(distinct c.id) filter (where c.status = 'verified') as verified_completions
from quests q
left join completions c on c.quest_id = q.id
group by q.id;

-- ============================================================================
-- DONE
-- ============================================================================
-- Next step: run 002_seed.sql to populate starter quests.
