-- =====================================================
-- AI Job Agent - Production Database Schema (Consolidated)
-- =====================================================

create extension if not exists pgcrypto;

--------------------------------------------------------
-- PROFILES
--------------------------------------------------------

create table if not exists public.profiles (
    id uuid primary key references auth.users(id) on delete cascade,

    full_name text,
    job_title text,
    email text,
    professional_summary text,

    phone text,
    location text,
    summary text,

    avatar_url text,

    skills text[] default '{}',
    experience jsonb default '[]'::jsonb,
    education jsonb default '[]'::jsonb,
    projects jsonb default '[]'::jsonb,
    certifications jsonb default '[]'::jsonb,
    links jsonb default '[]'::jsonb,

    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

--------------------------------------------------------
-- RESUMES
--------------------------------------------------------
-- NOTE: column is `storage_path`, matching the live database.
-- If your app code uses `file_path`, update the code to use
-- `storage_path` instead (see chat notes) rather than renaming here.

create table if not exists public.resumes (

    id uuid primary key default gen_random_uuid(),

    user_id uuid not null
        references public.profiles(id)
        on delete cascade,

    file_name text not null,

    storage_path text not null unique,

    mime_type text not null,

    file_size bigint not null,

    parsed boolean not null default false,

    created_at timestamptz default now()
);

--------------------------------------------------------
-- EXPERIENCES
--------------------------------------------------------

create table if not exists public.experiences (

    id uuid primary key default gen_random_uuid(),

    profile_id uuid not null
        references public.profiles(id)
        on delete cascade,

    company text not null,

    position text not null,

    employment_type text,

    location text,

    start_date date,

    end_date date,

    current_job boolean default false,

    description text,

    technologies text[] default '{}',

    created_at timestamptz default now()
);

--------------------------------------------------------
-- EDUCATION
--------------------------------------------------------

create table if not exists public.education (

    id uuid primary key default gen_random_uuid(),

    profile_id uuid references public.profiles(id) on delete cascade,

    institution text,

    degree text,

    field_of_study text,

    cgpa text,

    start_date date,

    end_date date,

    created_at timestamptz default now()
);

--------------------------------------------------------
-- PROJECTS
--------------------------------------------------------

create table if not exists public.projects (

    id uuid primary key default gen_random_uuid(),

    profile_id uuid references public.profiles(id) on delete cascade,

    title text,

    description text,

    github_url text,

    live_url text,

    technologies text[] default '{}',

    created_at timestamptz default now()
);

--------------------------------------------------------
-- CERTIFICATIONS
--------------------------------------------------------

create table if not exists public.certifications (

    id uuid primary key default gen_random_uuid(),

    profile_id uuid references public.profiles(id) on delete cascade,

    title text,

    issuer text,

    issue_date date,

    credential_url text,

    created_at timestamptz default now()
);

--------------------------------------------------------
-- LINKS
--------------------------------------------------------

create table if not exists public.links (

    id uuid primary key default gen_random_uuid(),

    profile_id uuid references public.profiles(id) on delete cascade,

    type text,

    url text,

    created_at timestamptz default now()
);

--------------------------------------------------------
-- SKILLS
--------------------------------------------------------

create table if not exists public.skills (

    id uuid primary key default gen_random_uuid(),

    profile_id uuid references public.profiles(id) on delete cascade,

    skill text not null,

    category text,

    created_at timestamptz default now()
);

--------------------------------------------------------
-- INDEXES
--------------------------------------------------------

create index if not exists idx_resume_user
on public.resumes(user_id);

create index if not exists idx_exp_profile
on public.experiences(profile_id);

create index if not exists idx_projects_profile
on public.projects(profile_id);

create index if not exists idx_education_profile
on public.education(profile_id);

create index if not exists idx_skills_profile
on public.skills(profile_id);

--------------------------------------------------------
-- UPDATED_AT TRIGGER
--------------------------------------------------------

create or replace function public.update_timestamp()
returns trigger
language plpgsql
as $$
begin
    new.updated_at = now();
    return new;
end;
$$;

drop trigger if exists update_profile_timestamp
on public.profiles;

create trigger update_profile_timestamp
before update
on public.profiles
for each row
execute function public.update_timestamp();

--------------------------------------------------------
-- AUTO CREATE PROFILE
--------------------------------------------------------

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin

insert into public.profiles(id, email)

values(
    new.id,
    new.email
)
on conflict (id) do nothing;

return new;

end;
$$;

drop trigger if exists on_auth_user_created
on auth.users;

create trigger on_auth_user_created

after insert

on auth.users

for each row

execute function public.handle_new_user();

--------------------------------------------------------
-- STORAGE BUCKET
--------------------------------------------------------

insert into storage.buckets(id, name, public)

values('resumes', 'resumes', false)

on conflict(id) do nothing;

--------------------------------------------------------
-- ENABLE RLS
--------------------------------------------------------

alter table public.profiles enable row level security;

alter table public.resumes enable row level security;

alter table public.experiences enable row level security;

alter table public.education enable row level security;

alter table public.projects enable row level security;

alter table public.certifications enable row level security;

alter table public.links enable row level security;

alter table public.skills enable row level security;

--------------------------------------------------------
-- PROFILES POLICIES
--------------------------------------------------------

drop policy if exists "Users own profile" on public.profiles;

create policy "Users own profile"
on public.profiles
for all
to authenticated
using(auth.uid() = id)
with check(auth.uid() = id);

--------------------------------------------------------
-- RESUMES POLICIES
--------------------------------------------------------

drop policy if exists "Users own resumes" on public.resumes;

create policy "Users own resumes"
on public.resumes
for all
to authenticated
using(auth.uid() = user_id)
with check(auth.uid() = user_id);

--------------------------------------------------------
-- EXPERIENCES POLICIES
--------------------------------------------------------

drop policy if exists "Users own experiences" on public.experiences;

create policy "Users own experiences"
on public.experiences
for all
to authenticated
using(auth.uid() = profile_id)
with check(auth.uid() = profile_id);

--------------------------------------------------------
-- EDUCATION POLICIES
--------------------------------------------------------

drop policy if exists "Users own education" on public.education;

create policy "Users own education"
on public.education
for all
to authenticated
using(auth.uid() = profile_id)
with check(auth.uid() = profile_id);

--------------------------------------------------------
-- PROJECTS POLICIES
--------------------------------------------------------

drop policy if exists "Users own projects" on public.projects;

create policy "Users own projects"
on public.projects
for all
to authenticated
using(auth.uid() = profile_id)
with check(auth.uid() = profile_id);

--------------------------------------------------------
-- CERTIFICATIONS POLICIES
--------------------------------------------------------

drop policy if exists "Users own certifications" on public.certifications;

create policy "Users own certifications"
on public.certifications
for all
to authenticated
using(auth.uid() = profile_id)
with check(auth.uid() = profile_id);

--------------------------------------------------------
-- LINKS POLICIES
--------------------------------------------------------

drop policy if exists "Users own links" on public.links;

create policy "Users own links"
on public.links
for all
to authenticated
using(auth.uid() = profile_id)
with check(auth.uid() = profile_id);

--------------------------------------------------------
-- SKILLS POLICIES
--------------------------------------------------------

drop policy if exists "Users own skills" on public.skills;

create policy "Users own skills"
on public.skills
for all
to authenticated
using(auth.uid() = profile_id)
with check(auth.uid() = profile_id);

--------------------------------------------------------
-- STORAGE POLICIES
--------------------------------------------------------

drop policy if exists "Users upload resumes" on storage.objects;
drop policy if exists "Users read resumes" on storage.objects;
drop policy if exists "Users delete resumes" on storage.objects;

create policy "Users upload resumes"
on storage.objects
for insert
to authenticated
with check(
    bucket_id = 'resumes'
    and auth.uid()::text = (storage.foldername(name))[1]
);

create policy "Users read resumes"
on storage.objects
for select
to authenticated
using(
    bucket_id = 'resumes'
    and auth.uid()::text = (storage.foldername(name))[1]
);

create policy "Users delete resumes"
on storage.objects
for delete
to authenticated
using(
    bucket_id = 'resumes'
    and auth.uid()::text = (storage.foldername(name))[1]
);

--------------------------------------------------------
-- FORCE SCHEMA CACHE RELOAD
--------------------------------------------------------

notify pgrst, 'reload schema';
