exports.up = async knex =>
  Promise.all([
    knex.schema.table('books', table => {
      table.uuid('parentId').nullable()
    }),
  ])
