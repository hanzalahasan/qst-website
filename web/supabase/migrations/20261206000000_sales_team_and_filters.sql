-- Sales team: each course can be assigned to one sales person, who appears in
-- the contact card on the course page and receives its enquiries.
create table sales_reps (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  title text not null default '',
  photo_url text not null default '',
  phone text not null default '',
  whatsapp text not null default '',
  email text not null default '',
  location text not null default '',
  active boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

alter table sales_reps enable row level security;
-- Public pages show the rep's name, photo and contact buttons
create policy sales_reps_public on sales_reps for select to anon, authenticated
  using (active or is_staff());
create policy sales_reps_staff on sales_reps for all to authenticated
  using (is_staff()) with check (is_staff());

alter table courses
  add column sales_rep_id uuid references sales_reps (id) on delete set null,
  -- Filters on the course catalogue
  add column recognition text not null default 'local'
    check (recognition in ('local', 'international')),
  add column duration_days numeric(5, 1);

create index courses_sales_rep_idx on courses (sales_rep_id);

alter table enquiries
  add column sales_rep_id uuid references sales_reps (id) on delete set null;

create index enquiries_sales_rep_idx on enquiries (sales_rep_id, created_at desc);

-- Lengths of the sample courses, for the duration filter
update courses set duration_days = 1
  where slug in ('basic-first-aid-cpr', 'fire-warden-fire-marshal', 'working-at-heights',
                 'risk-assessment', 'confined-space-entry');
update courses set duration_days = 0.5 where slug = 'basic-safety-induction';
