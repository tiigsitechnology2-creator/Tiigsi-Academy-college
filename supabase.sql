-- TIIGSI Technology Academy database schema
-- Run this in Supabase SQL Editor. Enable Row Level Security before production use.
create table if not exists public.students (
  id uuid primary key default gen_random_uuid(),
  student_number integer not null unique,
  full_name text not null,
  gender text not null check (gender in ('Male','Female')),
  phone text not null,
  parent_phone text not null,
  registration_date date not null,
  study_time text not null,
  study_shift text not null check (study_shift in ('Morning','Afternoon','Night')),
  instructors text[] not null,
  marks integer[] not null default array[null,null,null,null,null,null,null,null],
  created_at timestamptz not null default now()
);
create table if not exists public.exam_records (
  id uuid primary key default gen_random_uuid(),
  student_id uuid references public.students(id) on delete cascade,
  student_number integer not null,
  student_name text not null,
  exam_date date not null default current_date,
  marks integer[] not null,
  total integer not null,
  average numeric(5,2) not null,
  grade text not null,
  exams_taken integer not null,
  complete boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.students enable row level security;
alter table public.exam_records enable row level security;
-- Example policies for a trusted private academy app.
-- Replace these permissive demo policies with authenticated-user policies
-- before putting real student data online.
create policy "demo read students" on public.students for select using (true);
create policy "demo insert students" on public.students for insert with check (true);
create policy "demo update students" on public.students for update using (true) with check (true);
create policy "demo delete students" on public.students for delete using (true);
create policy "demo read exam records" on public.exam_records for select using (true);
create policy "demo insert exam records" on public.exam_records for insert with check (true);
create policy "demo update exam records" on public.exam_records for update using (true) with check (true);
create policy "demo delete exam records" on public.exam_records for delete using (true);
