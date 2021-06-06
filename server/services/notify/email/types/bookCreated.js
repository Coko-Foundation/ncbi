const { logger } = require('@coko/server')

const Organisation = require('../../../../models/organisation/organisation')

const {
  emailListWithoutCurrentUser,
  getOrganisationEmailsByTeam,
  sendEmail,
} = require('./_helpers')

const bookCreatedEmail = async context => {
  try {
    const { bookTitle, organisationId, userId, alias } = context

    let emails = await getOrganisationEmailsByTeam(organisationId, 'orgAdmin')

    emails = await emailListWithoutCurrentUser(emails, userId)
    if (emails.length === 0) return

    const organisation = await Organisation.query()
      .findById(organisationId)
      .throwIfNotFound()

    const content = `
      A new book named ${bookTitle} has been created in your organization ${organisation.name} with BCMSID: BCMS${alias}.
    `

    const data = {
      content,
      subject: 'New book created',
      to: emails.join(','),
    }

    sendEmail(data)
  } catch (e) {
    logger.error(e)
  }
}

module.exports = bookCreatedEmail
