exports.up = async knex =>
  Promise.all([
    knex.schema.table('errors', table => {
      table.integer('bcms_id')
    }),
  ])
