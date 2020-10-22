create table organisations (
  id uuid primary key,
  type text not null,
  created timestamp with time zone not null default current_timestamp,
  updated timestamp with time zone,
  name varchar(255),
  email varchar(255),
  agreement Boolean NOT NULL default false,
  document tsvector,
  organization_type varchar(255),
  accepted_source_submissions varchar(255)
);
