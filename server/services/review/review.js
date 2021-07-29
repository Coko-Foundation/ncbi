/* eslint-disable consistent-return */
/* eslint-disable no-return-await */

const pick = require('lodash/pick')
const flatten = require('lodash/flatten')
const { Team } = require('@pubsweet/models')

const { model: BookComponent } = require('../../models/bookComponent')
const { model: Review } = require('../../models/review')

class ReviewService {
  constructor(message = {}) {
    this.message = message

    this.bookComponent = BookComponent.query().findOne({
      id: message.channel.bookComponentId,
    })

    this.type = message.type
  }

  async userHasReview(userId) {
    const usersReview = await this.loadReview()
    return usersReview.find(review => review.userId === userId)
  }

  async loadReview() {
    const usersReview = await Review.query().where({
      bookComponentVersionId: this.message.channel.bookComponentId,
    })

    return usersReview || []
  }

  async getPreviewers() {
    const bookComponentTeamMembers = await Team.query()
      .where({
        objectId: this.bookComponent.id,
        objectType: 'bookComponent',
        role: 'previewer',
      })
      .eager('[members(onlyEnabledUsers).[user, alias]]')

    const bookTeamMembers = await Team.query()
      .where({
        objectId: this.bookComponent.bookId,
        objectType: 'book',
        role: 'previewer',
      })
      .eager('[members(onlyEnabledUsers).[user, alias]]')

    const previewerUsers = flatten(
      (bookComponentTeamMembers || [])
        .concat(bookTeamMembers)
        .map(team => team.members.map(teamMember => teamMember.user)),
    )

    return previewerUsers
  }

  async userIsAuthor(userId) {
    const bookComponentAthors = await Team.query()
      .findOne({
        objectId: this.bookComponent.id,
        objectType: 'bookComponent',
        role: 'author',
      })
      .eager('[members(onlyEnabledUsers).[user, alias]]')

    const bookAthors = await Team.query()
      .findOne({
        objectId: this.bookComponent.bookId,
        objectType: 'book',
        role: 'author',
      })
      .eager('[members(onlyEnabledUsers).[user, alias]]')

    const editorsUsers = flatten(
      (bookComponentAthors ? [bookComponentAthors] : [])
        .concat(bookAthors ? [bookAthors] : [])
        .map(team => team.members.map(teamMember => teamMember.user)),
    )

    const foundUser = editorsUsers.find(user => user.id === userId)

    return !!foundUser
  }

  async userIsPreviewer(userId) {
    const bookComponentPreviewers = await Team.query()
      .findOne({
        objectId: this.bookComponent.id,
        objectType: 'bookComponent',
        role: 'previewer',
      })
      .eager('[members(onlyEnabledUsers).[user, alias]]')

    const bookPreviewers = await Team.query()
      .findOne({
        objectId: this.bookComponent.bookId,
        objectType: 'book',
        role: 'previewer',
      })
      .eager('[members(onlyEnabledUsers).[user, alias]]')

    const previewerUsers = flatten(
      (bookComponentPreviewers ? [bookComponentPreviewers] : [])
        .concat(bookPreviewers ? [bookPreviewers] : [])
        .map(team => team.members.map(teamMember => teamMember.user)),
    )

    const foundUser = previewerUsers.find(user => user.id === userId)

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

    const bookComponentEditors = await Team.query()
      .findOne({
        objectId: this.bookComponent.id,
        objectType: 'bookComponent',
        role: 'editor',
      })
      .eager('[members(onlyEnabledUsers).[user, alias]]')

    const editorsUsers = flatten(
      (bookComponentEditors ? [bookComponentEditors] : [])
        .concat([bookEditors] || [])
        .map(team => team.members.map(teamMember => teamMember.user)),
    )

    const foundUser = editorsUsers.find(user => user.id === userId)

    return !!foundUser
  }

  async validate(userId) {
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
          if (
            this.bookComponent.status === 'pre-published' ||
            this.bookComponent.status === 'approve'
          ) {
            return await Review.query()
              .patch({
                messageId: this.message.id,
                decision: null,
              })
              .findOne({
                bookComponentVersionId: this.message.channel.bookComponentId,
                userId: user.id,
              })
          }

          if (!(await this.userHasReview(user.id))) {
            const reviewCreated = new Review({
              bookComponentVersionId: this.message.channel.bookComponentId,
              messageId: this.message.id,
              userId: user.id,
            })

            return await reviewCreated.save()
          }
        }),
      )
    } else if (this.type === 'requestChanges' || this.type === 'approve') {
      const query = {
        bookComponentVersionId: this.message.channel.bookComponentId,
        userId,
      }

      if (this.type === 'requestChanges') {
        query.decision = null
      }

      await Review.query().findOne(query).patch({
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
