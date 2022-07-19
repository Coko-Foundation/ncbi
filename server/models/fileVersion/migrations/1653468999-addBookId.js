exports.up = async knex =>
  Promise.all([
    knex.schema.table('file_versions', table => {
      table.string('bookId').references('books')
    }),
  ])
