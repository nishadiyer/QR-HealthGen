-- Create profiles table
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade not null primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  qr_id text unique,
  name text,
  age integer,
  blood_group text,
  allergies text,
  medications text,
  conditions text,
  emergency_contact text,
  notes text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  constraint user_id_unique unique (user_id)
);

-- Set up Row Level Security (RLS)
alter table public.profiles enable row level security;

-- Create policies for RLS
create policy "Users can view their own profile"
  on public.profiles for select
  using ( auth.uid() = user_id );

create policy "Users can update their own profile"
  on public.profiles for update
  using ( auth.uid() = user_id );

create policy "Users can insert their own profile"
  on public.profiles for insert
  with check ( auth.uid() = user_id );

-- Create a function to handle updated_at
create or replace function public.handle_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql security definer;

-- Create trigger for updated_at
create or replace trigger handle_profiles_updated_at
  before update on public.profiles
  for each row execute procedure public.handle_updated_at();
