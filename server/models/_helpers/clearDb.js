const {
  BookComponent,
  BookComponentFile,
  Channel,
  ChannelMember,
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
}

module.exports = clear
