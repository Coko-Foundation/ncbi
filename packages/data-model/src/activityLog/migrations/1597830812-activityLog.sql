create table activity_log (
  -- base
  id uuid primary key,
  type text not null,
  created timestamp with time zone not null default current_timestamp,
  updated timestamp with time zone,
  
  -- foreign
  user_id uuid not null references users,

  -- own
  object_id uuid not null,
  table_name text,
  action text,
  description text
);
