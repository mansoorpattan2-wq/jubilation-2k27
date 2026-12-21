-- JUBILATION 2K27 — Verified Poster Seed Data
-- Contains ONLY information visible on the official supplied festival poster.
-- Unconfirmed fees, prizes, timings, venues, and rules remain NULL / pending.

-- Categories
insert into public.categories (slug, name, short_label, description, accent_color, sort_order) values
  ('technical', 'Technical', 'TECH', 'Engineering, software, electronics, and design competitions across NEC departments.', '#85145F', 1),
  ('cultural', 'Cultural', 'CULTURAL', 'Stage performances and cultural celebrations scheduled for 8–9 January 2027.', '#FF5B25', 2),
  ('sports', 'Sports', 'SPORTS', 'Inter-collegiate athletics and team championships scheduled for 6–7 January 2027.', '#FFC928', 3),
  ('management', 'Management', 'MBA', 'Business acumen, strategy, leadership, and market simulation challenges by MBA.', '#C0267D', 4),
  ('pharmacy', 'Pharmacy', 'NIPS', 'Pharmaceutical sciences quizzes, poster presentations, and innovation showcases by NIPS.', '#FF7A3D', 5)
on conflict (slug) do update set
  name = excluded.name,
  short_label = excluded.short_label,
  description = excluded.description,
  accent_color = excluded.accent_color,
  sort_order = excluded.sort_order;

-- Departments
insert into public.departments (code, name, short_name, institution, sub_label, sort_order) values
  ('CIVIL', 'Civil Engineering', 'CIVIL', 'NEC', null, 1),
  ('EEE', 'Electrical & Electronics Engineering', 'EEE', 'NEC', null, 2),
  ('MECH', 'Mechanical Engineering', 'MECH', 'NEC', null, 3),
  ('ECE', 'Electronics & Communication Engineering', 'ECE', 'NEC', null, 4),
  ('CSE_IT_MCA', 'CSE, IT & MCA', 'CSE / IT / MCA', 'NEC', 'AI, AI&ML, Data Science, Cyber Security', 5),
  ('MBA', 'Master of Business Administration', 'MBA', 'NEC', null, 6),
  ('NIPS', 'Narasaraopeta Institute of Pharmaceutical Sciences', 'NIPS', 'NIPS', 'ESTD: 2007', 7),
  ('SPORTS', 'Physical Education & Sports', 'SPORTS', 'NEC', 'Inter-Collegiate Championships', 8),
  ('CULTURAL', 'Cultural Affairs', 'CULTURAL', 'NEC', '8th & 9th January 2027', 9)
on conflict (code) do update set
  name = excluded.name,
  short_name = excluded.short_name,
  institution = excluded.institution,
  sub_label = excluded.sub_label,
  sort_order = excluded.sort_order;

-- Events (27 competitions verified directly from the official poster)
with cats as (select id, slug from public.categories),
     deps as (select id, code from public.departments)
insert into public.events (
  slug, title, subtitle, category_id, department_id, division,
  short_description, team_size_min, team_size_max, team_size_label, team_size_confirmed,
  registration_deadline, registration_deadline_note, registration_status, is_featured, poster_source_note
)
values
  -- CIVIL
  ('tech-showcase', 'Tech Showcase', null,
    (select id from cats where slug = 'technical'), (select id from deps where code = 'CIVIL'), 'open',
    'Civil Engineering technical showcase listed on the official JUBILATION 2K27 poster. Full rules and schedule pending organizer confirmation.',
    1, 1, '1 Participant (per poster general guideline; confirm before launch)', false,
    null, 'Pending organizer confirmation', 'open', true, 'Listed under CIVIL on official poster'),
  ('briefing-deck', 'Briefing Deck', null,
    (select id from cats where slug = 'technical'), (select id from deps where code = 'CIVIL'), 'open',
    'Civil Engineering presentation competition listed on the official JUBILATION 2K27 poster. Detailed format and guidelines pending confirmation.',
    1, 1, '1 Participant (per poster general guideline; confirm before launch)', false,
    null, 'Pending organizer confirmation', 'open', false, 'Listed under CIVIL on official poster'),
  ('brain-teaser', 'Brain Teaser', null,
    (select id from cats where slug = 'technical'), (select id from deps where code = 'CIVIL'), 'open',
    'Civil Engineering analytical challenge listed on the official JUBILATION 2K27 poster. Round structure and rules pending confirmation.',
    1, 1, '1 Participant (per poster general guideline; confirm before launch)', false,
    null, 'Pending organizer confirmation', 'open', false, 'Listed under CIVIL on official poster'),

  -- EEE
  ('electra-hack', 'Electra Hack', null,
    (select id from cats where slug = 'technical'), (select id from deps where code = 'EEE'), 'open',
    'Electrical & Electronics Engineering challenge listed on the official JUBILATION 2K27 poster. Event format and rules pending confirmation.',
    1, 1, '1 Participant (per poster general guideline; confirm before launch)', false,
    null, 'Pending organizer confirmation', 'open', true, 'Listed under EEE on official poster'),
  ('techiq', 'TechIQ', null,
    (select id from cats where slug = 'technical'), (select id from deps where code = 'EEE'), 'open',
    'EEE technical knowledge challenge listed on the official JUBILATION 2K27 poster. Quiz guideline notes 3 students — pending organizer confirmation.',
    1, 3, 'Up to 3 Students (verify against Quiz guideline)', false,
    null, 'Pending organizer confirmation', 'open', false, 'Listed under EEE on official poster'),
  ('project-pulse', 'Project Pulse', null,
    (select id from cats where slug = 'technical'), (select id from deps where code = 'EEE'), 'open',
    'EEE project presentation event listed on the official JUBILATION 2K27 poster. Team size guideline pending confirmation.',
    1, 3, 'Up to 3 Students (verify against Project Expo guideline)', false,
    null, 'Pending organizer confirmation', 'open', false, 'Listed under EEE on official poster'),

  -- MECH
  ('yantralayam', 'Yantralayam', null,
    (select id from cats where slug = 'technical'), (select id from deps where code = 'MECH'), 'open',
    'Mechanical Engineering flagship competition listed on the official JUBILATION 2K27 poster. Complete rules and venue pending confirmation.',
    1, 2, '1–2 Participants (verify if Model Making guideline applies)', false,
    null, 'Pending organizer confirmation', 'open', true, 'Listed under MECH on official poster'),
  ('mech-slides', 'Mech Slides', null,
    (select id from cats where slug = 'technical'), (select id from deps where code = 'MECH'), 'open',
    'Mechanical Engineering presentation competition listed on the official JUBILATION 2K27 poster. Official rules pending confirmation.',
    1, 1, '1 Participant (per poster general guideline; confirm before launch)', false,
    null, 'Pending organizer confirmation', 'open', false, 'Listed under MECH on official poster'),
  ('quiz-thunder', 'Quiz Thunder', null,
    (select id from cats where slug = 'technical'), (select id from deps where code = 'MECH'), 'open',
    'Mechanical Engineering quiz competition listed on the official JUBILATION 2K27 poster. Poster guideline lists 3 students for Quiz events.',
    1, 3, '3 Students (per poster Quiz guideline)', true,
    null, 'Pending organizer confirmation', 'open', false, 'Listed under MECH on official poster'),

  -- ECE
  ('project-expo', 'Project Expo', null,
    (select id from cats where slug = 'technical'), (select id from deps where code = 'ECE'), 'open',
    'ECE project exhibition listed on the official JUBILATION 2K27 poster. Poster guideline specifies 3 students for Project Expo.',
    1, 3, '3 Students (per poster Project Expo guideline)', true,
    null, 'Pending organizer confirmation', 'open', true, 'Listed under ECE on official poster'),
  ('circutrix', 'Circutrix', null,
    (select id from cats where slug = 'technical'), (select id from deps where code = 'ECE'), 'open',
    'Electronics & Communication circuit competition listed on the official JUBILATION 2K27 poster. Official format pending confirmation.',
    1, 1, '1 Participant (per poster general guideline; confirm before launch)', false,
    null, 'Pending organizer confirmation', 'open', false, 'Listed under ECE on official poster'),
  ('technical-quiz', 'Technical Quiz', null,
    (select id from cats where slug = 'technical'), (select id from deps where code = 'ECE'), 'open',
    'ECE technical quiz listed on the official JUBILATION 2K27 poster (printed as Technical Qiz). Poster guideline specifies 3 students for Quiz.',
    1, 3, '3 Students (per poster Quiz guideline)', true,
    null, 'Pending organizer confirmation', 'open', false, 'Listed under ECE on official poster'),

  -- CSE, IT, MCA
  ('compile-clash', 'Compile Clash', null,
    (select id from cats where slug = 'technical'), (select id from deps where code = 'CSE_IT_MCA'), 'open',
    'Coding competition by CSE, IT & MCA (AI, AI&ML, Data Science, Cyber Security). Full rules and platform details pending confirmation.',
    1, 1, '1 Participant (per poster general guideline)', true,
    null, 'Pending organizer confirmation', 'open', true, 'Listed under CSE, IT, MCA on official poster'),
  ('web-canvas', 'Web Canvas', null,
    (select id from cats where slug = 'technical'), (select id from deps where code = 'CSE_IT_MCA'), 'open',
    'Web design & development competition by CSE, IT & MCA. Detailed judging criteria and rules pending organizer confirmation.',
    1, 1, '1 Participant (per poster general guideline)', true,
    null, 'Pending organizer confirmation', 'open', true, 'Listed under CSE, IT, MCA on official poster'),
  ('mind-spark', 'Mind Spark', null,
    (select id from cats where slug = 'technical'), (select id from deps where code = 'CSE_IT_MCA'), 'open',
    'Technical aptitude and ideation event by CSE, IT & MCA. Official round details pending confirmation.',
    1, 1, '1 Participant (per poster general guideline; confirm before launch)', false,
    null, 'Pending organizer confirmation', 'open', false, 'Listed under CSE, IT, MCA on official poster'),

  -- MBA
  ('bizwhiz', 'BizWhiz', 'Business Quiz',
    (select id from cats where slug = 'management'), (select id from deps where code = 'MBA'), 'open',
    'Business quiz hosted by the Department of MBA. Poster guideline specifies 3 students for Quiz events.',
    1, 3, '3 Students (per poster Quiz guideline)', true,
    null, 'Pending organizer confirmation', 'open', true, 'Listed under MBA on official poster'),
  ('smart-manager', 'Smart Manager', 'Young Manager',
    (select id from cats where slug = 'management'), (select id from deps where code = 'MBA'), 'open',
    'Young Manager competition hosted by the Department of MBA. Full rounds and rules pending confirmation.',
    1, 1, '1 Participant (per poster general guideline)', true,
    null, 'Pending organizer confirmation', 'open', false, 'Listed under MBA on official poster'),
  ('nexa-trade', 'Nexa Trade', 'Market Makers',
    (select id from cats where slug = 'management'), (select id from deps where code = 'MBA'), 'open',
    'Market Makers competition hosted by the Department of MBA. Format and rules pending confirmation.',
    1, 1, '1 Participant (per poster general guideline; confirm before launch)', false,
    null, 'Pending organizer confirmation', 'open', false, 'Listed under MBA on official poster'),

  -- NIPS
  ('nips-quiz', 'Quiz', 'Pharmacy Quiz',
    (select id from cats where slug = 'pharmacy'), (select id from deps where code = 'NIPS'), 'open',
    'Pharmacy quiz hosted by Narasaraopeta Institute of Pharmaceutical Sciences (NIPS). Poster guideline specifies 3 students for Quiz events.',
    1, 3, '3 Students (per poster Quiz guideline)', true,
    null, 'Pending organizer confirmation', 'open', false, 'Listed under NIPS on official poster'),
  ('poster-presentation', 'Poster Presentation', null,
    (select id from cats where slug = 'pharmacy'), (select id from deps where code = 'NIPS'), 'open',
    'Pharmaceutical sciences poster presentation hosted by NIPS. Poster dimensions and topic guidelines pending confirmation.',
    1, 1, '1 Participant (per poster general guideline; confirm before launch)', false,
    null, 'Pending organizer confirmation', 'open', false, 'Listed under NIPS on official poster'),
  ('innovative-hub', 'Innovative Hub', null,
    (select id from cats where slug = 'pharmacy'), (select id from deps where code = 'NIPS'), 'open',
    'Innovation showcase hosted by NIPS. Model/prototype guidelines and judging rules pending confirmation.',
    1, 2, '1–2 Participants (verify if Model Making guideline applies)', false,
    null, 'Pending organizer confirmation', 'open', true, 'Listed under NIPS on official poster'),

  -- SPORTS (BOYS)
  ('kabaddi-boys', 'Kabaddi (Boys)', 'Inter-Collegiate Championship',
    (select id from cats where slug = 'sports'), (select id from deps where code = 'SPORTS'), 'boys',
    'Inter-collegiate Boys Kabaddi tournament scheduled during the sports block (6–7 January 2027). Team roster size pending confirmation.',
    1, 12, 'Team size pending sports committee confirmation', false,
    null, '6–7 Jan 2027 sports block; deadline pending confirmation', 'open', true, 'Listed under Sports (Boys) on official poster'),
  ('volleyball-boys', 'Volleyball (Boys)', 'Inter-Collegiate Championship',
    (select id from cats where slug = 'sports'), (select id from deps where code = 'SPORTS'), 'boys',
    'Inter-collegiate Boys Volleyball tournament scheduled during the sports block (6–7 January 2027). Team roster size pending confirmation.',
    1, 12, 'Team size pending sports committee confirmation', false,
    null, '6–7 Jan 2027 sports block; deadline pending confirmation', 'open', false, 'Listed under Sports (Boys) on official poster'),
  ('cricket-boys', 'Cricket (Boys)', 'Inter-Collegiate Championship',
    (select id from cats where slug = 'sports'), (select id from deps where code = 'SPORTS'), 'boys',
    'Inter-collegiate Boys Cricket championship scheduled during the sports block (6–7 January 2027). Registration closes 28-12-2026 at 4:00 PM per official poster.',
    1, 15, 'Team size pending sports committee confirmation', false,
    '2026-12-28T16:00:00+05:30', 'Last Date: 28-12-2026, Time: 4:00 PM (per official poster)', 'open', true, 'Listed under Sports (Boys) on official poster'),

  -- SPORTS (GIRLS)
  ('kabaddi-girls', 'Kabaddi (Girls)', 'Inter-Collegiate Championship',
    (select id from cats where slug = 'sports'), (select id from deps where code = 'SPORTS'), 'girls',
    'Inter-collegiate Girls Kabaddi tournament scheduled during the sports block (6–7 January 2027). Team roster size pending confirmation.',
    1, 12, 'Team size pending sports committee confirmation', false,
    null, '6–7 Jan 2027 sports block; deadline pending confirmation', 'open', false, 'Listed under Sports (Girls) on official poster'),
  ('throwball-girls', 'Throwball (Girls)', 'Inter-Collegiate Championship',
    (select id from cats where slug = 'sports'), (select id from deps where code = 'SPORTS'), 'girls',
    'Inter-collegiate Girls Throwball tournament scheduled during the sports block (6–7 January 2027). Team roster size pending confirmation.',
    1, 12, 'Team size pending sports committee confirmation', false,
    null, '6–7 Jan 2027 sports block; deadline pending confirmation', 'open', false, 'Listed under Sports (Girls) on official poster'),
  ('tennikoit-girls', 'Tennikoit (Girls)', 'Inter-Collegiate Championship',
    (select id from cats where slug = 'sports'), (select id from deps where code = 'SPORTS'), 'girls',
    'Inter-collegiate Girls Tennikoit competition scheduled during the sports block (6–7 January 2027). Singles/doubles format pending confirmation.',
    1, 2, 'Format pending sports committee confirmation', false,
    null, '6–7 Jan 2027 sports block; deadline pending confirmation', 'open', false, 'Listed under Sports (Girls) on official poster')
on conflict (slug) do nothing;

-- Official Schedule Blocks (ONLY verified dates from the poster; exact timings/venues remain null until confirmed)
insert into public.event_schedules (schedule_date, track, title, category_label, start_time, end_time, venue, notes, is_confirmed, sort_order) values
  ('2027-01-06', 'sports', 'Inter-Collegiate Sports Championships — Day 1', 'Sports (Boys & Girls)', null, null, null, 'Exact match timings and grounds pending confirmation from Physical Education Dept.', true, 1),
  ('2027-01-07', 'sports', 'Inter-Collegiate Sports Championships — Day 2', 'Sports (Boys & Girls)', null, null, null, 'Final fixtures and venue details pending confirmation.', true, 2),
  ('2027-01-07', 'main', 'JUBILATION 2K27 — Festival Day 1', 'Technical & Inaugural', null, null, null, 'Detailed session slots pending confirmation by department coordinators.', true, 3),
  ('2027-01-08', 'main', 'JUBILATION 2K27 — Festival Day 2', 'Technical & Cultural', null, null, null, 'Cultural schedule begins 8th January 2027 per official poster. Timings TBA.', true, 4),
  ('2027-01-09', 'main', 'JUBILATION 2K27 — Festival Day 3', 'Technical, Cultural & Finale', null, null, null, 'Final day events and valedictory details pending confirmation.', true, 5);

-- Leadership & Coordinators (verbatim from poster; flagged unusual digit counts)
insert into public.coordinators (full_name, role_type, designation, department_label, phone, phone_verified, notes, sort_order) values
  ('Sri. M.V. Koteswara Rao', 'chief_patron', 'Chairman, NEC Group', 'NEC Group', null, true, null, 1),
  ('Sri. M.S. Chakravarthi', 'patron', 'Vice-Chairman, NEC Group', 'NEC Group', null, true, null, 2),
  ('Sri. M. Ramesh Babu', 'patron', 'Secretary, NEC Group', 'NEC Group', null, true, null, 3),
  ('Dr. S. Venkateswarlu', 'co_patron', 'Principal, NEC', 'NEC', null, true, null, 4),
  ('Dr. J.N. Suresh Kumar', 'co_patron', 'Principal, NIPS', 'NIPS', null, true, null, 5),
  ('Dr. D. Suneel', 'co_patron', 'Vice-Principal, NEC', 'NEC', null, true, null, 6),
  ('Dr. K. Suresh Babu', 'convenor', 'Convenor', 'JUBILATION 2K27', '9052808385', true, null, 10),
  ('Dr. T. Anjaneyulu', 'co_convenor', 'Co-Convenor', 'JUBILATION 2K27', '9160606045', true, null, 11),
  ('Dr. Sk. Mohammed Jany', 'co_convenor', 'Co-Convenor', 'JUBILATION 2K27', '8919448598', true, null, 12),
  ('Mrs. M. Ramya Teja', 'co_convenor', 'Co-Convenor', 'JUBILATION 2K27', '9703119872', true, null, 13),
  ('Mr. L. Krishna Reddy', 'sports_contact', 'Physical Director (P.D)', 'Sports', '9949423671', true, null, 14),
  ('Sk. Khadeer', 'student_coordinator', 'Student Coordinator', 'MECH', '782291809', false, 'Verify digit count printed on poster (9 digits)', 20),
  ('A. Teja', 'student_coordinator', 'Student Coordinator', 'MECH', '9642842937', true, null, 21),
  ('Mr. Ch. Durga Prasad', 'student_coordinator', 'Student Coordinator', 'EEE', '8106718096', true, null, 22),
  ('T. Ayyappa', 'student_coordinator', 'Student Coordinator', 'Civil', '79993563424', false, 'Verify digit count printed on poster (11 digits)', 23),
  ('K.W. Sandeesh', 'student_coordinator', 'Student Coordinator', 'ECE', '9618730063', true, null, 24),
  ('K.V. Bhaskar Reddy', 'student_coordinator', 'Student Coordinator', 'ECE', '8106099527', true, null, 25),
  ('Ch. Sai Nadh', 'student_coordinator', 'Student Coordinator', 'CSE', '9398492792', true, null, 26),
  ('T.N. Venkata Sai', 'student_coordinator', 'Student Coordinator', 'CSE', '9640036038', true, null, 27),
  ('M. Harsha Vardhan', 'student_coordinator', 'Student Coordinator', 'IT', '7981847745', true, null, 28),
  ('T. Sai Krishna', 'student_coordinator', 'Student Coordinator', 'IT', '9014340739', true, null, 29),
  ('P. Arjun', 'student_coordinator', 'Student Coordinator', 'IT', '7569251827', true, null, 30),
  ('Sk. Maahi Showkath', 'student_coordinator', 'Student Coordinator', 'MBA', '7672098891', true, null, 31),
  ('Purnima', 'student_coordinator', 'Student Coordinator', 'Pharm.D (NIPS)', '733722587', false, 'Verify digit count printed on poster (9 digits)', 32),
  ('Bharath', 'student_coordinator', 'Student Coordinator', 'Pharm.D (NIPS)', '88851815888', false, 'Verify digit count printed on poster (11 digits)', 33);

-- Sponsors & Associations (no tiers invented)
insert into public.sponsors (name, subtitle, display_group, sort_order) values
  ('Campx', 'Simplifying Campus Experience', 'sponsor', 1),
  ('Acentrik Overseas Consultancy', null, 'sponsor', 2),
  ('Sri Xperts Review Overseas Education', null, 'sponsor', 3),
  ('LEO Global Overseas', null, 'sponsor', 4),
  ('Across Abroad', null, 'sponsor', 5),
  ('Dhruva Overseas Consultants', null, 'sponsor', 6),
  ('Elite Bridge', 'Overseas Education Consultants', 'sponsor', 7),
  ('Unixperts', 'Study Abroad Consultants', 'sponsor', 8),
  ('Zenkara', null, 'sponsor', 9),
  ('Integrated Electronics', null, 'sponsor', 10),
  ('SJS Shopping Mall', 'Jewellery & Textiles', 'sponsor', 11),
  ('CSI NEC', 'Computer Society of India Student Chapter', 'association', 1),
  ('NEC ACM', 'ACM Student Chapter', 'association', 2),
  ('AIMS', 'Association of Indian Management Schools', 'association', 3),
  ('ASME', 'Setting the Standard', 'association', 4),
  ('IEEE PES', 'Power & Energy Society', 'association', 5),
  ('IETE / ISTE Chapters', 'Additional emblems shown on official poster — confirm official labels', 'association', 6)
on conflict (name) do nothing;

-- Site Settings
insert into public.site_settings (key, value, description) values
  ('festival_identity', '{
    "name": "JUBILATION 2K27",
    "subtitle": "A National Level Technical, Cultural & Inter-Collegiate Sports Fest",
    "tagline": "BEYOND THE ORDINARY. INTO THE EXTRAORDINARY.",
    "main_dates_label": "7, 8 & 9 January 2027",
    "sports_dates_label": "6 & 7 January 2027",
    "cultural_dates_label": "8 & 9 January 2027",
    "start_iso": "2027-01-07T00:00:00+05:30",
    "end_iso": "2027-01-09T23:59:59+05:30",
    "timezone": "Asia/Kolkata"
  }'::jsonb, 'Core festival dates and branding metadata'),
  ('contact_info', '{
    "email": "jubilation2k27@nrtec.in",
    "phones": ["+91 9052808385", "+91 9160606045", "+91 8919448598"],
    "address": "Kotappakonda Road, Yellamanda (Post), Narasaraopet - 522601, Palnadu District, A.P.",
    "website": "https://www.nrtec.in",
    "nips_website": "https://www.nips.edu.in"
  }'::jsonb, 'Verified official poster contact information')
on conflict (key) do nothing;
