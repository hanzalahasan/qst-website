-- Who a course is for: individuals, companies, or both. Drives the "Course type"
-- filter and the Individual / Corporate menu links.
alter table courses
  add column audience_type text not null default 'both'
    check (audience_type in ('individual', 'corporate', 'both'));

-- Files visitors can download from a course page.
create table course_documents (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references courses (id) on delete cascade,
  kind text not null check (kind in ('outline', 'certificate', 'brochure', 'other')),
  title text not null default '',
  file_url text not null,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);
create index course_documents_course_idx on course_documents (course_id, sort_order);

alter table course_documents enable row level security;
create policy course_documents_public on course_documents for select to anon, authenticated
  using (
    is_staff()
    or exists (select 1 from courses c where c.id = course_id and c.status = 'published')
  );
create policy course_documents_staff on course_documents for all to authenticated
  using (is_staff()) with check (is_staff());

-- Client logos for the home page.
create table clients (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  logo_url text not null default '',
  website_url text not null default '',
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

alter table clients enable row level security;
create policy clients_public on clients for select to anon, authenticated using (true);
create policy clients_staff on clients for all to authenticated
  using (is_staff()) with check (is_staff());
