create schema if not exists app;

create table if not exists app.user_profiles (
  user_id text primary key,
  email text not null,
  display_name text not null,
  avatar_key text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists user_profiles_email_key
  on app.user_profiles (lower(email));

create table if not exists app.user_progress (
  user_id text primary key,
  data jsonb not null default '{}'::jsonb,
  version integer not null default 1,
  updated_at timestamptz not null default now()
);

create table if not exists app.user_settings (
  user_id text primary key,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
