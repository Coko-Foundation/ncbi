create table book_component_version (
  -- base
  id uuid primary key,
  type text not null,
  created timestamp with time zone not null default current_timestamp,
  updated timestamp with time zone,
  
  -- foreign
  book_id uuid not null references books,
  book_component_id uuid not null references book_component(book_component_version_id) INITIALLY DEFERRED,
  owner_id uuid not null references users,

  -- own
  job_id text default null,
  abstract text,
  is_replacement boolean default false,
  status text,
  version_name text,
  published_date timestamp with time zone default current_timestamp,
  title text,
  metadata jsonb
);
