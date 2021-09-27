const Error = require('./error')

class SubmissionError extends Error {
  errorCategory = 'submission-errors'
  async handleError() {
    await this.saveErrors()
  }
}

module.exports = SubmissionError
