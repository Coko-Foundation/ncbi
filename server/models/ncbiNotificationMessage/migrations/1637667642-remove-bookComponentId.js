exports.up = async knex =>
  Promise.all([
    knex.schema.table('ncbi_notification_messages', table => {
      table.dropColumn('book_component_id')
    }),
  ])
