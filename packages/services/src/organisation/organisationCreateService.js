// const config = require('config')

// const { model: Organisation } = require('ncbi-data-model/src/organisation')
// const {
//   models: [{ model: Team }],
// } = require('@pubsweet/model-team')

// class OrganisationCreateService {
//   constructor(data) {
//     this.organisationModel = new Organisation(data)
//   }

//   async save() {
//     return this.organisationModel.save()
//   }

//   /* Factory Create Organisation Services */
//   static async create(data) {
//     const service = new OrganisationCreateService(data)
//     const organisation = await service.save()

//     const teams = Object.keys(config.authsome.teams)
//     await Promise.all(
//       teams.map(async team => {
//         const tm = await Team.query().upsertGraphAndFetch({
//           name: config.authsome.teams[team].name,
//           objectId: organisation.id,
//           objectType: 'Organisation',
//           role: team,
//         })
//         return tm
//       }),
//     )

//     return organisation
//   }

//   /* Factory Create Organisation Services with Members */
//   /* TODO: merge this with the above */
//   static async createWithMembers(data, members) {
//     const service = new OrganisationCreateService(data)
//     const organisation = await service.save()

//     const teams = Object.keys(config.authsome.teams)
//     await Promise.all(
//       teams.map(async team => {
//         const tm = await Team.query().upsertGraphAndFetch(
//           {
//             members,
//             name: config.authsome.teams[team].name,
//             objectId: organisation.id,
//             objectType: 'Organisation',
//             role: team,
//           },
//           {
//             relate: true,
//             unrelate: true,
//           },
//         )
//         return tm
//       }),
//     )

//     return organisation
//   }

//   // static async createWithTeamsAndUsers({ users, ...data }) {
//   //   /* Create Organisation */
//   //   const organisation = await OrganisationCreateService.create(data)

//   //   /* Create Teams for specific organisation */
//   //   if (users) {
//   //     const team = await Team.query().findOne({
//   //       object_id: organisation.id,
//   //       object_type: 'Organisation',
//   //       role,
//   //     })
//   //     console.log(organisation, team, users, '67777777777777777777')
//   //     await TeamMember.query().insert(
//   //       users.map(id => ({ team_id: team.id, user_id: id })),
//   //     )
//   //   }

//   //   return organisation
//   // }
// }

// module.exports = OrganisationCreateService
