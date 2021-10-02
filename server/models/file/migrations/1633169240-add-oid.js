exports.up = async knex =>
  Promise.all([
    knex.schema.table('files', table => {
      table.integer('oid')
    }),
  ])
