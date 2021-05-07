exports.up = async knex =>
  Promise.all([
    knex.schema.table('users', table => {
      table.boolean('pdf2xmlVendor')
    }),
  ])
