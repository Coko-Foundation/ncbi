exports.up = knex =>
  knex.schema.table('errors', table => {
    table.renameColumn('bcms_id', 'object_id')
  })
