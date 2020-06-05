create table book_component (
  -- base
  id uuid primary key,
  type text not null,
  created timestamp with time zone not null default current_timestamp,
  updated timestamp with time zone,
  
  -- foreign
  book_id uuid not null references books,
  division_id uuid not null references divisions,

  -- own
  abstract text,
  status text,
  version_name text,
  component_type text,
  is_published boolean default false,
  title text,
  files jsonb,
  archived boolean default false,
  metadata jsonb
);
