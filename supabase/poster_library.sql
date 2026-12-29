-- Private Poster Library for Content Operations Tracker.
create table if not exists public.poster_library (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null,
  category text not null default 'Campaign',
  caption text not null default '',
  campaign_date date,
  platform text not null default 'Facebook Feed',
  source text not null default 'manual',
  source_message_id text,
  relay_path text,
  relay_sha256 text,
  file_name text not null,
  storage_path text not null,
  mime_type text not null default 'image/jpeg',
  bytes bigint not null default 0 check (bytes >= 0),
  status text not null default 'pending_review' check (status in ('pending_review','approved','rejected')),
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  reviewed_at timestamptz,
  constraint poster_library_user_source_message_unique unique (user_id, source_message_id)
);
create index if not exists poster_library_user_created_idx on public.poster_library(user_id, created_at desc);
create index if not exists poster_library_user_status_idx on public.poster_library(user_id, status, campaign_date);
alter table public.poster_library enable row level security;
grant select, insert, update, delete on public.poster_library to authenticated;
drop policy if exists "Users read own posters" on public.poster_library;
create policy "Users read own posters" on public.poster_library for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "Users insert own posters" on public.poster_library;
create policy "Users insert own posters" on public.poster_library for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists "Users update own posters" on public.poster_library;
create policy "Users update own posters" on public.poster_library for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
drop policy if exists "Users delete own posters" on public.poster_library;
create policy "Users delete own posters" on public.poster_library for delete to authenticated using ((select auth.uid()) = user_id);
insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('poster-library','poster-library',false,15728640,array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public=false,file_size_limit=excluded.file_size_limit,allowed_mime_types=excluded.allowed_mime_types;
drop policy if exists "Users read own poster files" on storage.objects;
create policy "Users read own poster files" on storage.objects for select to authenticated using (bucket_id='poster-library' and (storage.foldername(name))[1]=(select auth.uid())::text);
drop policy if exists "Users upload own poster files" on storage.objects;
create policy "Users upload own poster files" on storage.objects for insert to authenticated with check (bucket_id='poster-library' and (storage.foldername(name))[1]=(select auth.uid())::text);
drop policy if exists "Users update own poster files" on storage.objects;
create policy "Users update own poster files" on storage.objects for update to authenticated using (bucket_id='poster-library' and (storage.foldername(name))[1]=(select auth.uid())::text) with check (bucket_id='poster-library' and (storage.foldername(name))[1]=(select auth.uid())::text);
drop policy if exists "Users delete own poster files" on storage.objects;
create policy "Users delete own poster files" on storage.objects for delete to authenticated using (bucket_id='poster-library' and (storage.foldername(name))[1]=(select auth.uid())::text);
