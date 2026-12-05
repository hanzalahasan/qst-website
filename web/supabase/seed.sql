-- Starter content for QST Nepal. Course names come from the QST Qatar catalogue,
-- de-duplicated. Six courses are published with sample outlines so the site can be
-- reviewed; every other course is a draft for staff to complete. Prices are left
-- "on request" everywhere: staff set real prices in the admin panel.

update site_settings set
  phone = '+977 9740740309',
  whatsapp = '',
  email = 'info@qst.com.np',
  address = 'Gahana Pokhari, Naxal, Kathmandu, Nepal',
  map_url = 'https://www.google.com/maps/search/?api=1&query=Gahana+Pokhari+Naxal+Kathmandu',
  hours = '',
  verify_url = 'https://credmanage.com/verify/org/gmGgsAtntK33sQH4b2mN'
where id = 1;

insert into categories (name, slug, description, sort_order) values
  ('Health & Safety', 'health-and-safety', 'Practical workplace safety training for construction, industry and offices.', 1),
  ('First Aid & Fire Safety', 'first-aid-and-fire-safety', 'Life-saving skills and emergency response for every workplace.', 2),
  ('Food Safety', 'food-safety', 'Food hygiene and HACCP training for catering, retail and manufacturing.', 3),
  ('ISO Management Systems', 'iso-management-systems', 'Lead auditor and internal auditor training for ISO standards.', 4);

-- ---------- published sample courses ----------
insert into courses (
  category_id, title, slug, status, featured, sort_order, summary, overview, audience,
  entry_requirements, duration, level, language, outline, delivery_modes, price_display,
  price_note, certificate_type, certificate_details, certificate_validity, assessment, faqs
) values
(
  (select id from categories where slug = 'first-aid-and-fire-safety'),
  'Basic First Aid & CPR', 'basic-first-aid-cpr', 'published', true, 1,
  'Learn to respond calmly and correctly in the first minutes of a medical emergency.',
  'This course gives you the confidence and practical skill to help an injured or unwell person until professional help arrives. Most of the day is hands-on: you practise CPR on manikins, place a casualty in the recovery position and treat common injuries under the guidance of your trainer.',
  E'Employees nominated as workplace first aiders\nSupervisors and safety officers\nTeachers, hotel and trekking staff\nAnyone who wants to be able to help in an emergency',
  'No previous training is needed.',
  '1 day', 'Foundation', 'English and Nepali',
  '[
    {"title": "The role of the first aider", "topics": ["Responsibilities and limits", "Assessing the scene for danger", "Calling for help"]},
    {"title": "Primary survey", "topics": ["Checking response, airway and breathing", "The recovery position"]},
    {"title": "CPR", "topics": ["Adult CPR with practice on manikins", "Using an automated external defibrillator (AED)"]},
    {"title": "Choking and bleeding", "topics": ["Helping a choking adult", "Controlling severe bleeding", "Recognising and treating shock"]},
    {"title": "Common injuries and illness", "topics": ["Burns and scalds", "Fractures and sprains", "Fainting, seizures and chest pain"]}
  ]'::jsonb,
  '[
    {"mode": "classroom", "price": null, "note": "At the QST centre in Naxal, Kathmandu"},
    {"mode": "blended", "price": null, "note": "On-site at your workplace for groups"}
  ]'::jsonb,
  'on_request', 'Includes course materials and certificate.',
  'completion', 'QST Training Center certificate of completion.', '',
  'Practical demonstration observed by the trainer and a short written check.',
  '[
    {"q": "Do I need any medical background?", "a": "No. The course starts from the basics and is suitable for complete beginners."},
    {"q": "Can you train our staff at our own site?", "a": "Yes. For groups we can deliver the course at your workplace. Send an enquiry with the number of participants."}
  ]'::jsonb
),
(
  (select id from categories where slug = 'first-aid-and-fire-safety'),
  'Fire Warden / Fire Marshal', 'fire-warden-fire-marshal', 'published', true, 2,
  'Prepare nominated staff to prevent fires and lead a safe evacuation.',
  'Fire wardens are the people colleagues look to when the alarm sounds. This course explains how fires start and spread, how to spot and reduce fire risks during the working day, and how to lead an orderly evacuation. It includes practical use of fire extinguishers.',
  E'Nominated fire wardens and fire marshals\nFacility and building managers\nSecurity and front-desk staff',
  'No previous training is needed.',
  '1 day', 'Foundation', 'English and Nepali',
  '[
    {"title": "How fire works", "topics": ["The fire triangle", "How fire and smoke spread", "Classes of fire"]},
    {"title": "Preventing fire at work", "topics": ["Common causes of workplace fires", "Daily and weekly checks", "Housekeeping and safe storage"]},
    {"title": "The fire warden''s duties", "topics": ["Raising the alarm", "Sweeping your area", "Assembly points and roll call", "Helping people who need assistance"]},
    {"title": "Fire extinguishers", "topics": ["Choosing the right extinguisher", "Practical extinguisher use", "When not to fight a fire"]}
  ]'::jsonb,
  '[
    {"mode": "classroom", "price": null, "note": "At the QST centre in Naxal, Kathmandu"},
    {"mode": "blended", "price": null, "note": "On-site at your workplace for groups"}
  ]'::jsonb,
  'on_request', '',
  'completion', 'QST Training Center certificate of completion.', '',
  'Practical exercise and a short written check.',
  '[]'::jsonb
),
(
  (select id from categories where slug = 'health-and-safety'),
  'Working at Heights', 'working-at-heights', 'published', true, 1,
  'Plan and carry out work at height safely, from ladders to harness systems.',
  'Falls from height are among the most serious workplace accidents. This course covers how to plan work at height, choose the right equipment and use fall protection correctly, with practical harness inspection and fitting.',
  E'Construction and maintenance workers\nScaffolders and riggers\nSupervisors who plan or oversee work at height',
  'No previous training is needed. Participants should be fit to take part in practical exercises.',
  '1 day', 'Foundation', 'English and Nepali',
  '[
    {"title": "Understanding the risk", "topics": ["What counts as work at height", "Common causes of falls", "Responsibilities of workers and supervisors"]},
    {"title": "Planning the work", "topics": ["Avoid, prevent, minimise", "Risk assessment for work at height", "Weather and site conditions"]},
    {"title": "Access equipment", "topics": ["Ladders and stepladders", "Scaffolds and mobile towers", "Elevated work platforms"]},
    {"title": "Fall protection", "topics": ["Guardrails and collective protection", "Harnesses, lanyards and anchor points", "Inspecting and fitting a harness"]},
    {"title": "Emergencies", "topics": ["Rescue planning", "Suspension trauma"]}
  ]'::jsonb,
  '[{"mode": "classroom", "price": null, "note": "At the QST centre in Naxal, Kathmandu"}]'::jsonb,
  'on_request', '',
  'completion', 'QST Training Center certificate of completion.', '',
  'Practical harness inspection and fitting, plus a short written check.',
  '[]'::jsonb
),
(
  (select id from categories where slug = 'health-and-safety'),
  'Risk Assessment', 'risk-assessment', 'published', false, 2,
  'Identify hazards, judge the risk and put sensible controls in place.',
  'A clear, practical introduction to risk assessment. You learn a step-by-step method and apply it to real workplace examples, finishing the day by completing a risk assessment of your own.',
  E'Supervisors and team leaders\nSafety officers and representatives\nAnyone asked to write or review risk assessments',
  'No previous training is needed.',
  '1 day', 'Foundation', 'English',
  '[
    {"title": "Hazard and risk", "topics": ["The difference between a hazard and a risk", "Why risk assessments matter"]},
    {"title": "The five steps", "topics": ["Identify the hazards", "Decide who might be harmed and how", "Evaluate the risk and decide on controls", "Record your findings", "Review and update"]},
    {"title": "Choosing controls", "topics": ["The hierarchy of control", "Deciding what is reasonable"]},
    {"title": "Workshop", "topics": ["Completing a risk assessment for a workplace task"]}
  ]'::jsonb,
  '[
    {"mode": "classroom", "price": null, "note": "At the QST centre in Naxal, Kathmandu"},
    {"mode": "online", "price": null, "note": "Live online class with a trainer"}
  ]'::jsonb,
  'on_request', '',
  'completion', 'QST Training Center certificate of completion.', '',
  'A completed risk assessment reviewed by the trainer.',
  '[]'::jsonb
),
(
  (select id from categories where slug = 'health-and-safety'),
  'Confined Space Entry', 'confined-space-entry', 'published', false, 3,
  'Enter and work in confined spaces safely under a permit system.',
  'Confined spaces can become dangerous without warning. This course explains the hazards, the permit and gas-testing process, and the roles of the entrant, attendant and supervisor.',
  E'Workers who enter tanks, pits, manholes or vessels\nAttendants (hole watch) and supervisors',
  'No previous training is needed.',
  '1 day', 'Foundation', 'English and Nepali',
  '[
    {"title": "What is a confined space", "topics": ["Examples on site", "Why confined spaces are dangerous"]},
    {"title": "Hazards", "topics": ["Oxygen deficiency and enrichment", "Toxic and flammable gases", "Engulfment and physical hazards"]},
    {"title": "Safe system of work", "topics": ["Permit to work", "Isolation and lock-out", "Gas testing and ventilation"]},
    {"title": "Roles and equipment", "topics": ["Entrant, attendant and supervisor", "Breathing apparatus and PPE", "Communication"]},
    {"title": "Emergencies", "topics": ["Rescue arrangements", "Why untrained rescue kills"]}
  ]'::jsonb,
  '[{"mode": "classroom", "price": null, "note": "At the QST centre in Naxal, Kathmandu"}]'::jsonb,
  'on_request', '',
  'completion', 'QST Training Center certificate of completion.', '',
  'Short written check.',
  '[]'::jsonb
),
(
  (select id from categories where slug = 'health-and-safety'),
  'Basic Safety Induction', 'basic-safety-induction', 'published', false, 4,
  'The essential safety briefing every new worker needs before starting on site.',
  'A short, clear induction covering the rules, hazards and emergency arrangements that every worker should understand on day one.',
  E'New employees and contractors\nWorkers returning to site after a long break',
  'No previous training is needed.',
  'Half day', 'Foundation', 'English and Nepali',
  '[
    {"title": "Your responsibilities", "topics": ["Employer and worker duties", "Reporting hazards and incidents"]},
    {"title": "Common site hazards", "topics": ["Slips, trips and falls", "Moving vehicles and equipment", "Manual handling"]},
    {"title": "Protecting yourself", "topics": ["Personal protective equipment", "Signs and signals"]},
    {"title": "Emergencies", "topics": ["Fire and evacuation", "First aid arrangements"]}
  ]'::jsonb,
  '[
    {"mode": "classroom", "price": null, "note": "At the QST centre or on-site"},
    {"mode": "online", "price": null, "note": "Live online class with a trainer"}
  ]'::jsonb,
  'on_request', '',
  'completion', 'QST Training Center certificate of completion.', '',
  'Short written check.',
  '[]'::jsonb
);

-- ---------- draft courses (titles only, for staff to complete) ----------
insert into courses (category_id, title, slug)
select c.id, t.title,
  trim(both '-' from regexp_replace(lower(t.title), '[^a-z0-9]+', '-', 'g'))
from (values
  ('health-and-safety', 'IOSH Managing Safely'),
  ('health-and-safety', 'HSE Awareness'),
  ('health-and-safety', 'Personal Protective Equipment (PPE)'),
  ('health-and-safety', 'Manual Handling'),
  ('health-and-safety', 'Electrical Safety'),
  ('health-and-safety', 'Hand and Power Tool Safety'),
  ('health-and-safety', 'Welding and Gas Cutting Safety'),
  ('health-and-safety', 'Excavation Safety'),
  ('health-and-safety', 'Excavation Supervisor'),
  ('health-and-safety', 'Chemical Handling and COSHH'),
  ('health-and-safety', 'Permit to Work'),
  ('health-and-safety', 'Lock Out Tag Out (LOTO)'),
  ('health-and-safety', 'Authorized Gas Tester'),
  ('health-and-safety', 'H2S and SCBA Safety'),
  ('health-and-safety', 'Confined Space Attendant'),
  ('health-and-safety', 'Confined Space Supervisor'),
  ('health-and-safety', 'Confined Space Rescue'),
  ('health-and-safety', 'Job Safety Analysis (JSA)'),
  ('health-and-safety', 'Accident Prevention and Investigation'),
  ('health-and-safety', 'Behavioural Based Safety'),
  ('health-and-safety', 'Basic Scaffolding'),
  ('health-and-safety', 'Scaffolding Inspector'),
  ('health-and-safety', 'Scaffolding Supervisor'),
  ('health-and-safety', 'Rigging and Slinging'),
  ('health-and-safety', 'Lifting Supervisor'),
  ('health-and-safety', 'Mobile Elevated Work Platform (MEWP)'),
  ('health-and-safety', 'Banksman / Flagman'),
  ('health-and-safety', 'Heavy Equipment Safety'),
  ('health-and-safety', 'Site Traffic Management'),
  ('health-and-safety', 'Defensive Driving'),
  ('health-and-safety', 'Construction Safety Management'),
  ('health-and-safety', 'Environment and Waste Management'),
  ('first-aid-and-fire-safety', 'Advanced First Aid'),
  ('first-aid-and-fire-safety', 'Paediatric First Aid'),
  ('first-aid-and-fire-safety', 'Basic Life Support and Safe Use of an AED'),
  ('first-aid-and-fire-safety', 'Basic Fire Fighting'),
  ('first-aid-and-fire-safety', 'Emergency Preparedness and Evacuation'),
  ('food-safety', 'Level 2 Food Safety in Catering'),
  ('food-safety', 'Level 3 Food Safety in Catering'),
  ('food-safety', 'Level 2 HACCP for Catering'),
  ('food-safety', 'Level 3 HACCP for Catering'),
  ('iso-management-systems', 'ISO 45001 Lead Auditor'),
  ('iso-management-systems', 'ISO 45001 Internal Auditor'),
  ('iso-management-systems', 'ISO 14001 Lead Auditor'),
  ('iso-management-systems', 'ISO 14001 Internal Auditor'),
  ('iso-management-systems', 'ISO 9001 Lead Auditor'),
  ('iso-management-systems', 'ISO 9001 Internal Auditor')
) as t (category_slug, title)
join categories c on c.slug = t.category_slug;
