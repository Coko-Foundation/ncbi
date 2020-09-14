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

    let status = 'requestReview'
    status =
      usersReview.length > 0 &&
      usersReview.every(review => review.status === 'approve')
        ? 'approve'
        : status

    status = usersReview.some(review => review.status === 'requestChanges')
      ? 'requestChanges'
      : status

    return {
      status,
      usersReview: usersReview.map(userReview =>
        pick(userReview, ['id', 'status', 'userId']),
      ),
    }
  }

  async loadReview() {
    const usersReview = await Review.query().where({
      bookComponentVersionId: this.message.bookComponentVersionId,
    })

    return usersReview || []
  }

  async userHasReview(userId) {
    const usersReview = await this.loadReview()
    return usersReview.find(review => review.userId === userId)
  }

  async doReview() {
    if (this.message.type === 'requestReview') {
      Promise.all(
        this.message.users.map(async user => {
          if (!(await this.userHasReview(user.id))) {
            const reviewCreated = new Review({
              bookComponentVersionId: this.message.bookComponentVersionId,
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
          userId: this.message.currentUser,
        })
        .patch({
          status: this.message.type,
        })
    }
    return await this.checkResponses()
  }
}

module.exports = ReviewService
