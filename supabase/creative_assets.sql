-- OpenArt-generated creative assets, stored privately per authenticated user.
create table if not exists public.creative_assets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  task_id uuid null references public.tasks(id) on delete set null,
  media_type text not null check (media_type in ('image','video')),
  model text not null, prompt text not null, storage_path text not null,
  mime_type text not null, bytes bigint not null default 0 check (bytes >= 0),
  created_at timestamptz not null default now()
);
create index if not exists creative_assets_user_created_idx on public.creative_assets (user_id, created_at desc);
create index if not exists creative_assets_task_idx on public.creative_assets (task_id) where task_id is not null;
alter table public.creative_assets enable row level security;
grant select, insert, delete on public.creative_assets to authenticated;
create policy "Users read own creative assets" on public.creative_assets for select to authenticated using ((select auth.uid()) = user_id);
create policy "Users insert own creative assets" on public.creative_assets for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Users delete own creative assets" on public.creative_assets for delete to authenticated using ((select auth.uid()) = user_id);
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('creative-assets', 'creative-assets', false, 104857600, array['image/png','image/jpeg','image/webp','video/mp4','video/webm'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;
create policy "Users read own creative files" on storage.objects for select to authenticated using (bucket_id = 'creative-assets' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "Users upload own creative files" on storage.objects for insert to authenticated with check (bucket_id = 'creative-assets' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "Users delete own creative files" on storage.objects for delete to authenticated using (bucket_id = 'creative-assets' and (storage.foldername(name))[1] = (select auth.uid())::text);