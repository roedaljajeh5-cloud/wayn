-- نفّذ الملف في Supabase SQL Editor مرة واحدة لتجهيز قاعدة البيانات.
create extension if not exists pgcrypto;

create table if not exists public.shops (
 id uuid primary key default gen_random_uuid(),
 name text not null,
 category text not null,
 phone text,
 address text not null,
 hours text,
 description text,
 lat double precision,
 lng double precision,
 approved boolean not null default false,
 created_at timestamptz not null default now()
);

-- حسابات المسؤولين: أضف UUID الخاص بمستخدم Supabase Auth بعد إنشاء حسابه.
create table if not exists public.admin_users (
 user_id uuid primary key references auth.users(id) on delete cascade,
 created_at timestamptz not null default now()
);

alter table public.shops enable row level security;
alter table public.admin_users enable row level security;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
 select exists (select 1 from public.admin_users where user_id = auth.uid());
$$;

-- تنظيف السياسات القديمة عند إعادة تشغيل الملف.
drop policy if exists "Public can read approved shops" on public.shops;
drop policy if exists "Anyone can suggest a shop" on public.shops;
drop policy if exists "Admins can read all shops" on public.shops;
drop policy if exists "Admins can update shops" on public.shops;
drop policy if exists "Admins can delete shops" on public.shops;
drop policy if exists "Admins can insert shops" on public.shops;
drop policy if exists "Users can verify their admin record" on public.admin_users;

create policy "Public can read approved shops" on public.shops
 for select using (approved = true);
create policy "Admins can read all shops" on public.shops
 for select to authenticated using (public.is_admin());
create policy "Anyone can suggest a shop" on public.shops
 for insert to anon, authenticated with check (approved = false);
create policy "Admins can insert shops" on public.shops
 for insert to authenticated with check (public.is_admin());
create policy "Admins can update shops" on public.shops
 for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "Admins can delete shops" on public.shops
 for delete to authenticated using (public.is_admin());
create policy "Users can verify their admin record" on public.admin_users
 for select to authenticated using (user_id = auth.uid());

-- خطوات إنشاء أول مسؤول:
-- 1) أنشئ مستخدماً من Supabase Dashboard > Authentication > Users.
-- 2) انسخ UUID الخاص به.
-- 3) نفّذ: insert into public.admin_users (user_id) values ('ضع-UUID-هنا');
