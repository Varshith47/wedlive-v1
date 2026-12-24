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
create policy manage_replies on public.wl_responses for all to authenticated using(exists(select 1 from public.events e where e.id=event_id and e.owner_id=(select auth.uid())));
drop policy if exists see_hits on public.wl_views;
create policy see_hits on public.wl_views for select to authenticated using(exists(select 1 from public.events e where e.id=event_id and e.owner_id=(select auth.uid())));
drop policy if exists see_payments on public.wl_payments;
create policy see_payments on public.wl_payments for select to authenticated using(owner_id=(select auth.uid()));
create schema if not exists wl_private;
revoke all on schema wl_private from public;
grant usage on schema wl_private to anon,authenticated;
create or replace function wl_private.guest_action(eid text,action text,visitor text default '',body text default '',seats integer default 0)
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
revoke all on function wl_private.guest_action(text,text,text,text,integer) from public;
grant execute on function wl_private.guest_action(text,text,text,text,integer) to authenticated,anon;
create or replace function public.wl_guest(eid text,action text,visitor text default '',body text default '',seats integer default 0)
returns jsonb language sql security invoker set search_path='' as $$
select wl_private.guest_action(eid,action,visitor,body,seats)
$$;
revoke all on function public.wl_guest(text,text,text,text,integer) from public;
grant execute on function public.wl_guest(text,text,text,text,integer) to authenticated,anon;
create table if not exists public.wl_directory(
 owner_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
 name text not null check(length(name) between 1 and 90), city text not null check(length(city) between 1 and 70),
 phone text not null check(phone ~ '^[0-9]{8,15}$'), portfolio text not null default '' check(portfolio='' or portfolio like 'https://%')
);
alter table public.wl_directory enable row level security;
revoke all on public.wl_directory from public, anon,authenticated;
grant select on public.wl_directory to anon,authenticated;
grant insert,update,delete on public.wl_directory to authenticated;
drop policy if exists public_listings on public.wl_directory;
create policy public_listings on public.wl_directory for select using(true);
drop policy if exists my_listing on public.wl_directory;
create policy my_listing on public.wl_directory for all to authenticated using(owner_id=(select auth.uid())) with check(owner_id=(select auth.uid()));
create table if not exists public.wl_referrals(
 member uuid primary key default auth.uid() references auth.users(id) on delete cascade,
 partner uuid not null references auth.users(id) on delete cascade,
 created_at timestamptz default now(),check(member<>partner)
);
alter table public.wl_referrals enable row level security;
revoke all on public.wl_referrals from public,anon,authenticated;
grant select,insert on public.wl_referrals to authenticated;
drop policy if exists join_partner on public.wl_referrals;
create policy join_partner on public.wl_referrals for insert to authenticated with check(member=(select auth.uid()));
drop policy if exists partner_stats on public.wl_referrals;
create policy partner_stats on public.wl_referrals for select to authenticated using(partner=(select auth.uid()) or member=(select auth.uid()));

create index if not exists wl_payments_owner on public.wl_payments(owner_id,paid_at);
create index if not exists wl_referrals_partner on public.wl_referrals(partner);
-- No charges or quotas until the operator enables enforcement after testing.
create table if not exists wl_private.settings(id boolean primary key check(id),enforce_plans boolean not null default false);
insert into wl_private.settings values(true,false) on conflict do nothing;
create table if not exists wl_private.usage(owner_id uuid not null references auth.users(id) on delete cascade,event_id text not null,payment text,primary key(owner_id,event_id));
revoke all on wl_private.usage,wl_private.settings from public,authenticated,anon;
insert into wl_private.usage select owner_id,id,'legacy' from public.events where status='published' on conflict do nothing;
create or replace function wl_private.check_publish() returns trigger language plpgsql security definer set search_path='' as $$
declare credit text;
begin
if new.status<>'published' or not (select enforce_plans from wl_private.settings where id) then return new;end if;
if auth.uid() is distinct from new.owner_id then raise exception 'Studio ownership required';end if;
perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtext(new.owner_id::text));
if exists(select from wl_private.usage where owner_id=new.owner_id and event_id=new.id) then return new;end if;
if exists(select from wl_private.usage where owner_id=new.owner_id and payment is null) then
select payment_id into credit from public.wl_payments p where p.owner_id=new.owner_id and
 (p.plan<>'Studio Pro' or p.paid_at+interval '1 month'>now()) and
 (select count(*) from wl_private.usage u where u.owner_id=new.owner_id and u.payment=p.payment_id)<case when p.plan='Studio Pro' then 10 else 1 end
order by (p.plan='Studio Pro') desc,p.paid_at limit 1;
if credit is null then raise exception 'No event credits left. See Invoices & plans.';end if;
end if;
insert into wl_private.usage values(new.owner_id,new.id,credit);
return new;
end $$;
revoke execute on function wl_private.check_publish() from public,anon,authenticated;
drop trigger if exists wl_publish on public.events;
create trigger wl_publish after insert or update of status on public.events for each row execute function wl_private.check_publish();
commit;
