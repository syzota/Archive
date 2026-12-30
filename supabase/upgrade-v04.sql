-- Run ONCE in the existing SYZOTA project SQL Editor. Safe to rerun.
-- Does not delete existing portfolio records, users, or files.
begin;
alter table public.portfolio_content drop constraint if exists portfolio_content_kind_check;
alter table public.portfolio_content add constraint portfolio_content_kind_check
 check(kind in ('projects','experience','credentials','organizations','publications','skillGroups','presentation','profile','interests','cv'));

-- A marker distinguishes an uninitialized section (show v0.3 defaults) from
-- an intentionally empty section after deleting all its records.
create table if not exists public.portfolio_sections (
  kind text primary key check(kind in ('projects','experience','credentials','organizations','publications','skillGroups','presentation','profile','interests','cv'))
);
alter table public.portfolio_sections enable row level security;
grant select on public.portfolio_sections to anon,authenticated;
grant insert,update,delete on public.portfolio_sections to authenticated;
drop policy if exists "public read section state" on public.portfolio_sections;
create policy "public read section state" on public.portfolio_sections for select to anon,authenticated using(true);
drop policy if exists "admin write section state" on public.portfolio_sections;
create policy "admin write section state" on public.portfolio_sections for all to authenticated
 using(exists(select 1 from public.portfolio_admins where user_id=(select auth.uid())))
 with check(exists(select 1 from public.portfolio_admins where user_id=(select auth.uid())));
-- Sections are deliberately not initialized automatically: the website merges original v0.3 defaults with existing rows until you import the collection in Admin.

-- One profile, one presentation highlight, one current CV.
create unique index if not exists portfolio_content_singleton_kind on public.portfolio_content(kind)
 where kind in ('cv','profile','presentation');

-- Extend existing PUBLIC bucket to allow the public CV PDF.
update storage.buckets set file_size_limit=15728640,
 allowed_mime_types=array['image/jpeg','image/png','image/webp','application/pdf']
 where id='portfolio';

-- Admin-only listing/deletion of portfolio objects. Public URL reads are unchanged.
drop policy if exists "admin inspect portfolio objects" on storage.objects;
create policy "admin inspect portfolio objects" on storage.objects for select to authenticated
 using(bucket_id='portfolio' and exists(select 1 from public.portfolio_admins where user_id=(select auth.uid())));
drop policy if exists "admin delete portfolio objects" on storage.objects;
create policy "admin delete portfolio objects" on storage.objects for delete to authenticated
 using(bucket_id='portfolio' and exists(select 1 from public.portfolio_admins where user_id=(select auth.uid())));

-- Requested data corrections only. Preserve images, IDs, positions and other records.
update public.portfolio_content
 set payload=jsonb_set(payload,'{name}','"Heartcalm"'::jsonb)
 where kind='projects' and (payload->>'id'='hardcalm' or lower(payload->>'name')='hardcalm');
update public.portfolio_content set payload=payload||jsonb_build_object(
 'description','Letter generator and document management application supporting the daily operations of the Government Segment at PT Telkom Indonesia Witel Kaltimtara, including administrative, disposition and contract documents.',
 'contribution','Web developer intern for the Government Segment. Internal source code is confidential and is not publicly shared.',
 'stack',jsonb_build_array('Laravel','Inertia.js','React'),
 'links',jsonb_build_array(jsonb_build_object('label','Application portal (authorized access only)','url','https://ams.digitalpusat.com/login')))
 where kind='projects' and payload->>'id'='telkom';
update public.portfolio_content set payload=payload||jsonb_build_object(
 'org','PT Telkom Indonesia Witel Kaltimtara · Government Segment',
 'desc','Developed a letter generator and operational document-management application using Laravel, Inertia.js and React.')
 where kind='experience' and payload->>'title'='Web Developer Intern' and payload->>'org' like 'PT Telkom Indonesia%';
commit;
