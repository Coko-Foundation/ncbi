
create table books (
  -- base
  id uuid primary key,
  type text not null,
  created timestamp with time zone not null default current_timestamp,
  updated timestamp with time zone,

  -- foreign
  organisation_id uuid not null references organisations,
  divisions jsonb not null,

  -- own
  status text,
  title text,
  metadata jsonb
  
);
