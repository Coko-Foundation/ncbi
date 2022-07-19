exports.up = knex =>
  knex.schema.table('collections', table => table.string('alias').alter())
