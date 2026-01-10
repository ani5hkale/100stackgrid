-- RUN THIS SCRIPT IN SUPABASE SQL EDITOR TO FIX "PROJECTS NOT SHOWING"

-- 1. Add missing columns to profiles if they don't exist
do $$ 
begin
    if not exists (select 1 from information_schema.columns where table_name = 'profiles' and column_name = 'full_name') then
        alter table profiles add column full_name text;
    end if;

    if not exists (select 1 from information_schema.columns where table_name = 'profiles' and column_name = 'generations_limit') then
        alter table profiles add column generations_limit int default 1;
    end if;
end $$;

-- 2. Create generated_apps table if it doesn't exist
create table if not exists generated_apps (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users not null,
  name text,
  prompt text not null,
  code text not null,
  created_at timestamptz default now()
);

-- CRITICAL FIX: Ensure 'name' column exists
do $$ 
begin
    if not exists (select 1 from information_schema.columns where table_name = 'generated_apps' and column_name = 'name') then
        alter table generated_apps add column name text;
    end if;

    if not exists (select 1 from information_schema.columns where table_name = 'generated_apps' and column_name = 'deployment_url') then
        alter table generated_apps add column deployment_url text;
    end if;
end $$;

-- 3. Re-enable RLS and policies for generated_apps to be safe
alter table generated_apps enable row level security;

drop policy if exists "Users can view own apps" on generated_apps;
create policy "Users can view own apps" on generated_apps
  for select using (auth.uid() = user_id);

drop policy if exists "Users can insert own apps" on generated_apps;
create policy "Users can insert own apps" on generated_apps
  for insert with check (auth.uid() = user_id);

-- 4. Update the handle_new_user function to include the new default limit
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
