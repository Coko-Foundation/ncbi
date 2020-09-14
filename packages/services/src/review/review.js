/* eslint-disable consistent-return */
/* eslint-disable no-return-await */
const { model: Review } = require('ncbi-data-model/src/review')
const pick = require('lodash/pick')

class ReviewService {
  constructor(message = {}) {
    this.message = message
  }

  async checkResponses() {
    const usersReview = await this.loadReview()

    let decision = 'requestReview'
    decision =
      usersReview.length > 0 &&
      usersReview.every(review => review.decision === 'approve')
        ? 'approve'
        : decision

    decision = usersReview.some(review => review.decision === 'requestChanges')
      ? 'requestChanges'
      : decision

    return {
      decision,
      usersReview: usersReview.map(userReview =>
        pick(userReview, ['id', 'decision', 'userId']),
      ),
    }
  }

  async userHasReview(userId, decision = undefined) {
    const usersReview = await this.loadReview()
    return usersReview.find(review => {
      let found = review.userId === userId
      if (decision !== undefined) {
        found = found && review.decision === decision
      }
      return found
    })
  }

  async loadReview() {
    const usersReview = await Review.query().where({
      bookComponentVersionId: this.message.bookComponentVersionId,
    })

    return usersReview || []
  }

  async doReview() {
    if (this.message.type === 'requestReview') {
      Promise.all(
        this.message.users.map(async user => {
          if (!(await this.userHasReview(user.id, null))) {
            const reviewCreated = new Review({
              bookComponentVersionId: this.message.bookComponentVersionId,
              fileVersionId: this.message.fileVersionId,
              messageId: this.message.id,
              userId: user.id,
            })
            return await reviewCreated.save()
          }
        }),
      )
    } else if (
      this.message.type === 'requestChanges' ||
      this.message.type === 'approve'
    ) {
      await Review.query()
        .findOne({
          bookComponentVersionId: this.message.bookComponentVersionId,
          decision: null,
          userId: this.message.currentUser,
        })
        .patch({
          decision: this.message.type,
        })
    }
    return await this.checkResponses()
  }
}

module.exports = ReviewService
