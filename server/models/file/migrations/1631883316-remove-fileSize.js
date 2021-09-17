exports.up = async knex =>
  Promise.all([
    knex.schema.table('files', table => {
      table.dropColumn('file_size')
    }),
  ])
