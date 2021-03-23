const config = require('config')
const { sendEmail: send } = require('@coko/server')

const from = config.get('mailer.from')

const sendEmail = data => {
  const { content, subject, to } = data

  const emailData = {
    from,
    html: `<p>${content}</p>`,
    subject,
    text: content,
    to,
  }

  send(emailData)
}

module.exports = { sendEmail }
