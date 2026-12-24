-- Run in the Supabase SQL editor on a new project. No service-role key needed.
create table if not exists public.studios (
 owner_id uuid primary key references auth.users(id) on delete cascade,
 name text not null, logo text not null default '', phone text not null default '', accent text not null default ''
);
create table if not exists public.events (
 id text primary key, owner_id uuid not null references auth.users(id) on delete cascade,
 bride text not null, groom text not null, date date not null, time text not null default '',
 venue text not null default '', city text not null default '', message text not null default '',
 stream text not null default '', theme text not null check(theme in ('ivory','royal','garden')),
 status text not null check(status in ('draft','published')),
 studio jsonb not null, created_at timestamptz not null default now()
);
create index if not exists events_by_owner on public.events(owner_id);
alter table public.studios enable row level security;
alter table public.events enable row level security;
create policy "Studio owner reads own studio" on public.studios for select to authenticated using (auth.uid()=owner_id);
create policy "Studio owner inserts own studio" on public.studios for insert to authenticated with check (auth.uid()=owner_id);
create policy "Studio owner updates own studio" on public.studios for update to authenticated using (auth.uid()=owner_id) with check (auth.uid()=owner_id);
create policy "Studio owner reads own events" on public.events for select to authenticated using (auth.uid()=owner_id);
create policy "Anyone reads published events" on public.events for select to anon,authenticated using (status='published');
create policy "Studio owner inserts own events" on public.events for insert to authenticated with check (auth.uid()=owner_id);
create policy "Studio owner updates own events" on public.events for update to authenticated using (auth.uid()=owner_id) with check (auth.uid()=owner_id);
create policy "Studio owner deletes own events" on public.events for delete to authenticated using (auth.uid()=owner_id);
grant select on public.events to anon;
grant select,insert,update,delete on public.events to authenticated;
grant select,insert,update on public.studios to authenticated;
