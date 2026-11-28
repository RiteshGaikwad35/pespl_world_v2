create table if not exists public.blog_posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  excerpt text not null default '',
  category text not null default 'General',
  author text not null default 'PESPL Team',
  published_at date not null default current_date,
  read_minutes int not null default 4,
  cover_image text,
  body text not null default '',
  publication_status public.pub_status not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

grant select on public.blog_posts to anon;
grant select, insert, update, delete on public.blog_posts to authenticated;
grant all on public.blog_posts to service_role;
alter table public.blog_posts enable row level security;

create policy "public reads published" on public.blog_posts for select to anon, authenticated using (publication_status = 'published');
create policy "staff read all" on public.blog_posts for select to authenticated using (public.is_staff(auth.uid()));
create policy "editors insert" on public.blog_posts for insert to authenticated with check (public.can_edit(auth.uid()));
create policy "editors update" on public.blog_posts for update to authenticated using (public.can_edit(auth.uid())) with check (public.can_edit(auth.uid()));
create policy "editors delete" on public.blog_posts for delete to authenticated using (public.can_edit(auth.uid()));

create trigger audit_blog_posts after insert or update or delete on public.blog_posts for each row execute function public.audit_trigger();
create trigger touch_blog_posts before update on public.blog_posts for each row execute function public.update_updated_at_column();
