-- Granny Go VSC badge process, Toronto/GTA focus. Run in Supabase SQL editor if needed.
alter table public.neighbor_applications add column if not exists has_vsc text check (has_vsc in ('yes','no','not_sure'));

create table if not exists public.vsc_submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  email text not null,
  status text not null default 'pending_review' check (status in ('pending_review','verified','expired','needs_update')),
  issue_date date not null,
  police_service text not null,
  storage_path text not null,
  consent_at timestamptz not null,
  verified_at timestamptz,
  expires_at date generated always as ((issue_date + interval '12 months')::date) stored,
  review_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists vsc_submissions_user_idx on public.vsc_submissions(user_id, created_at desc);
alter table public.vsc_submissions enable row level security;

create or replace function public.vsc_guard_status() returns trigger language plpgsql security definer set search_path=public as $$
begin
  if coalesce(auth.jwt()->>'email','') <> 'grannygo.admin@gmail.com' then
    if tg_op='INSERT' then new.status:='pending_review'; new.verified_at:=null; new.review_notes:=null; end if;
    if tg_op='UPDATE' then
      if old.status='verified' and new.status<>'pending_review' then raise exception 'Verified VSC status can only be changed by Granny Go review'; end if;
      if new.status not in ('pending_review') then raise exception 'VSC status is set by Granny Go review'; end if;
      new.verified_at:=null; new.review_notes:=old.review_notes; new.user_id:=old.user_id; new.email:=old.email;
    end if;
  end if;
  new.updated_at:=now(); return new;
end $$;
drop trigger if exists vsc_guard_status on public.vsc_submissions;
create trigger vsc_guard_status before insert or update on public.vsc_submissions for each row execute function public.vsc_guard_status();

drop policy if exists "vsc own select" on public.vsc_submissions;
create policy "vsc own select" on public.vsc_submissions for select to authenticated using (auth.uid()=user_id or auth.jwt()->>'email'='grannygo.admin@gmail.com');
drop policy if exists "vsc own insert" on public.vsc_submissions;
create policy "vsc own insert" on public.vsc_submissions for insert to authenticated with check (auth.uid()=user_id and lower(email)=lower(auth.jwt()->>'email'));
drop policy if exists "vsc own update" on public.vsc_submissions;
create policy "vsc own update" on public.vsc_submissions for update to authenticated using (auth.uid()=user_id or auth.jwt()->>'email'='grannygo.admin@gmail.com') with check (auth.uid()=user_id or auth.jwt()->>'email'='grannygo.admin@gmail.com');

insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('vsc-proofs','vsc-proofs',false,10485760,array['application/pdf','image/jpeg','image/png','image/heic','image/heif'])
on conflict (id) do update set public=false,file_size_limit=10485760,allowed_mime_types=excluded.allowed_mime_types;

drop policy if exists "vsc proof own insert" on storage.objects;
create policy "vsc proof own insert" on storage.objects for insert to authenticated with check (bucket_id='vsc-proofs' and (storage.foldername(name))[1]=auth.uid()::text);
drop policy if exists "vsc proof own select" on storage.objects;
create policy "vsc proof own select" on storage.objects for select to authenticated using (bucket_id='vsc-proofs' and ((storage.foldername(name))[1]=auth.uid()::text or auth.jwt()->>'email'='grannygo.admin@gmail.com'));
drop policy if exists "vsc proof own update" on storage.objects;
create policy "vsc proof own update" on storage.objects for update to authenticated using (bucket_id='vsc-proofs' and (storage.foldername(name))[1]=auth.uid()::text) with check (bucket_id='vsc-proofs' and (storage.foldername(name))[1]=auth.uid()::text);
drop policy if exists "vsc proof own delete" on storage.objects;
create policy "vsc proof own delete" on storage.objects for delete to authenticated using (bucket_id='vsc-proofs' and (storage.foldername(name))[1]=auth.uid()::text);

create or replace view public.neighbor_vsc_badges as
select user_id, date_trunc('month', issue_date)::date as verified_month, expires_at
from public.vsc_submissions
where status='verified' and expires_at >= current_date;
grant select on public.neighbor_vsc_badges to anon, authenticated;
