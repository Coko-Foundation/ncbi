/* eslint-disable consistent-return */
/* eslint-disable no-return-await */
const { model: Review } = require('ncbi-data-model/src/review')
const { model: BookComponent } = require('ncbi-data-model/src/bookComponent/')
const {
  model: BookComponentVersion,
} = require('ncbi-data-model/src/bookComponentVersion/')

const {
  models: [{ model: Team }],
} = require('@pubsweet/model-team')

const pick = require('lodash/pick')
const flatten = require('lodash/flatten')

class ReviewService {
  constructor(message = {}) {
    this.message = message
    this.bookComponent = BookComponent.query().findOne({
      bookComponentVersionId: message.channel.bookComponentVersionId,
    })
    this.type = message.type

    this.fileVersion = BookComponentVersion.query()
      .findOne({ bookComponentId: message.channel.bookComponentVersionId })
      .orderBy('versionName', 'desc')
  }

  async userHasReview(userId) {
    const usersReview = await this.loadReview()
    return usersReview.find(review => review.userId === userId)
  }

  async loadReview() {
    const usersReview = await Review.query().where({
      bookComponentVersionId: this.message.channel.bookComponentVersionId,
      fileVersionId: this.fileVersion.id,
    })

    return usersReview || []
  }

  async getPreviewers() {
    const bookComponentTeamMembers = await Team.query()
      .where({
        objectId: this.bookComponent.id,
        objectType: 'bookComponent',
        role: 'Previewer',
      })
      .eager('[members(onlyEnabledUsers).[user, alias]]')

    const previewerUsers = flatten(
      bookComponentTeamMembers.map(team =>
        team.members.map(teamMember => teamMember.user),
      ),
    )

    return previewerUsers
  }

  async userIsAuthor(userId) {
    const bookEditors = await Team.query()
      .findOne({
        objectId: this.bookComponent.id,
        objectType: 'bookComponent',
        role: 'author',
      })
      .eager('[members(onlyEnabledUsers).[user, alias]]')
    const editorsUsers = flatten(
      [bookEditors].map(team =>
        team.members.map(teamMember => teamMember.user),
      ),
    )
    const foundUser = editorsUsers.find(user => user.id === userId)

    return !!foundUser
  }

  async userIsPreviewer(userId) {
    const bookEditors = await Team.query()
      .findOne({
        objectId: this.bookComponent.id,
        objectType: 'bookComponent',
        role: 'Previewer',
      })
      .eager('[members(onlyEnabledUsers).[user, alias]]')
    const editorsUsers = flatten(
      [bookEditors].map(team =>
        team.members.map(teamMember => teamMember.user),
      ),
    )
    const foundUser = editorsUsers.find(user => user.id === userId)

    return !!foundUser
  }

  async userIsEditor(userId) {
    const bookEditors = await Team.query()
      .findOne({
        objectId: this.bookComponent.bookId,
        objectType: 'book',
        role: 'editor',
      })
      .eager('[members(onlyEnabledUsers).[user, alias]]')
    const editorsUsers = flatten(
      [bookEditors].map(team =>
        team.members.map(teamMember => teamMember.user),
      ),
    )
    const foundUser = editorsUsers.find(user => user.id === userId)

    return !!foundUser
  }

  async validate(userId) {
    this.fileVersion = await this.fileVersion
    this.bookComponent = await this.bookComponent
    if (
      this.userIsPreviewer(userId) &&
      (this.type === 'requestChanges' || this.type === 'approve')
    ) {
      return true
    }

    if (
      (this.userIsAuthor(userId) || this.userIsEditor(userId)) &&
      this.type === 'in-review'
    ) {
      return true
    }

    return false
  }

  async doReview(userId) {
    if (!(await this.validate())) return false
    const previewerUsers = await this.getPreviewers()
    if (this.type === 'in-review') {
      Promise.all(
        previewerUsers.map(async user => {
          if (!(await this.userHasReview(user.id))) {
            const reviewCreated = new Review({
              bookComponentVersionId: this.message.channel
                .bookComponentVersionId,
              fileVersionId: this.fileVersion.id,
              messageId: this.message.id,
              userId: user.id,
            })
            return await reviewCreated.save()
          }
        }),
      )
    } else if (this.type === 'requestChanges' || this.type === 'approve') {
      const query = {
        bookComponentVersionId: this.message.channel.bookComponentVersionId,
        userId,
      }
      if (this.type === 'requestChanges') {
        query.decision = null
      }

      await Review.query()
        .findOne(query)
        .patch({
          decision: this.type,
        })
    }
  }

  static async checkResponses(usersReview) {
    let decision = 'in-review'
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
}

module.exports = ReviewService
