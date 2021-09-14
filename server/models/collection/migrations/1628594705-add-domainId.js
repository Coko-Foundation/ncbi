exports.up = async knex =>
  Promise.all([
    knex.schema.table('collections', table => {
      table.text('domainId')
    }),
  ])
