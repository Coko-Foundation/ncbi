create table organizations_books (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
	"type" text NOT NULL DEFAULT 'organizationsBooks'::text,
	created timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
	updated timestamptz NULL,
	organization_type varchar(255) NULL,
	organization_id uuid NOT NULL,
	book_id uuid NOT NULL,
	CONSTRAINT organizations_books_pkey PRIMARY KEY (id),
	UNIQUE (book_id, organization_id, organization_type)
);
