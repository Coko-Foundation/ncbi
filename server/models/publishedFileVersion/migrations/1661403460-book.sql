CREATE TABLE published_file_versions (
    "id" uuid NOT NULL,
    "book_id" uuid,
    "book_component_id" uuid,
    "file_version_id" uuid,
    "book_component_version_name" text,
    "file_version_name" text,
    "book_metadata" jsonb,
    "book_component_metadata" jsonb,
    "created" timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated" timestamptz,
    CONSTRAINT "published_file_versions_book_id_foreign" FOREIGN KEY ("book_id") REFERENCES "books"("id"),
    CONSTRAINT "published_file_versions_book_component_id_foreign" FOREIGN KEY ("book_component_id") REFERENCES "book_component"("id"),
    CONSTRAINT "published_file_versions_file_version_id_foreign" FOREIGN KEY ("file_version_id") REFERENCES "file_versions"("id"),
    PRIMARY KEY ("id")
);
