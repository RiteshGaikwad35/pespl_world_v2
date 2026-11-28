
create type public.app_role as enum ('super_admin','admin','editor','sales_manager','sales_executive','viewer');
create type public.pub_status as enum ('draft','pending_review','published','archived');
create type public.verify_status as enum ('unverified','pending','verified','rejected','expired');
create type public.permission_status as enum ('not_requested','requested','granted','denied');
create type public.enquiry_status as enum ('new','contacted','qualified','quotation_sent','won','lost','closed');

create or replace function public.update_updated_at_column() returns trigger language plpgsql set search_path = public as $$
begin new.updated_at = now(); return new; end; $$;

-- profiles & roles
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text, email text,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
grant select, update on public.profiles to authenticated;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role public.app_role not null,
  created_at timestamptz not null default now(),
  unique (user_id, role)
);
grant select, insert, delete on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role public.app_role) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role) $$;
create or replace function public.has_any_role(_user_id uuid, _roles public.app_role[]) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = any(_roles)) $$;
create or replace function public.is_staff(_user_id uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id) $$;
create or replace function public.can_edit(_user_id uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select public.has_any_role(_user_id, array['super_admin','admin','editor']::public.app_role[]) $$;
create or replace function public.can_manage_users(_user_id uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select public.has_any_role(_user_id, array['super_admin','admin']::public.app_role[]) $$;

create policy "own profile or staff read" on public.profiles for select to authenticated using (id = auth.uid() or public.is_staff(auth.uid()));
create policy "own profile update" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
create policy "read own roles or admins" on public.user_roles for select to authenticated using (user_id = auth.uid() or public.can_manage_users(auth.uid()));
create policy "admins grant roles" on public.user_roles for insert to authenticated with check (
  public.has_role(auth.uid(),'super_admin') or (public.has_role(auth.uid(),'admin') and role <> 'super_admin'));
create policy "admins revoke roles" on public.user_roles for delete to authenticated using (
  public.has_role(auth.uid(),'super_admin') or (public.has_role(auth.uid(),'admin') and role <> 'super_admin'));

create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name) values (new.id, new.email, new.raw_user_meta_data->>'full_name') on conflict do nothing;
  if not exists (select 1 from public.user_roles where role = 'super_admin') then
    insert into public.user_roles (user_id, role) values (new.id, 'super_admin');
  end if;
  return new;
end; $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

-- audit
create table public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid, table_name text not null, record_id text, action text not null, changes jsonb,
  created_at timestamptz not null default now()
);
grant select on public.audit_logs to authenticated;
grant all on public.audit_logs to service_role;
alter table public.audit_logs enable row level security;
create policy "admins read audit" on public.audit_logs for select to authenticated using (public.can_manage_users(auth.uid()));

create or replace function public.audit_trigger() returns trigger language plpgsql security definer set search_path = public as $$
declare rid text;
begin
  if tg_op = 'DELETE' then rid := (to_jsonb(old)->>'id'); else rid := coalesce(to_jsonb(new)->>'id', to_jsonb(new)->>'key'); end if;
  if tg_op = 'DELETE' then rid := coalesce(rid, to_jsonb(old)->>'key'); end if;
  insert into public.audit_logs(actor_id, table_name, record_id, action, changes)
  values (auth.uid(), tg_table_name, rid, tg_op, case when tg_op='DELETE' then to_jsonb(old) else to_jsonb(new) end);
  return coalesce(new, old);
end; $$;

-- site settings
create table public.site_settings (
  key text primary key, value jsonb not null default '{}'::jsonb, description text,
  publication_status public.pub_status not null default 'published',
  updated_at timestamptz not null default now()
);

-- catalogue
create table public.categories (
  id uuid primary key default gen_random_uuid(), code text not null unique, name text not null, slug text not null unique,
  description text, display_order int not null default 0, publication_status public.pub_status not null default 'draft',
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.products (
  id uuid primary key default gen_random_uuid(), category_id uuid references public.categories(id) on delete set null,
  name text not null, slug text not null unique, model_number text, short_description text, description text, main_image text,
  minimum_capacity numeric, maximum_capacity numeric, capacity_unit text not null default 'KLD',
  installation_type text, construction_material text, application text, technology_label text,
  featured boolean not null default false, display_order int not null default 0,
  publication_status public.pub_status not null default 'draft', seo_title text, seo_description text,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index on public.products(category_id); create index on public.products(publication_status); create index on public.products(minimum_capacity, maximum_capacity);
create table public.product_variants (
  id uuid primary key default gen_random_uuid(), product_id uuid not null references public.products(id) on delete cascade,
  capacity_kld numeric not null, dimension_width numeric, dimension_length numeric, dimension_height numeric,
  dimension_unit text not null default 'ft', model_name text, is_standard boolean not null default true,
  availability_status text not null default 'available', notes text, source_document text, display_order int not null default 0,
  publication_status public.pub_status not null default 'draft',
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index on public.product_variants(product_id, capacity_kld);
create table public.product_media (
  id uuid primary key default gen_random_uuid(), product_id uuid not null references public.products(id) on delete cascade,
  url text not null, alt text not null default '', caption text, display_order int not null default 0,
  publication_status public.pub_status not null default 'draft', created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.technologies (
  id uuid primary key default gen_random_uuid(), slug text not null unique, name text not null, summary text, description text,
  supplied_by_pespl boolean not null default false, display_order int not null default 0,
  publication_status public.pub_status not null default 'draft', created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.performance_claims (
  id uuid primary key default gen_random_uuid(), product_id uuid references public.products(id) on delete cascade,
  claim_text text not null, source_document text, comparison_basis text, conditions text,
  verification_status public.verify_status not null default 'unverified', publication_status public.pub_status not null default 'draft',
  display_order int not null default 0, approved_by uuid, approved_at timestamptz,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.projects (
  id uuid primary key default gen_random_uuid(), slug text not null unique, title text not null, client_name text, location text,
  project_type text, capacity_kld numeric, technology text, scope text, summary text, completion_date date, cover_image text,
  display_order int not null default 0, publication_status public.pub_status not null default 'draft',
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.credentials (
  id uuid primary key default gen_random_uuid(), name text not null, certificate_number text, issuing_authority text,
  issue_date date, expiry_date date, document_url text, notes text,
  verification_status public.verify_status not null default 'unverified', is_public boolean not null default false,
  display_order int not null default 0, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.client_references (
  id uuid primary key default gen_random_uuid(), client_name text not null, logo_url text,
  related_project_id uuid references public.projects(id) on delete set null, notes text,
  approval_status public.verify_status not null default 'unverified', permission_status public.permission_status not null default 'not_requested',
  is_displayed boolean not null default false, display_order int not null default 0,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.team_profiles (
  id uuid primary key default gen_random_uuid(), name text not null, title text, bio text, qualifications text, experience text, photo_url text,
  display_order int not null default 0, publication_status public.pub_status not null default 'draft',
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.company_milestones (
  id uuid primary key default gen_random_uuid(), date_label text not null, title text not null, description text, display_order int not null default 0,
  publication_status public.pub_status not null default 'draft', created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.resources (
  id uuid primary key default gen_random_uuid(), title text not null, description text, file_url text not null, resource_type text not null default 'brochure',
  display_order int not null default 0, publication_status public.pub_status not null default 'draft',
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

-- grants, RLS, policies, triggers for content tables
do $$
declare t text;
begin
  foreach t in array array['site_settings','categories','products','product_variants','product_media','technologies','performance_claims','projects','team_profiles','company_milestones','resources'] loop
    execute format('grant select on public.%I to anon', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format('grant all on public.%I to service_role', t);
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy "public reads published" on public.%I for select to anon, authenticated using (publication_status = ''published'')', t);
    execute format('create policy "staff read all" on public.%I for select to authenticated using (public.is_staff(auth.uid()))', t);
    execute format('create policy "editors insert" on public.%I for insert to authenticated with check (public.can_edit(auth.uid()))', t);
    execute format('create policy "editors update" on public.%I for update to authenticated using (public.can_edit(auth.uid())) with check (public.can_edit(auth.uid()))', t);
    execute format('create policy "editors delete" on public.%I for delete to authenticated using (public.can_edit(auth.uid()))', t);
    execute format('create trigger audit_%s after insert or update or delete on public.%I for each row execute function public.audit_trigger()', t, t);
    execute format('create trigger touch_%s before update on public.%I for each row execute function public.update_updated_at_column()', t, t);
  end loop;
  foreach t in array array['credentials','client_references'] loop
    execute format('grant select on public.%I to anon', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format('grant all on public.%I to service_role', t);
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy "staff read all" on public.%I for select to authenticated using (public.is_staff(auth.uid()))', t);
    execute format('create policy "editors insert" on public.%I for insert to authenticated with check (public.can_edit(auth.uid()))', t);
    execute format('create policy "editors update" on public.%I for update to authenticated using (public.can_edit(auth.uid())) with check (public.can_edit(auth.uid()))', t);
    execute format('create policy "editors delete" on public.%I for delete to authenticated using (public.can_edit(auth.uid()))', t);
    execute format('create trigger audit_%s after insert or update or delete on public.%I for each row execute function public.audit_trigger()', t, t);
    execute format('create trigger touch_%s before update on public.%I for each row execute function public.update_updated_at_column()', t, t);
  end loop;
end $$;
create policy "public reads verified public credentials" on public.credentials for select to anon, authenticated using (is_public and verification_status = 'verified');
create policy "public reads approved clients" on public.client_references for select to anon, authenticated using (is_displayed and approval_status = 'verified' and permission_status = 'granted');
create trigger touch_profiles before update on public.profiles for each row execute function public.update_updated_at_column();
create trigger audit_user_roles after insert or delete on public.user_roles for each row execute function public.audit_trigger();

-- enquiries CRM
create sequence public.enquiry_ref_seq start 10001;
grant usage on sequence public.enquiry_ref_seq to service_role;
create table public.enquiries (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique default ('PESPL-ENQ-' || nextval('public.enquiry_ref_seq')),
  customer_name text not null, organization_name text, email text not null, phone text not null,
  customer_type text, enquiry_type text not null, product_id uuid references public.products(id) on delete set null, product_category text,
  required_capacity numeric, technology_preference text, project_location text, project_description text,
  tender_reference text, submission_deadline date, document_paths text[] not null default '{}', lead_source text default 'website',
  assigned_to uuid references public.profiles(id) on delete set null, status public.enquiry_status not null default 'new',
  priority text not null default 'normal', follow_up_at timestamptz, internal_notes text,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index on public.enquiries(status); create index on public.enquiries(assigned_to); create index on public.enquiries(created_at desc);
grant select, update, delete on public.enquiries to authenticated;
grant all on public.enquiries to service_role;
alter table public.enquiries enable row level security;
create policy "sales managers read all" on public.enquiries for select to authenticated using (
  public.has_any_role(auth.uid(), array['super_admin','admin','sales_manager','viewer']::public.app_role[]) or assigned_to = auth.uid());
create policy "sales update" on public.enquiries for update to authenticated using (
  public.has_any_role(auth.uid(), array['super_admin','admin','sales_manager']::public.app_role[]) or (assigned_to = auth.uid() and public.has_role(auth.uid(),'sales_executive')))
  with check (public.has_any_role(auth.uid(), array['super_admin','admin','sales_manager']::public.app_role[]) or (assigned_to = auth.uid() and public.has_role(auth.uid(),'sales_executive')));
create policy "admins delete enquiries" on public.enquiries for delete to authenticated using (public.can_manage_users(auth.uid()));
create trigger touch_enquiries before update on public.enquiries for each row execute function public.update_updated_at_column();

create table public.enquiry_activities (
  id uuid primary key default gen_random_uuid(), enquiry_id uuid not null references public.enquiries(id) on delete cascade,
  actor_id uuid, activity_type text not null default 'note', note text, created_at timestamptz not null default now()
);
create index on public.enquiry_activities(enquiry_id);
grant select, insert on public.enquiry_activities to authenticated;
grant all on public.enquiry_activities to service_role;
alter table public.enquiry_activities enable row level security;
create policy "read activities of visible enquiries" on public.enquiry_activities for select to authenticated using (
  exists (select 1 from public.enquiries e where e.id = enquiry_id));
create policy "sales add activities" on public.enquiry_activities for insert to authenticated with check (
  actor_id = auth.uid() and exists (select 1 from public.enquiries e where e.id = enquiry_id)
  and public.has_any_role(auth.uid(), array['super_admin','admin','sales_manager','sales_executive']::public.app_role[]));

-- ===== seed =====
insert into public.site_settings(key, value, description) values
 ('company', jsonb_build_object('brand','PESPL','legal_name','PHADATARE ENVIRO SOLUTIONS PRIVATE LIMITED','website','https://pesplworld.com/','phones', jsonb_build_array('7588580494','7218736939'),'emails', jsonb_build_array('sales@pesplworld.com','pesplglobal@gmail.com'),'address','Gat No. 150, A/p Bopgaon, Tahsil Purandar, Pune 412301, Maharashtra','whatsapp','917588580494'), 'Company identity and contacts (legal name provisional — check against incorporation certificate)'),
 ('social', jsonb_build_object('facebook','https://www.facebook.com/share/1HFm5xsrBn/','linkedin','https://www.linkedin.com/company/phadatare-enviro/','youtube_id','9P9IGAg_Wns'), 'Social links and BIODRUM video'),
 ('homepage', jsonb_build_object('hero_eyebrow','Water · Sewage · Wastewater','hero_title','Generating the best from the waste.','hero_subtitle','PESPL designs, manufactures and commissions sewage, effluent and water treatment plants — led by BIODRUM, our compact modular MBBR STP.','cta_title','Planning an STP, ETP or WTP?','cta_text','Share your capacity and site details — our engineers will respond with a proposal.'), 'Homepage content'),
 ('analytics', jsonb_build_object('ga4_id','','gtm_id','','search_console_verification',''), 'Tracking IDs (leave blank to disable)');

insert into public.categories(code,name,slug,description,display_order,publication_status) values
 ('STP','Sewage Treatment Plants','stp','Compact and conventional sewage treatment systems.',1,'published'),
 ('ETP','Effluent Treatment Plants','etp','Physical, chemical and biological treatment of industrial effluent.',2,'published'),
 ('WTP','Water Treatment Plants','wtp','Filtration, clarification, ultrafiltration and reverse osmosis.',3,'published');

insert into public.products(category_id,name,slug,short_description,description,main_image,minimum_capacity,maximum_capacity,installation_type,application,technology_label,featured,display_order,publication_status,seo_title,seo_description)
select c.id, v.name, v.slug, v.short, v.descr, v.img, v.minc, v.maxc, v.inst, v.app, v.tech, v.feat, v.ord, 'published', v.seo_t, v.seo_d
from (values
 ('STP','BIODRUM MBBR STP','biodrum-mbbr-stp','Compact modular MBBR sewage treatment plant for residential, commercial, industrial and municipal sites.','BIODRUM is PESPL''s advanced MBBR sewage treatment system, built as compact modules that combine biological treatment with settling. It can be installed above ground, underground or on a terrace, customised to the space available on site, and used to upgrade existing conventional STPs.','/__l5e/assets-v1/rooftop',5::numeric,500::numeric,'Above ground, underground or terrace','Municipalities, residential communities, commercial complexes, industries, schools, hospitals','BIODRUM MBBR',true,1,'BIODRUM MBBR Sewage Treatment Plant','Compact modular BIODRUM MBBR STP by PESPL — standard modules, dimensions, process flow and quotation.'),
 ('ETP','Industrial Effluent Treatment Systems','industrial-effluent-treatment','ETPs using preliminary, primary, secondary and tertiary treatment to remove contaminants before discharge or reuse.','Effluent treatment plants that use physical, chemical and biological processes to remove heavy metals, organic matter and solids from industrial wastewater, complying with environmental regulations.',null,null,null,null,'Industrial facilities','Physical / chemical / biological',false,2,'Industrial Effluent Treatment Plants','PESPL industrial effluent treatment systems (ETP).'),
 ('WTP','Filtration Systems','filtration-systems','Pressure filtration for suspended solids, turbidity and odour removal.','Dual media, sand and activated carbon pressure filters for tertiary treatment and water purification.',null,null,null,null,'Water and treated-water polishing','Dual media / sand / carbon',false,3,'Filtration Systems','PESPL dual media, sand and carbon filtration systems.'),
 ('WTP','Clarification Systems','clarification-systems','Flash mixing, flocculation and sedimentation combined in one compact unit.','High rate solids contact clarifiers combining flash mixing, flocculation and sedimentation in a single unit for compact and consistent treatment.',null,null,null,null,'Raw water treatment','High rate solids contact clarifier',false,4,'Clarification Systems','PESPL high rate solids contact clarifiers.'),
 ('WTP','Ultra Filtration Systems','ultrafiltration-systems','Pressure-driven membrane separation, often used as RO pre-treatment.','Ultrafiltration membranes with pore sizes of 0.01–0.025 micron remove colloids, organics, turbidity and silica, protecting downstream RO systems.',null,null,null,null,'RO pre-treatment, water reuse','UF membranes',false,5,'Ultra Filtration Systems','PESPL ultrafiltration systems.'),
 ('WTP','Reverse Osmosis Systems','reverse-osmosis-systems','Membrane purification for process and drinking water.','Reverse osmosis systems for removing dissolved solids from process and drinking water.',null,null,null,null,'Process and drinking water','RO membranes',false,6,'Reverse Osmosis Systems','PESPL reverse osmosis systems.')
) as v(cat,name,slug,short,descr,img,minc,maxc,inst,app,tech,feat,ord,seo_t,seo_d)
join public.categories c on c.code = v.cat;
update public.products set main_image = null where slug='biodrum-mbbr-stp';

insert into public.product_variants(product_id,capacity_kld,dimension_width,dimension_length,dimension_height,model_name,is_standard,availability_status,notes,source_document,display_order,publication_status)
select p.id, v.* from public.products p, (values
 (1::numeric,2::numeric,2::numeric,2::numeric,'BIODRUM 1',true,'to_confirm','Legacy catalogue size — commercial availability to be confirmed','Product catalogue',1,'draft'::public.pub_status),
 (5,2,4,2,'BIODRUM 5',true,'available',null,'Product catalogue',2,'published'),
 (10,2,4,4,'BIODRUM 10',true,'available',null,'Product catalogue',3,'published'),
 (25,4,4,4,'BIODRUM 25',true,'available',null,'Product catalogue',4,'published'),
 (50,4,8,4,'BIODRUM 50',true,'available',null,'Product catalogue',5,'published'),
 (75,4,8,6,'BIODRUM 75',true,'available',null,'Product catalogue',6,'published'),
 (100,6,8,6,'BIODRUM 100',true,'available',null,'Product catalogue',7,'published'),
 (200,8,8,8,'BIODRUM 200',true,'available',null,'Product catalogue',8,'published'),
 (500,8,14,12,'BIODRUM 500',true,'available',null,'Product catalogue',9,'published'),
 (250,null,null,null,'Custom 250 KLD module',false,'custom','Custom-engineering reference','BIODRUM PPT 2026',10,'draft'),
 (500,null,null,null,'Custom 500 KLD module',false,'custom','Custom-engineering reference','BIODRUM PPT 2026',11,'draft'),
 (1000,null,null,null,'Custom 1000 KLD module',false,'custom','Custom-engineering reference','BIODRUM PPT 2026',12,'draft')
) as v(capacity_kld,dimension_width,dimension_length,dimension_height,model_name,is_standard,availability_status,notes,source_document,display_order,publication_status)
where p.slug='biodrum-mbbr-stp';

insert into public.performance_claims(product_id,claim_text,source_document,comparison_basis,display_order)
select p.id, v.t, v.s, v.b, v.o from public.products p, (values
 ('50% less space','BIODRUM PPT 2026','Compared to conventional MBBR',1),
 ('50% fewer tanks','BIODRUM PPT 2026','Compared to conventional MBBR',2),
 ('50% less civil work','BIODRUM PPT 2026','Compared to conventional MBBR',3),
 ('75% lower operating cost','BIODRUM PPT 2026','Compared to conventional MBBR',4),
 ('Up to 60% area savings','Brochure / Product catalogue',null,5),
 ('Up to 60% civil cost savings','Brochure / Product catalogue',null,6),
 ('Up to 70% operating cost savings','Brochure / Product catalogue',null,7),
 ('Up to 70% electricity savings','Brochure / Product catalogue',null,8),
 ('Up to 60% project completion time savings','Brochure / Product catalogue',null,9)
) as v(t,s,b,o) where p.slug='biodrum-mbbr-stp';

insert into public.technologies(slug,name,summary,description,supplied_by_pespl,display_order,publication_status) values
 ('biodrum-mbbr','BIODRUM MBBR','PESPL''s compact modular MBBR system.','Combines moving bed biofilm treatment and settling in compact factory-built modules for space-efficient, cost-conscious sewage treatment.',true,1,'published'),
 ('conventional-mbbr','Conventional MBBR','General technology explanation.','Moving bed biofilm reactor: biofilm grows on media carriers kept in suspension in aerated tanks, followed by settling and filtration.',false,2,'published'),
 ('sbr','SBR','General technology explanation.','Sequencing batch reactor: fill, react, settle and decant take place in sequence within the same tank.',false,3,'draft'),
 ('mbr','MBR','General technology explanation.','Membrane bioreactor: biological treatment followed by membrane separation in place of a secondary clarifier.',false,4,'draft');

insert into public.projects(slug,title,client_name,location,project_type,capacity_kld,technology,summary,display_order) values
 ('panvel-600-kld-stp','600 KLD STP layout — Panvel Municipal Corporation','Panvel Municipal Corporation','Panvel, Maharashtra','STP',600,'BIODRUM MBBR','Layout and technical suitability documentation, including VJTI-related letter. Does not by itself prove full project completion.',1),
 ('saswad-300-kld-stp','300 KLD STP — Saswad','','Saswad, Maharashtra','STP',300,'BIODRUM MBBR','Project-specific treated-water lab test reference: inlet BOD 102 mg/L → treated 4 mg/L; inlet COD 260 mg/L → treated 12 mg/L. Not a universal guarantee.',2),
 ('wetech-75-kld-etp','75 KLD ETP — WE TECH / V.P. Foods & Herbals','WE TECH / V.P. Foods & Herbals',null,'ETP',75,null,'Work completion reference.',3),
 ('lodha-stp','STP work — Lodha Developers','Lodha Developers',null,'STP',null,null,'Client letter reference.',4);

insert into public.credentials(name,issuing_authority,expiry_date,notes,display_order) values
 ('BIODRUM patent certificate','Indian Patent Office',null,'From BIODRUM PPT; validity and status to verify',1),
 ('ISO 9001:2015','Certification body (to confirm)','2027-06-09','Second surveillance shown as 9 June 2026 — confirm surveillance was completed',2),
 ('GeM registration','Government e-Marketplace',null,'Verify current registration',3),
 ('Startup India recognition','DPIIT, Government of India',null,'Verify recognition certificate',4);

insert into public.team_profiles(name,title,qualifications,experience,bio,display_order) values
 ('Mr. Dnyaneshwar D. Phadatare','Director','Civil Engineering graduate; Postgraduate in Environmental Engineering; University topper; awards in international paper presentations at IIT Madras','22+ years in water and wastewater treatment; previously with Thermax, Ramky Infra, Ion Exchange, Batliboi and Nalco Water India; international and large municipal projects; 12+ years own business (as stated in the presentation)','Draft biography from the BIODRUM presentation — awaiting management approval.',1);

insert into public.company_milestones(date_label,title,description,display_order) values
 ('19 May 2023','Incorporation of PHADATARE ENVIRO SOLUTIONS PRIVATE LIMITED','Provisional — to check against incorporation certificate.',1),
 ('—','21-year business track record (brochure)','Separate experience claim, pending verification. Not the age of the incorporated company.',2);
