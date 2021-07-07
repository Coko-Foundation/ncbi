/* eslint-disable class-methods-use-this */
/* eslint-disable no-return-await */
const { Team, TeamMember } = require('@pubsweet/models')
const flatten = require('lodash/flatten')

const ReviewService = require('../review/review')

class ValidateStatus {
  constructor(model) {
    this.model = model
    this.setBookComponent(model)
  }

  setBookComponent(bookComponent) {
    this.bookComponent = bookComponent
  }

  setReview(review) {
    this.review = review
  }

  async allReviewsApproved() {
    return (
      (await ReviewService.checkResponses(this.review)).decision === 'approve'
    )
  }

  async bookComponentNotInReview() {
    const { status } = this.bookComponent
    return status !== 'in-review'
  }

  async bookComponentInReview() {
    const { status } = this.bookComponent
    return status === 'in-review'
  }

  async validate(reviewStatus, userId) {
    const { status } = this.model

    const checks = this.pattern[status].find(
      validNext => validNext.status === reviewStatus,
    )

    const validateUsers = (
      await Promise.all(
        ((checks || {}).by || []).map(async user => await this[user](userId)),
      )
    ).some(entity => entity === true)

    const validateCustomRules = (
      await Promise.all(
        ((checks || {}).customRule || []).map(async rule => await this[rule]()),
      )
    ).every(entity => entity === true)

    return validateUsers && validateCustomRules
  }

  async isSysAdmin(userId) {
    const sysAdminTeam = await Team.query().findOne({
      role: 'sysAdmin',
      global: true,
    })

    const sysAdminMember = await TeamMember.query().findOne({
      userId,
      teamId: sysAdminTeam.id,
    })

    return !!sysAdminMember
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
        .concat(bookEditors ? [bookEditors] : [])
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
}

module.exports = ValidateStatus
