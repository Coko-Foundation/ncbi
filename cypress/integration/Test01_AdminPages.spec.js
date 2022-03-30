/* eslint-disable jest/no-commented-out-tests */
const { admin } = require('../support/credentials')

describe('System Admin pages (Organisation)', () => {
  //   before(() => {
  //     cy.exec('node ./scripts/truncateDB.js')
  //     cy.exec('node ./scripts/seeds/index.js')
  //   })

  it('Validates create of organisation', () => {
    cy.login(admin)

    cy.visit('/dashboard')
    cy.url().should('eq', `${Cypress.config().baseUrl}/dashboard`)
    // this needs to select tab based on test id
    cy.contains('Organizations').click({ force: true })
    cy.get('button[data-test-id="create-organisation"]').click()
    cy.contains('New Organization')
    cy.get('input[name="name"]').focus().blur()
    cy.get('input[name="abbreviation"]').focus().blur()
    cy.get('input[name="settings.type.funder"]').should('have.value', 'false')

    cy.get('input[name="settings.type.publisher"]').should(
      'have.value',
      'false',
    )

    cy.get('button[data-test-id="save-new-organisation"]').click()
    cy.contains('Name is required')
    cy.contains('Abbreviated name is required')
    cy.get('button[data-test-id="cancel-new-organisation"]').click()
  })

  //   it('Creates new organisation ', () => {
  //     cy.login(admin)

  //     cy.visit('/admin/organization')
  //     cy.url().should('eq', `${Cypress.config().baseUrl}/admin/organization`)

  //     cy.get('button[data-test-id="create-organisation"]').click()
  //     cy.contains('New Organization')
  //     cy.get('input[name="name"]').type(organisation.name)
  //     cy.get('input[name="email"]').type(organisation.email)
  //     cy.get('button[data-test-id="save-new-organisation"]').click()
  //     cy.contains(organisation.name)
  //   })

  //   /* eslint-disable-next-line jest/no-commented-out-tests */
  //   // it('Searches organisation ', () => {
  //   //   cy.login(admin)

  //   //   cy.visit('/admin/organization')
  //   //   cy.url().should('eq', `${Cypress.config().baseUrl}/admin/organization`)

  //   //   cy.get('button[data-test-id="create-organisation"]').click()
  //   //   cy.contains('New Organization')
  //   //   cy.get('input[name="name"]').type(organisation.name)
  //   //   cy.get('input[name="email"]').type(organisation.email)
  //   //   cy.get('button[data-test-id="save-new-organisation"]').click()
  //   //   cy.contains(organisation.name)

  //   //   cy.get('button[data-test-id="create-organisation"]').click()
  //   //   cy.contains('New Organization')
  //   //   cy.get('input[name="name"]').type(organisation2.name)
  //   //   cy.get('input[name="email"]').type(organisation2.email)
  //   //   cy.get('button[data-test-id="save-new-organisation"]').click()
  //   //   cy.contains(organisation2.name)
  //   //   cy.get('[data-test-id="search"]').type(organisation2.name)
  //   //   cy.get('[role="grid"]').contains(organisation2.name)
  //   //   cy.get('[role="grid"]').should('not.contain', organisation.name)
  //   // })

  //   it('Select all organisations, delete all', () => {
  //     cy.login(admin)

  //     cy.visit('/admin/organization')
  //     cy.url().should('eq', `${Cypress.config().baseUrl}/admin/organization`)
  //     cy.get('[data-test-id="select-all"]').click()

  //     cy.get('input[type="checkbox"]').each(($el, index, $list) => {
  //       cy.get($el).should('have.prop', 'checked', true)
  //     })

  //     cy.get('[data-test-id="bulk-delete-organisations"]').click()
  //     cy.get('[data-test-id="confirmation-confirm"]').click()
  //     cy.get('[role="grid"]').should('not.contain', organisation)
  //     cy.get('[role="grid"]').should('not.contain', organisation2)
  //   })

  //   it('Creates new organisation for (to be available for bulk actions) ', () => {
  //     cy.login(admin)

  //     cy.visit('/admin/organization')

  //     cy.get('button[data-test-id="create-organisation"]').click()
  //     cy.contains('New Organization')
  //     cy.get('input[name="name"]').type(organisation.name)
  //     cy.get('input[name="email"]').type(organisation.email)
  //     cy.get('button[data-test-id="save-new-organisation"]').click()
  //     cy.contains(organisation.name)
  //   })

  //   it('Delete organisation bulk', () => {
  //     cy.login(admin)

  //     cy.visit('/admin/organization')

  //     cy.get('.ReactVirtualized__Table__rowColumn:first label').click({
  //       force: true,
  //     })

  //     cy.get('[data-test-id="bulk-delete-organisations"]').click()
  //     cy.get('[data-test-id="confirmation-confirm"]').click()
  //     cy.url().should('eq', `${Cypress.config().baseUrl}/admin/organization`)
  //   })

  //   it('Edits the organisation ', () => {
  //     cy.visit('/login')
  //     cy.get('input[name="username"]').type(admin.username)
  //     cy.get('input[name="password"]').type(admin.password)
  //     cy.get('button[type="submit"]').click({ force: true })
  //     cy.visit('/admin/organization')

  //     cy.get('button[data-test-id="create-organisation"]').click()
  //     cy.contains('New Organization')
  //     cy.get('input[name="name"]').type(organisation.name)
  //     cy.get('input[name="email"]').type(organisation.email)
  //     cy.get('button[data-test-id="save-new-organisation"]').click()

  //     cy.get('[aria-colindex="2"]').click({
  //       force: true,
  //     })

  //     cy.get('input[name="name"]').should('have.value', organisation.name)

  //     cy.get('input[name="name"]').type(`-edit`)
  //     cy.get('[data-test-id="save-edit-organisation"]').click()

  //     cy.get('input[name="name"]').should(
  //       'have.value',
  //       `${organisation.name}-edit`,
  //     )
  //   })

  //   it('Cancel the edit of organisation', () => {
  //     cy.login(admin)

  //     cy.visit('/admin/organization')

  //     cy.get('.ReactVirtualized__Table__row [aria-colindex="2"]').click({
  //       force: true,
  //     })

  //     cy.get('input[name="name"]').type(`-cancel`)
  //     cy.get('[data-test-id="cancel-edit-organisation"]').click()

  //     cy.get('input[name="name"]').should($input => {
  //       const val = $input.val()
  //       expect(val).not.to.include('-cancel')
  //     })
  //   })

  //   it('Delete the organisation from edit form', () => {
  //     cy.login(admin)

  //     cy.visit('/admin/organization')

  //     cy.get('.ReactVirtualized__Table__row [aria-colindex="2"]').click({
  //       force: true,
  //     })

  //     cy.get('[data-test-id="delete-edit-organisation"]').click()
  //     cy.get('[data-test-id="confirmation-confirm"]').click()
  //     cy.url().should('eq', `${Cypress.config().baseUrl}/admin/organization`)
  //   })

  //   it('Creates new organisation for (to be available for users to register ) ', () => {
  //     cy.login(admin)

  //     cy.visit('/admin/organization')

  //     cy.get('button[data-test-id="create-organisation"]').click()
  //     cy.contains('New Organization')
  //     cy.get('input[name="name"]').type(organisation.name)
  //     cy.get('input[name="email"]').type(organisation.email)
  //     cy.get('button[data-test-id="save-new-organisation"]').click()
  //     cy.contains(organisation.name)
  //   })

  //   it('User signs up at the organisation', () => {
  //     cy.login(admin)

  //     cy.visit('/admin/organization')

  //     cy.visit('/signup')
  //     cy.get('input[name="givenName"]').type(generalUser.username)
  //     cy.get('input[name="surname"]').type(generalUser.username)
  //     cy.get('input[name="username"]').type(generalUser.username)
  //     cy.get('input[name="email"]').type(generalUser.email)
  //     cy.get('input[name="password"]').type(generalUser.password)
  //     cy.get('input[name="confirmpassword"]').type(generalUser.password)

  //     cy.get('.basic-single')
  //       .type(organisation.name)
  //       .type('{downarrow}{enter}')
  //       .blur({ force: true })

  //     cy.get('button[type="submit"]').click({ force: true })
  //     cy.contains('User has been created successfully!')
  //   })

  //   it('View organisation Users', () => {
  //     cy.login(admin)

  //     cy.visit('/admin/organization')
  //     cy.get('.ReactVirtualized__Table__row').contains(organisation.name).click()
  //     cy.get('input[name="name"]').should('have.value', organisation.name)
  //     cy.get('[data-test-id="users-page"]').click()

  //     cy.contains(generalUser.username)
  //   })

  //   it('Searches users ', () => {
  //     cy.login(admin)

  //     cy.visit('/admin/organization')
  //     cy.url().should('eq', `${Cypress.config().baseUrl}/admin/organization`)

  //     cy.visit('/admin/organization')
  //     cy.get('.ReactVirtualized__Table__row').contains(organisation.name).click()

  //     cy.get('[data-test-id="users-page"]').click()
  //     cy.get('.ReactVirtualized__Table__row').contains(generalUser.username)

  //     cy.get('[data-test-id="search"]').type(generalUser.username)
  //     cy.get('[role="grid"]').contains(generalUser.username)
  //     // cy.get('[data-test-id="search"]').type('123')
  //     //
  //     // cy.get('[role="grid"]').should('not.contain', generalUser.username)
  //   })

  //   it('Accept users bulk', () => {
  //     cy.login(admin)

  //     cy.visit('/admin/organization')

  //     cy.get('.ReactVirtualized__Table__row').contains(organisation.name).click()
  //     cy.get('input[name="name"]').should('have.value', organisation.name)
  //     cy.get('[data-test-id="users-page"]').click()
  //     cy.get('[data-test-id="select-all"]').click()
  //     cy.get('[data-test-id="bulk-update-accept"]').click({ force: true })
  //     cy.get('li').contains('Accept').click({ force: true })
  //     cy.get('[data-test-id="confirmation-confirm"]').click({ force: true })

  //     cy.get('[aria-colindex="7"] span')
  //       .invoke('attr', 'title')
  //       .should('contain', 'Accepted')
  //   })

  //   it('Add teams to user from bulk actions', () => {
  //     cy.login(admin)

  //     cy.visit('/admin/organization')

  //     cy.get('.ReactVirtualized__Table__row').contains(organisation.name).click()
  //     cy.get('[data-test-id="users-page"]').click()

  //     cy.get('[data-test-id="select-all"]').click()

  //     cy.get('[data-test-id="bulk-update-teams"]').click({ force: true })
  //     cy.get('li').contains('Editor').click({ force: true })
  //     cy.get('[data-test-id="confirmation-confirm"]').click({ force: true })
  //     cy.get('[aria-colindex="6"] ').contains('Editor')
  //   })

  //   it('User modal, change data and make Org Admin', () => {
  //     cy.login(admin)

  //     cy.visit('/admin/organization')

  //     cy.get('.ReactVirtualized__Table__row').contains(organisation.name).click()
  //     cy.get('input[name="name"]').should('have.value', organisation.name)
  //     cy.get('[data-test-id="users-page"]').click()

  //     cy.get('[aria-colindex="2"]').click({
  //       force: true,
  //     })

  //     cy.contains('Edit User')

  //     // todo: refactor this, as it is not a good practice
  //     cy.get(
  //       ':nth-child(2) > :nth-child(2) > .Toggle__ToggleUI-sc-1rl240e-1',
  //     ).click()

  //     cy.get(':nth-child(4) > .Toggle__ToggleUI-sc-1rl240e-1').click()
  //     cy.get("[name='givenName']").type('-Admin')
  //     cy.get("[data-test-id='saveUserModal']").click({ force: true })
  //     cy.get('[aria-colindex="2"]').contains('-Admin')

  //     cy.get('[aria-colindex="7"] span')
  //       .invoke('attr', 'title')
  //       .should('contain', 'Disabled')
  //   })
})
