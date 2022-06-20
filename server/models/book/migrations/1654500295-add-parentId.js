exports.up = async knex =>
  Promise.all([
    knex.schema.hasColumn('books', 'parent_id').then(exists => {
      if (!exists) {
        knex.schema.table('books', table => {
          table.uuid('parentId').nullable()
        })
      }
    }),
  ])
