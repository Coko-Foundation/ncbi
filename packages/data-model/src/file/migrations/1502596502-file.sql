create table files (
  -- base
  id uuid primary key,
  type text not null,
  created timestamp with time zone not null default current_timestamp,
  updated timestamp with time zone,
  -- own

  size int,
  mimetype text,
  path text,
  name text not null
);