-- Apply once after v5.sql. Configure the owner separately, never from a public request.
create table wl_private.operator(
 singleton boolean primary key default true check(singleton),
 email text not null, bound uuid unique, merchant text not null default 'wedlive',
 vpa text not null default ''
);
create table wl_private.applications(
 uid uuid primary key references auth.users(id) on delete cascade,
 title text not null check(length(title) between 2 and 90),
 phone text not null check(length(phone) between 7 and 24),
 status text not null default 'pending' check(status in ('pending','approved','rejected','suspended')),
 created timestamptz default now(),decision timestamptz
);
create table wl_private.claims(
 id uuid primary key default gen_random_uuid(),uid uuid references auth.users(id) not null,
 plan text not null,amount integer not null,utr text not null check(utr ~ '^[0-9]{12}$'),
 status text not null default 'pending' check(status in ('pending','approved','rejected')),
 created timestamptz default now(),decision timestamptz
);
create unique index unique_paid_reference on wl_private.claims(utr) where status='approved';
create unique index unique_open_reference on wl_private.claims(uid,utr) where status='pending';
create index claims_by_owner on wl_private.claims(uid);
create table wl_private.broadcast(
 eid text primary key references public.events(id) on delete cascade,
 secret uuid unique not null, video text not null, changed timestamptz default now()
);
revoke all on wl_private.operator,wl_private.applications,wl_private.claims,wl_private.broadcast from public,anon,authenticated;
create function wl_private.allowed() returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from wl_private.applications where uid=auth.uid() and status='approved')
 or exists(select 1 from wl_private.operator o join auth.users u on u.id=o.bound where u.id=auth.uid() and lower(u.email)=o.email and u.email_confirmed_at is not null)
$$;
revoke all on function wl_private.allowed() from public,anon;
grant execute on function wl_private.allowed() to authenticated;
do $$
declare t text;
begin
foreach t in array array['events','studios','wl_directory','wl_referrals','wl_responses','wl_views','wl_payments'] loop
 execute format('create policy wl_approved_only on public.%I as restrictive for all to authenticated using ((select wl_private.allowed())) with check ((select wl_private.allowed()))',t);
end loop;
end $$;
-- Guests and applicants retain the same read access to published invitations and opt-in listings.
drop policy wl_approved_only on public.events;
create policy wl_event_gate on public.events as restrictive for all to authenticated using (status='published' or (select wl_private.allowed())) with check ((select wl_private.allowed()));
create policy wl_change_gate on public.events as restrictive for update to authenticated using ((select wl_private.allowed())) with check ((select wl_private.allowed()));
create policy wl_delete_gate on public.events as restrictive for delete to authenticated using ((select wl_private.allowed()));
drop policy wl_approved_only on public.wl_directory;
create policy wl_listing_insert on public.wl_directory as restrictive for insert to authenticated with check ((select wl_private.allowed()));
create policy wl_listing_update on public.wl_directory as restrictive for update to authenticated using ((select wl_private.allowed())) with check ((select wl_private.allowed()));
create policy wl_listing_delete on public.wl_directory as restrictive for delete to authenticated using ((select wl_private.allowed()));
create function wl_private.erase_key() returns trigger language plpgsql security definer set search_path='' as $$
begin delete from vault.secrets where id=old.secret;return old;end $$;
revoke all on function wl_private.erase_key() from public,anon,authenticated;
create trigger clear_vault after delete on wl_private.broadcast for each row execute function wl_private.erase_key();
create function wl_private.keep_video() returns trigger language plpgsql security definer set search_path='' as $$
declare assigned text;
begin
select video into assigned from wl_private.broadcast where eid=old.id;
if found then new.stream:='https://www.youtube.com/watch?v='||assigned;new.studio:=new.studio #- '{details,direct}';end if;
return new;
end $$;
revoke all on function wl_private.keep_video() from public,anon,authenticated;
create trigger assigned_video before update on public.events for each row execute function wl_private.keep_video();
create function wl_private.ops(cmd text,p jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
declare
 me uuid:=auth.uid(); mail text; boss boolean; active boolean; access_state text;
 target uuid; ev text:=p->>'event'; sid uuid; vid text:=p->>'video'; keytext text:=trim(p->>'key');
 claim wl_private.claims%rowtype; dest text; tier text:=p->>'plan'; cost integer;
begin
select lower(email) into mail from auth.users where id=me and email_confirmed_at is not null and coalesce(is_anonymous,false)=false;
if me is null or mail is null then raise exception 'Verify your email first'; end if;
update wl_private.operator set bound=me where email=mail and bound is null;
select exists(select from wl_private.operator where email=mail and bound=me) into boss;
select status into access_state from wl_private.applications where uid=me;
active:=boss or coalesce(access_state='approved',false);
if cmd='access' then return jsonb_build_object('role',case when boss then 'admin' else coalesce(access_state,'new') end);end if;
if cmd='apply' and not boss and access_state is null then
insert into wl_private.applications(uid,title,phone) values(me,trim(p->>'name'),trim(p->>'phone'));return 'true';end if;
if not active then raise exception 'Studio approval required';end if;
if cmd='settings' then
return (select jsonb_build_object('merchant',merchant,'vpa',vpa,'enforced',(select enforce_plans from wl_private.settings),
'claims',coalesce((select jsonb_agg(c order by created desc) from wl_private.claims c where uid=me),'[]'),
'streams',coalesce((select jsonb_agg(b.eid) from wl_private.broadcast b join public.events e on e.id=b.eid where e.owner_id=me),'[]')) from wl_private.operator);
end if;
if cmd='key' then
select b.secret into sid from wl_private.broadcast b join public.events e on e.id=b.eid where b.eid=ev and e.owner_id=me;
if sid is null then raise exception 'No key assigned';end if;
return (select to_jsonb(decrypted_secret) from vault.decrypted_secrets where id=sid);end if;
if cmd='claim' then
if not exists(select from wl_private.operator where vpa<>'' and vpa=p->>'vpa') then raise exception 'Payment settings changed. Refresh first.';end if;
cost:=case tier when 'Standard' then 49900 when 'Premium' then 99900 when 'Studio Pro' then 299900 end;
if cost is null then raise exception 'Invalid plan';end if;
if (select count(*) from wl_private.claims where uid=me and status='pending')>=5 then raise exception 'Wait for outstanding reviews';end if;
insert into wl_private.claims(uid,plan,amount,utr) values(me,tier,cost,p->>'utr');return 'true';end if;
if not boss then raise exception 'Administrator only';end if;
if cmd='report' then return jsonb_build_object(
'studios',coalesce((select jsonb_agg(jsonb_build_object('id',a.uid,'email',u.email,'name',a.title,'phone',a.phone,'status',a.status,'created',a.created,'revenue',coalesce((select sum(amount) from public.wl_payments where owner_id=a.uid),0)) order by a.created desc) from wl_private.applications a join auth.users u on a.uid=u.id),'[]'),
'events',coalesce((select jsonb_agg(jsonb_build_object('id',e.id,'uid',e.owner_id,'name',e.bride||' & '||e.groom,'date',e.date,'status',e.status,'video',b.video,'views',coalesce((select sum(hits) from public.wl_views where event_id=e.id),0),'seats',coalesce((select sum(attending) from public.wl_responses where event_id=e.id),0)) order by e.date desc) from public.events e left join wl_private.broadcast b on b.eid=e.id),'[]'),
'claims',coalesce((select jsonb_agg(c order by created desc) from wl_private.claims c),'[]'),
'revenue',coalesce((select sum(amount) from public.wl_payments),0));end if;
if cmd='decide' then
target:=(p->>'id')::uuid;dest:=p->>'status';
select status into access_state from wl_private.applications where uid=target for update;
if not found or not ((access_state='pending' and dest in ('approved','rejected')) or (access_state='approved' and dest='suspended') or (access_state in ('rejected','suspended') and dest='approved')) then raise exception 'Refresh requests';end if;
update wl_private.applications set status=dest,decision=now() where uid=target;
if dest='approved' then
insert into public.studios(owner_id,name,phone) select uid,title,phone from wl_private.applications where uid=target on conflict do nothing;
elsif dest='suspended' then
delete from wl_private.broadcast where eid in (select id from public.events where owner_id=target);
update public.events set status='draft' where owner_id=target;
delete from public.wl_directory where owner_id=target;
end if;return 'true';end if;
if cmd='assign' then
perform 1 from public.events e where e.id=ev and (e.owner_id=me or exists(select from wl_private.applications where uid=e.owner_id and status='approved')) for update;
if not found or vid is null or vid !~ '^[a-zA-Z0-9_-]{11}$' or keytext is null or keytext !~ '^[a-zA-Z0-9_-]{12,128}$' then raise exception 'Check event, video ID and stream key'; end if;
select secret into sid from wl_private.broadcast where eid=ev;
if sid is null then sid:=vault.create_secret(keytext);insert into wl_private.broadcast(eid,secret,video) values(ev,sid,vid);
else perform vault.update_secret(sid,keytext);update wl_private.broadcast set video=vid,changed=now() where eid=ev; end if;
update public.events set stream='https://www.youtube.com/watch?v='||vid where id=ev;
return 'true';end if;
if cmd='revoke' then delete from wl_private.broadcast where eid=ev;return 'true';end if;
if cmd='merchant' then
if p->>'vpa'<>'' and (p->>'vpa') !~ '^[a-zA-Z0-9._-]{2,100}@[a-zA-Z0-9.-]{2,50}$' then raise exception 'Enter a valid merchant UPI ID';end if;
if length(trim(p->>'merchant')) not between 1 and 60 then raise exception 'Enter a merchant name';end if;
update wl_private.operator set vpa=p->>'vpa',merchant=trim(p->>'merchant');
if p->>'vpa'='' then update wl_private.settings set enforce_plans=false;end if;
return 'true';end if;
if cmd='enforce' then
if not exists(select from wl_private.operator where vpa<>'') then raise exception 'Configure payments first';end if;
insert into wl_private.usage select owner_id,id,'legacy' from public.events where status='published' on conflict do nothing;
update wl_private.settings set enforce_plans=(p->>'on')::boolean;return 'true';end if;
if cmd='review' then
select * into claim from wl_private.claims where id=(p->>'id')::uuid and status='pending' for update;
if not found then raise exception 'Already reviewed';end if;
if p->>'status'='approved' then
if claim.uid=me then raise exception 'Cannot approve your own claim';end if;
insert into public.wl_payments(payment_id,owner_id,plan,amount,order_id) values('paytm:'||claim.utr,claim.uid,claim.plan,claim.amount,'claim:'||claim.id);
end if;
update wl_private.claims set status=case when p->>'status'='approved' then 'approved' else 'rejected' end,decision=now() where id=claim.id;
return 'true';end if;
raise exception 'Unknown action';
end $$;
revoke all on function wl_private.ops(text,jsonb) from public,anon;
grant execute on function wl_private.ops(text,jsonb) to authenticated;
create function public.wl_operations(cmd text,p jsonb default '{}') returns jsonb language sql security invoker set search_path='' as $$select wl_private.ops(cmd,p)$$;
revoke all on function public.wl_operations(text,jsonb) from public,anon;
grant execute on function public.wl_operations(text,jsonb) to authenticated;
