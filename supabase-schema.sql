-- ProofWall Supabase Schema
-- Run this script in your Supabase SQL Editor (https://supabase.com/dashboard)

create extension if not exists pgcrypto;

-- 1. Walls table (widget settings, plan & Polar checkout state)
create table if not exists public.walls (
  id text primary key,
  brand_name text,
  plan text not null default 'free',
  checkout_id text,
  theme text not null default 'light',
  layout text not null default 'grid',
  accent_color text not null default '#4F46E5',
  border_radius int not null default 12,
  star_color text not null default '#F59E0B',
  show_branding boolean not null default true,
  show_summary_bar boolean not null default true,
  created_at timestamptz not null default now()
);

-- 2. Testimonials table
create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(),
  wall_id text not null references public.walls(id) on delete cascade,
  author_name text not null,
  author_role text,
  avatar_data text,
  rating int not null default 5 check (rating >= 1 and rating <= 5),
  content text not null,
  highlight_text text,
  source text not null default 'direct',
  approved boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists idx_testimonials_wall_id on public.testimonials(wall_id);
create index if not exists idx_testimonials_approved on public.testimonials(wall_id, approved);

-- 3. Grant table privileges to anon & authenticated roles
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.walls to anon, authenticated;
grant select, insert, update, delete on public.testimonials to anon, authenticated;

-- 4. Enable Row Level Security (RLS)
alter table public.walls enable row level security;
alter table public.testimonials enable row level security;

-- 5. Anonymous & public policies for MVP SaaS operation
drop policy if exists "Allow public read walls" on public.walls;
create policy "Allow public read walls"
  on public.walls for select
  to anon, authenticated
  using (true);

drop policy if exists "Allow public insert walls" on public.walls;
create policy "Allow public insert walls"
  on public.walls for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Allow public update walls" on public.walls;
create policy "Allow public update walls"
  on public.walls for update
  to anon, authenticated
  using (true)
  with check (true);

drop policy if exists "Allow public read testimonials" on public.testimonials;
create policy "Allow public read testimonials"
  on public.testimonials for select
  to anon, authenticated
  using (true);

drop policy if exists "Allow public insert testimonials" on public.testimonials;
create policy "Allow public insert testimonials"
  on public.testimonials for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Allow public update testimonials" on public.testimonials;
create policy "Allow public update testimonials"
  on public.testimonials for update
  to anon, authenticated
  using (true)
  with check (true);

drop policy if exists "Allow public delete testimonials" on public.testimonials;
create policy "Allow public delete testimonials"
  on public.testimonials for delete
  to anon, authenticated
  using (true);
