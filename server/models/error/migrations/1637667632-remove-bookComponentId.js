exports.up = async knex =>
  Promise.all([
    knex.schema.table('errors', table => {
      table.dropColumn('book_component_id')
    }),
  ])
