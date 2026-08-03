import { createClient, SupabaseClient } from '@supabase/supabase-js';

// Get active configuration from env or local storage runtime override
export function getSupabaseCredentials() {
  const customUrl = typeof window !== 'undefined' ? localStorage.getItem('tnteu_supabase_url') : null;
  const customKey = typeof window !== 'undefined' ? localStorage.getItem('tnteu_supabase_anon_key') : null;

  const url = customUrl || import.meta.env.VITE_SUPABASE_URL || '';
  const key = customKey || import.meta.env.VITE_SUPABASE_ANON_KEY || '';

  const isConfigured = Boolean(
    url && 
    key && 
    url !== 'https://your-supabase-project.supabase.co' && 
    key !== 'your-supabase-anon-key'
  );

  return { url, key, isConfigured };
}

const { url, key, isConfigured } = getSupabaseCredentials();

// Default fallback client URL/key if not provided to prevent runtime instantiation errors
const safeUrl = isConfigured ? url : 'https://placeholder.supabase.co';
const safeKey = isConfigured ? key : 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.placeholder';

export const supabase: SupabaseClient = createClient(safeUrl, safeKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});

export const SUPABASE_IS_CONFIGURED = isConfigured;

// SQL Schema for user to copy-paste into Supabase SQL Editor
export const SUPABASE_SQL_SCHEMA = `-- TNTEU Digital Portal Comprehensive Database Schema for Supabase SQL Editor

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- 1. Create 'profiles' table
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('admin', 'college')),
  full_name text,
  name text,
  email text not null unique,
  phone text,
  mobile text,
  verified boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. Create 'college_profiles' table
create table if not exists public.college_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  college_name text not null,
  college_code text not null unique,
  affiliation_number text,
  district text,
  principal_name text,
  email text,
  phone text,
  mobile text,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected', 'suspended')),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 3. Create 'admin_profiles' table
create table if not exists public.admin_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  employee_id text not null unique,
  department text,
  designation text default 'Administrator',
  email text,
  name text,
  full_name text,
  phone text,
  mobile text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 4. Create 'certificates' table
create table if not exists public.certificates (
  certificate_id text primary key,
  id text,
  student_id text,
  student_name text not null,
  register_number text not null,
  certificate_type text not null,
  issue_date text,
  qr_code text,
  qr_verification_url text,
  digital_signature text,
  pdf_url text,
  status text not null default 'Pending Review',
  approved_by text,
  college_name text,
  college_code text,
  programme text,
  passing_year text,
  requested_date text,
  remarks text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 5. Create 'students' table
create table if not exists public.students (
  student_id text primary key,
  register_number text not null unique,
  student_name text not null,
  college_id text,
  college_name text,
  college_code text,
  programme text,
  semester text,
  attendance_percentage numeric default 0,
  attendance_marks numeric default 0,
  exam_eligibility text default 'Eligible',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 6. Create 'attendance' table
create table if not exists public.attendance (
  attendance_id text primary key,
  student_id text,
  register_number text,
  student_name text,
  college_id text,
  college_code text,
  college_name text,
  programme text,
  semester text,
  date text,
  total_working_days numeric default 100,
  days_attended numeric default 0,
  percentage numeric default 0,
  attendance_marks numeric default 0,
  eligibility text default 'Eligible',
  status text default 'Verified',
  updated_at text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 7. Create 'internal_marks' table
create table if not exists public.internal_marks (
  id text primary key,
  student_id text,
  register_number text,
  student_name text,
  college_id text,
  assignments numeric default 0,
  seminars numeric default 0,
  observation numeric default 0,
  internal_tests numeric default 0,
  attendance_marks numeric default 0,
  final_internal_marks numeric default 0,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 8. Create 'answer_scripts' table
create table if not exists public.answer_scripts (
  qr_id text primary key,
  id text,
  student_id text,
  register_number text,
  student_name text,
  college_name text,
  programme text,
  subject text,
  subject_code text,
  subject_name text,
  semester text,
  max_marks numeric default 70,
  mapping_status text,
  theory_marks numeric,
  internal_marks numeric,
  attendance_marks numeric,
  practical_marks numeric,
  total_marks numeric,
  result text,
  remarks text,
  evaluation_status text,
  initial_committee text,
  final_committee text,
  status text default 'Ready for Evaluation',
  mapped_at text,
  evaluated_at text,
  verified_at text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 9. Create 'grievances' table
create table if not exists public.grievances (
  ticket_id text primary key,
  id text,
  ticket_number text,
  college_id text,
  college_name text,
  college_code text,
  category text,
  subject text,
  description text,
  status text default 'Submitted',
  assigned_officer text,
  timeline jsonb default '[]'::jsonb,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 10. Create 'feedback' table
create table if not exists public.feedback (
  feedback_id text primary key,
  id text,
  college_id text,
  college_name text,
  category text,
  feedback_text text,
  raw_feedback text,
  ai_summary text,
  sentiment text,
  approval_percentage numeric,
  approval_pct numeric,
  improvement_pct numeric,
  top_suggestions text[],
  recommendation text,
  submitted_date text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 11. Create 'college_submissions' table
create table if not exists public.college_submissions (
  id text primary key,
  college_id text,
  college_name text,
  college_code text,
  category text,
  doc_type text,
  academic_year text,
  title text,
  description text,
  file_count numeric default 1,
  file_url text,
  submitted_date text,
  status text default 'Pending',
  admin_remarks text,
  verification_notes text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 12. Create 'circulars' table
create table if not exists public.circulars (
  id text primary key,
  title text not null,
  ref_number text not null,
  category text not null,
  content text not null,
  published_date text not null,
  issued_by text default 'Registrar, TNTEU',
  target_district text default 'All',
  file_url text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 13. Create 'student_returns' table
create table if not exists public.student_returns (
  id text primary key,
  college_id text,
  college_name text,
  college_code text,
  academic_year text,
  course text,
  total_students numeric,
  submitted_date text,
  status text default 'Submitted',
  remarks text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Storage Buckets
insert into storage.buckets (id, name, public) values ('certificates', 'certificates', true) on conflict (id) do nothing;
insert into storage.buckets (id, name, public) values ('documents', 'documents', true) on conflict (id) do nothing;
insert into storage.buckets (id, name, public) values ('qr_codes', 'qr_codes', true) on conflict (id) do nothing;
insert into storage.buckets (id, name, public) values ('reports', 'reports', true) on conflict (id) do nothing;

-- Enable Row Level Security (RLS)
alter table public.profiles enable row level security;
alter table public.college_profiles enable row level security;
alter table public.admin_profiles enable row level security;
alter table public.certificates enable row level security;
alter table public.students enable row level security;
alter table public.attendance enable row level security;
alter table public.internal_marks enable row level security;
alter table public.answer_scripts enable row level security;
alter table public.grievances enable row level security;
alter table public.feedback enable row level security;
alter table public.college_submissions enable row level security;
alter table public.circulars enable row level security;
alter table public.student_returns enable row level security;

-- Universal Policies (Allow All for authenticated users & app API calls)
create policy "Allow all profiles" on public.profiles for all using (true) with check (true);
create policy "Allow all college profiles" on public.college_profiles for all using (true) with check (true);
create policy "Allow all admin profiles" on public.admin_profiles for all using (true) with check (true);
create policy "Allow all certificates" on public.certificates for all using (true) with check (true);
create policy "Allow all students" on public.students for all using (true) with check (true);
create policy "Allow all attendance" on public.attendance for all using (true) with check (true);
create policy "Allow all internal_marks" on public.internal_marks for all using (true) with check (true);
create policy "Allow all answer_scripts" on public.answer_scripts for all using (true) with check (true);
create policy "Allow all grievances" on public.grievances for all using (true) with check (true);
create policy "Allow all feedback" on public.feedback for all using (true) with check (true);
create policy "Allow all college_submissions" on public.college_submissions for all using (true) with check (true);
create policy "Allow all circulars" on public.circulars for all using (true) with check (true);
create policy "Allow all student_returns" on public.student_returns for all using (true) with check (true);
`;
