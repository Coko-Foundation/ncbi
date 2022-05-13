exports.up = knex =>
  knex.schema.table('ncbi_notification_messages', table => {
    table.renameColumn('bcms_id', 'object_id')
  })
