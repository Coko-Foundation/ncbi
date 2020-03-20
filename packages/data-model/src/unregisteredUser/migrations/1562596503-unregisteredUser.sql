create table unregistered_users (
  -- base
  id uuid primary key,
  type text not null,
  created timestamp with time zone not null default current_timestamp,
  updated timestamp with time zone,
  -- own

  organisations jsonb,
  metadata jsonb
);