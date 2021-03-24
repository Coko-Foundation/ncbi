
create table books (
  -- base
  id uuid primary key,
  type text not null,
  created timestamp with time zone not null default current_timestamp,
  updated timestamp with time zone,

  -- foreign
  organisation_id uuid not null references organisations,
  file_id uuid references files,
  divisions jsonb,
  collections jsonb,
  
  -- own
  status text default 'progress',
  agreement Boolean NOT NULL default false,
  domain_id text,
  domain text,
  abstract text,
  title text,
  workflow text,
  edition text,
  settings jsonb,
  metadata jsonb
);
