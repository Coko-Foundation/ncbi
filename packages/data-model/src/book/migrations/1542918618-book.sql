
create table books (
  -- base
  id uuid primary key,
  type text not null,
  created timestamp with time zone not null default current_timestamp,
  updated timestamp with time zone,

  -- foreign
  organisation_id uuid not null references organisations,
  file_id uuid references files,
  divisions jsonb not null,
  collections jsonb,
  -- own
  parent_book_id uuid,
  status text default 'progress',
  title text,
  workflow varchar(100),
  edition varchar(100),
  settings jsonb,
  metadata jsonb
  
);
