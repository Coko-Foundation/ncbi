DROP VIEW IF EXISTS dashboard;

CREATE VIEW dashboard (id, type, created, updated, workflow, organisation_id, title, metadata, settings, subtitle) AS
Select id, type, created, updated, workflow, organisation_id, title, metadata, settings, status, alias, published_date, sub_title from Books union all
Select id, type, created, updated, workflow, organisation_id, title, metadata, settings, status, alias, NULL as published_date, '[]' as sub from Collections
WHERE settings @> '{"isCollectionGroup": false}'
;