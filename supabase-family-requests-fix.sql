-- Family signup fix (applied 2026-12-31 to Supabase grannygo hlwqarknqzombffpgvpd)
-- family.html sent source/utm_* fields with no matching columns, so PostgREST
-- rejected the whole family_requests insert and the error was only logged.
alter table public.family_requests add column if not exists city text, add column if not exists postal_code text, add column if not exists hobbies text[], add column if not exists chosen_activities text[], add column if not exists preferred_days_times text[], add column if not exists schedule_notes text, add column if not exists frequency text, add column if not exists agreement text, add column if not exists psa_wsa text, add column if not exists how_heard text, add column if not exists source text, add column if not exists utm_source text, add column if not exists utm_medium text, add column if not exists utm_campaign text, add column if not exists utm_content text, add column if not exists utm_term text, add column if not exists referrer text, add column if not exists landing_page text, add column if not exists user_id uuid, add column if not exists client_request_id uuid;
create unique index if not exists family_requests_client_request_id_key on public.family_requests (client_request_id);
alter table public.family_requests enable row level security;
drop policy if exists "family_requests_authenticated_insert" on public.family_requests;
create policy "family_requests_authenticated_insert" on public.family_requests for insert to authenticated with check (consent = true and (user_id is null or user_id = auth.uid()));
revoke update, delete, truncate, references, trigger on public.family_requests from anon, authenticated;
grant insert on public.family_requests to anon, authenticated;
notify pgrst, 'reload schema';
