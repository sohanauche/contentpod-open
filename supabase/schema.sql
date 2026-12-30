-- ContentPod database setup. Paste all of this into Supabase > SQL Editor > New query, then click Run.

-- 1. Each user's brand profile. Users can only see and change their own.
create table if not exists public.brands (
  user_id uuid primary key references auth.users on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.brands enable row level security;
drop policy if exists "Users manage their own brand" on public.brands;
create policy "Users manage their own brand" on public.brands
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- 2. Daily usage counts. Users can read their own; only the server can change them.
create table if not exists public.usage (
  user_id uuid not null references auth.users on delete cascade,
  day date not null default (now() at time zone 'utc')::date,
  count int not null default 0,
  primary key (user_id, day)
);
alter table public.usage enable row level security;
drop policy if exists "Users read their own usage" on public.usage;
create policy "Users read their own usage" on public.usage
  for select using (auth.uid() = user_id);

-- 3. Take one credit. Returns credits left today, or -1 if the daily limit is reached.
create or replace function public.consume_credit(uid uuid, daily_limit int)
returns int language plpgsql security definer set search_path = public as $$
declare used int;
begin
  insert into public.usage (user_id, day, count)
  values (uid, (now() at time zone 'utc')::date, 1)
  on conflict (user_id, day) do update set count = public.usage.count + 1
    where public.usage.count < daily_limit
  returning count into used;
  if used is null then return -1; end if;
  return daily_limit - used;
end $$;

-- 4. Give a credit back when the AI fails, so users aren't charged for errors.
create or replace function public.refund_credit(uid uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  update public.usage set count = greatest(count - 1, 0)
  where user_id = uid and day = (now() at time zone 'utc')::date;
end $$;

-- Only the server (service role) may run these two functions.
revoke all on function public.consume_credit(uuid, int) from public, anon, authenticated;
revoke all on function public.refund_credit(uuid) from public, anon, authenticated;
grant execute on function public.consume_credit(uuid, int) to service_role;
grant execute on function public.refund_credit(uuid) to service_role;

-- 5. Let the app reach its tables. Newer Supabase projects don't allow this by default.
-- Row-level security above still limits each person to their own rows.
grant usage on schema public to authenticated, service_role;
grant select, insert, update, delete on public.brands to authenticated;
grant select on public.usage to authenticated;
revoke all on public.brands, public.usage from anon;

-- ADMIN: to see how the app is being used, run this any time in the SQL Editor:
-- select day, count(distinct user_id) as active_users, sum(count) as generations
-- from public.usage group by day order by day desc limit 30;
