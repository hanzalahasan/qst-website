-- Optional background photo for a category's page header, uploaded in Admin → Categories.
alter table categories add column if not exists hero_image_url text not null default '';

-- Awarding bodies QST is approved by, with logos bundled in public/images/awarding.
insert into accreditations (name, logo_url, verify_url, sort_order)
select v.name, v.logo, v.url, v.ord
from (values
  ('IOSH', '/images/awarding/iosh.png', 'https://iosh.com', 1),
  ('Highfield Qualifications', '/images/awarding/highfield.svg', 'https://www.highfieldinternational.com', 2),
  ('CQI | IRCA', '/images/awarding/cqi-irca.png', 'https://www.quality.org', 3),
  ('Exemplar Global', '/images/awarding/exemplar-global.png', 'https://exemplarglobal.org', 4),
  ('GAQM', '/images/awarding/gaqm.png', 'https://gaqm.org', 5),
  ('IFMA', '/images/awarding/ifma.svg', 'https://www.ifma.org', 6)
) as v(name, logo, url, ord)
where not exists (select 1 from accreditations a where a.name = v.name);
