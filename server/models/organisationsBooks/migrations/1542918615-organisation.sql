create table organizations_books (
  id uuid primary key,
  type text not null,
  created timestamp with time zone not null default current_timestamp,
  updated timestamp with time zone,
  organization_type varchar(255),
  organization_id uuid not null,
  book_id uuid not null,
);
