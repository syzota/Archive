create table public.portfolio_content (
 id uuid primary key default gen_random_uuid(),
 kind text not null check(kind in ('projects','experience','credentials')),
 position integer not null default 0,
 payload jsonb not null check(jsonb_typeof(payload)='object')
);
create table public.portfolio_admins (user_id uuid primary key references auth.users(id) on delete cascade);
alter table public.portfolio_admins enable row level security;
create policy "read own membership" on public.portfolio_admins for select to authenticated using(user_id=auth.uid());
alter table public.portfolio_content enable row level security;
create policy "public read" on public.portfolio_content for select to anon,authenticated using(true);
create policy "admin write" on public.portfolio_content for all to authenticated using(exists(select 1 from public.portfolio_admins where user_id=auth.uid())) with check(exists(select 1 from public.portfolio_admins where user_id=auth.uid()));
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('portfolio','portfolio',true,5242880,array['image/jpeg','image/png','image/webp']);
create policy "admin upload" on storage.objects for insert to authenticated with check(bucket_id='portfolio' and exists(select 1 from public.portfolio_admins where user_id=auth.uid()));
-- After creating your user in Authentication, run:
-- insert into public.portfolio_admins values ('YOUR_USER_UUID');
