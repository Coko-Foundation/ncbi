create table book_component_files (
  -- base
  id uuid primary key,
  type text not null,
  created timestamp with time zone not null default current_timestamp,
  updated timestamp with time zone,
  -- own

    -- foreign
  book_component_id uuid references book_component,
  book_component_version_id uuid references book_component_version,
  file_id uuid references files,
  parent_id uuid,

  -- own
  category text,
  tag text,
  version_name text,
  status text,
  copied boolean default false,
  constraint exactly_one_file check(
        (book_component_version_id is not null and book_component_id is null)
        or
        (book_component_version_id is null and book_component_id is not null)
    )
);