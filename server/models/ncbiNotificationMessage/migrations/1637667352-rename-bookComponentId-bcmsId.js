exports.up = async knex =>
  Promise.all([
    knex.schema.table('ncbi_notification_messages', table => {
      table.renameColumn('book_component_id', 'bcms_id')
    }),
  ])
