exports.up = async knex =>
  Promise.all([
    knex.schema.table('organisations', table => {
      table.dropColumn('book_count')
    }),
  ])
