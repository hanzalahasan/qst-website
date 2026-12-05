-- QST Nepal: content, enquiries and staff access.

create extension if not exists pgcrypto;

-- ---------- staff ----------
create type staff_role as enum ('admin', 'editor');

create table profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  role staff_role not null default 'editor',
  created_at timestamptz not null default now()
);

-- security definer so policies on other tables can check the role
-- without being blocked by RLS on profiles itself
create function is_staff() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid());
$$;

create function is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid() and role = 'admin');
$$;

create function touch_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------- content ----------
create table categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text not null default '',
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create type course_status as enum ('draft', 'published');
create type price_display as enum ('exact', 'from', 'on_request');
create type certificate_type as enum ('accredited', 'completion');

create table courses (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references categories (id) on delete restrict,
  title text not null,
  slug text not null unique,
  status course_status not null default 'draft',
  featured boolean not null default false,
  sort_order int not null default 0,

  summary text not null default '',
  overview text not null default '',
  audience text not null default '',
  entry_requirements text not null default '',
  duration text not null default '',
  level text not null default '',
  language text not null default '',

  -- [{ "title": "...", "topics": ["...", "..."] }]
  outline jsonb not null default '[]',
  -- [{ "mode": "classroom" | "online" | "blended", "price": 12000 | null, "note": "..." }]
  delivery_modes jsonb not null default '[]',

  price_display price_display not null default 'on_request',
  price_npr numeric(12, 2),
  price_note text not null default '',

  awarding_body text not null default '',
  certificate_type certificate_type not null default 'completion',
  certificate_details text not null default '',
  certificate_validity text not null default '',
  certificate_image_url text not null default '',
  assessment text not null default '',

  hero_image_url text not null default '',
  brochure_url text not null default '',

  -- [{ "q": "...", "a": "..." }]
  faqs jsonb not null default '[]',

  seo_title text not null default '',
  seo_description text not null default '',

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index courses_category_idx on courses (category_id);
create index courses_status_idx on courses (status);
create trigger courses_touch before update on courses
  for each row execute function touch_updated_at();

create type batch_status as enum ('open', 'full', 'completed', 'cancelled');

create table batches (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references courses (id) on delete cascade,
  start_date date not null,
  end_date date,
  schedule text not null default '',
  mode text not null default 'classroom' check (mode in ('classroom', 'online', 'blended')),
  location text not null default '',
  seats int,
  status batch_status not null default 'open',
  created_at timestamptz not null default now()
);
create index batches_course_idx on batches (course_id, start_date);

create table trainers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  title text not null default '',
  bio text not null default '',
  photo_url text not null default '',
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table course_trainers (
  course_id uuid not null references courses (id) on delete cascade,
  trainer_id uuid not null references trainers (id) on delete cascade,
  primary key (course_id, trainer_id)
);

create table testimonials (
  id uuid primary key default gen_random_uuid(),
  course_id uuid references courses (id) on delete set null,
  name text not null,
  role text not null default '',
  quote text not null,
  published boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table accreditations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  logo_url text not null default '',
  verify_url text not null default '',
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table site_settings (
  id int primary key default 1 check (id = 1),
  phone text not null default '',
  whatsapp text not null default '',
  email text not null default '',
  address text not null default '',
  map_url text not null default '',
  hours text not null default '',
  facebook_url text not null default '',
  instagram_url text not null default '',
  linkedin_url text not null default '',
  verify_url text not null default '',
  updated_at timestamptz not null default now()
);
create trigger site_settings_touch before update on site_settings
  for each row execute function touch_updated_at();

-- ---------- enquiries ----------
create type enquiry_status as enum ('new', 'contacted', 'enrolled', 'closed');

create table enquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null,
  email text not null default '',
  course_id uuid references courses (id) on delete set null,
  course_title text not null default '',
  kind text not null default 'individual' check (kind in ('individual', 'corporate')),
  participants int,
  message text not null default '',
  source_path text not null default '',
  ip_hash text not null default '',
  status enquiry_status not null default 'new',
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index enquiries_created_idx on enquiries (created_at desc);
create index enquiries_ip_idx on enquiries (ip_hash, created_at desc);
create trigger enquiries_touch before update on enquiries
  for each row execute function touch_updated_at();

-- ---------- row level security ----------
alter table profiles enable row level security;
alter table categories enable row level security;
alter table courses enable row level security;
alter table batches enable row level security;
alter table trainers enable row level security;
alter table course_trainers enable row level security;
alter table testimonials enable row level security;
alter table accreditations enable row level security;
alter table site_settings enable row level security;
alter table enquiries enable row level security;

-- profiles: staff see their own row, admins manage everyone
create policy profiles_read on profiles for select to authenticated
  using (id = auth.uid() or is_admin());
create policy profiles_admin on profiles for all to authenticated
  using (is_admin()) with check (is_admin());

-- public read of published content
create policy categories_public on categories for select to anon, authenticated using (true);
create policy courses_public on courses for select to anon, authenticated
  using (status = 'published' or is_staff());
create policy batches_public on batches for select to anon, authenticated
  using (
    is_staff()
    or (
      status in ('open', 'full')
      and exists (select 1 from courses c where c.id = course_id and c.status = 'published')
    )
  );
create policy trainers_public on trainers for select to anon, authenticated using (true);
create policy course_trainers_public on course_trainers for select to anon, authenticated using (true);
create policy testimonials_public on testimonials for select to anon, authenticated
  using (published or is_staff());
create policy accreditations_public on accreditations for select to anon, authenticated using (true);
create policy site_settings_public on site_settings for select to anon, authenticated using (true);

-- staff write access to content
create policy categories_staff on categories for all to authenticated using (is_staff()) with check (is_staff());
create policy courses_staff on courses for all to authenticated using (is_staff()) with check (is_staff());
create policy batches_staff on batches for all to authenticated using (is_staff()) with check (is_staff());
create policy trainers_staff on trainers for all to authenticated using (is_staff()) with check (is_staff());
create policy course_trainers_staff on course_trainers for all to authenticated using (is_staff()) with check (is_staff());
create policy testimonials_staff on testimonials for all to authenticated using (is_staff()) with check (is_staff());
create policy accreditations_staff on accreditations for all to authenticated using (is_staff()) with check (is_staff());
create policy site_settings_staff on site_settings for all to authenticated using (is_staff()) with check (is_staff());

-- enquiries: the public never reads or writes directly. The website server
-- inserts with the secret key after spam checks; staff read and update.
create policy enquiries_staff_read on enquiries for select to authenticated using (is_staff());
create policy enquiries_staff_update on enquiries for update to authenticated using (is_staff()) with check (is_staff());
create policy enquiries_admin_delete on enquiries for delete to authenticated using (is_admin());

-- ---------- storage ----------
insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do nothing;

create policy media_public_read on storage.objects for select to anon, authenticated
  using (bucket_id = 'media');
create policy media_staff_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and is_staff());
create policy media_staff_update on storage.objects for update to authenticated
  using (bucket_id = 'media' and is_staff()) with check (bucket_id = 'media' and is_staff());
create policy media_staff_delete on storage.objects for delete to authenticated
  using (bucket_id = 'media' and is_staff());

-- the single settings row always exists
insert into site_settings (id) values (1) on conflict (id) do nothing;
