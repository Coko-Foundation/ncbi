create table book_component (
  -- base
  id uuid primary key,
  type text not null,
  created timestamp with time zone not null default current_timestamp,
  updated timestamp with time zone,
  
  -- editoria base
  deleted boolean default false,

  -- foreign
  book_id uuid not null references books,
  division_id uuid not null references divisions,

  -- own
  archived boolean default false,
  metadata jsonb
);
