const {
  BookComponent,
  BookComponentFile,
  BookSettingsTemplate,
  Channel,
  ChannelMember,
  Organisation,
  Team,
  TeamMember,
  User,
} = require('@pubsweet/models')

const clear = async () => {
  await ChannelMember.query().delete()
  await Channel.query().delete()
  await BookComponentFile.query().delete()
  await BookComponent.query().delete()
  await TeamMember.query().delete()
  await Team.query().delete()
  await User.query().delete()
  await BookSettingsTemplate.query().delete()
  await Organisation.query().delete()
}

module.exports = clear
