exports.up = async knex =>
  Promise.all([
    knex.schema.table('team_members', table => {
      table.string('award_number')
      table.string('awardee_affiliation')
    }),
  ])
