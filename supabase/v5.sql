-- Apply after V1. Existing event rows and share links remain intact.
begin;
create table if not exists public.wl_responses(
 id uuid primary key default gen_random_uuid(),event_id text not null references public.events(id) on delete cascade,
 guest text not null check(length(guest) between 1 and 70),wish text not null check(length(wish)<=400),
 attending integer not null check(attending between 0 and 12),approved boolean not null default false,created_at timestamptz default now());
create index if not exists wl_responses_event on public.wl_responses(event_id,created_at);
create table if not exists public.wl_views(event_id text references public.events(id) on delete cascade,day date default current_date,hits bigint default 1,primary key(event_id,day));
create table if not exists public.wl_payments(payment_id text primary key,owner_id uuid not null references auth.users(id),plan text not null,amount integer not null,paid_at timestamptz default now(),order_id text unique not null);
alter table public.wl_responses enable row level security;
alter table public.wl_views enable row level security;
alter table public.wl_payments enable row level security;
revoke all on public.wl_responses,public.wl_views,public.wl_payments from public,anon,authenticated;
grant select on public.wl_responses,public.wl_views,public.wl_payments to authenticated;
grant update(approved),delete on public.wl_responses to authenticated;
grant select,insert on public.wl_payments to service_role;
drop policy if exists manage_replies on public.wl_responses;
create policy manage_replies on public.wl_responses for all to authenticated using(exists(select 1 from public.events e where e.id=event_id and e.owner_id=auth.uid()));
drop policy if exists see_hits on public.wl_views;
create policy see_hits on public.wl_views for select to authenticated using(exists(select 1 from public.events e where e.id=event_id and e.owner_id=auth.uid()));
drop policy if exists see_payments on public.wl_payments;
create policy see_payments on public.wl_payments for select to authenticated using(owner_id=auth.uid());
create or replace function public.wl_guest(eid text,action text,visitor text default '',body text default '',seats integer default 0)
returns jsonb language plpgsql security definer set search_path='' as $$
declare enabled boolean;
begin
select coalesce(e.studio#>>'{details,book}','false')='true' into enabled from public.events e where e.id=eid and e.status='published';
if not found then raise exception 'Event unavailable'; end if;
if action='view' then
insert into public.wl_views(event_id) values(eid) on conflict(event_id,day) do update set hits=public.wl_views.hits+1;
return 'true';
end if;
if not enabled then raise exception 'Guest book closed'; end if;
if action='reply' then
perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtext(eid));
if (select count(*) from public.wl_responses where event_id=eid and created_at>now()-interval '1 minute')>=40 then raise exception 'Please try later';end if;
insert into public.wl_responses(event_id,guest,wish,attending)values(eid,trim(visitor),trim(body),seats);
end if;
return coalesce((select jsonb_agg(jsonb_build_object('guest',guest,'wish',wish)) from (select guest,wish from public.wl_responses where event_id=eid and approved and wish<>'' order by created_at desc limit 100) a),'[]'::jsonb);
end $$;
revoke all on function public.wl_guest(text,text,text,text,integer) from public;
grant execute on function public.wl_guest(text,text,text,text,integer) to authenticated,anon;
commit;
