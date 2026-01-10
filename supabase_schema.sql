-- Create a table for public profiles (extends auth.users)
create table profiles (
  id uuid references auth.users on delete cascade not null primary key,
  email text,
  full_name text,
  subscription_tier text default 'free', -- 'free', 'starter', 'pro', 'business'
  generations_count int default 0,
  generations_limit int default 1,     -- 1 for free, 5 for starter, 15 for pro, 50 for business
  subscription_end_date timestamptz
);

-- Turn on Row Level Security
alter table profiles enable row level security;

-- Create policies
create policy "Public profiles are viewable by everyone." on profiles
  for select using (true);

create policy "Users can insert their own profile." on profiles
  for insert with check (auth.uid() = id);

create policy "Users can update own profile." on profiles
  for update using (auth.uid() = id);

-- Create a table for generated apps
create table generated_apps (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users not null,
  name text,
  prompt text not null,
  code text not null,
  created_at timestamptz default now()
);

alter table generated_apps enable row level security;

create policy "Users can view own apps" on generated_apps
  for select using (auth.uid() = user_id);

create policy "Users can insert own apps" on generated_apps
  for insert with check (auth.uid() = user_id);


-- Function to handle new user signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name, generations_limit)
  values (
    new.id, 
    new.email, 
    new.raw_user_meta_data->>'full_name',
    1 -- Default limit
  );
  return new;
end;
$$ language plpgsql security definer;

-- Trigger the function every time a user is created
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Create a table for Content Reward Program applicants
create table promoters (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  email text not null,
  platform text, -- e.g. YouTube, TikTok, X
  profile_url text,
  pitch text,
  status text default 'pending', -- pending, approved, rejected
  created_at timestamptz default now()
);

alter table promoters enable row level security;

-- Allow anyone (public/anon) to submit an application
create policy "Allow public insert application" on promoters
  for insert with check (true);
