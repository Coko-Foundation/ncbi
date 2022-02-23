exports.up = async knex =>
  Promise.all([
    knex.schema.table('book_component_files', table => {
      table.string('ownerId').references('users')
    }),
  ])
