exports.up = async knex =>
  Promise.all([
    knex.schema.table('ncbi_notification_messages', table => {
      table.string('packageType')
    }),
  ])
