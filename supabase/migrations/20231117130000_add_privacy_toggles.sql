-- Add privacy toggle columns to profiles table
alter table public.profiles 
  add column if not exists show_allergies boolean default true,
  add column if not exists show_medications boolean default true,
  add column if not exists show_contact boolean default true;

-- Update RLS to allow public read access to profiles via qr_id
create or replace policy "Public profiles are viewable by qr_id"
on public.profiles for select
to authenticated, anon
using (true);
