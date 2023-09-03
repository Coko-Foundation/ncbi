DROP VIEW IF EXISTS dashboard;

CREATE VIEW dashboard (id, type, created, updated, workflow, organisation_id, title, metadata, settings) AS
Select Books.id, Books.type, Books.created, Books.updated, Books.workflow, ob.organization_id, Books.title, Books.metadata, Books.settings, Books.status, Books.alias, Books.published_date, Books.funded_content_type, Books.version, Books.sub_title from Books 
inner join organizations_books ob on ob.book_id = Books.id where organization_type = 'publisher' union all
Select id, type, created, updated, workflow, organisation_id, title, metadata, settings, status, alias, NULL as published_date, NULL as funded_content_type, NULL as version, NULL as sub_title from Collections
WHERE settings @> '{"isCollectionGroup": false}'
;
