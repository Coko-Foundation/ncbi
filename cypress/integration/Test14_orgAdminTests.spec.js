import {
  admin,
  chapterProcessedBook,
  completeBook,
  editor,
  orgAdmin,
  organisation,
} from '../support/credentials'

describe('ORG ADMIN role tests', () => {
  before(() => {
    cy.exec('node ./scripts/truncateDB.js')
    cy.exec('node ./scripts/seeds/index.js')

    cy.exec(`node ./scripts/seedUser.js create ${orgAdmin.email}`)

    cy.exec(`node ./scripts/seedUser.js create ${editor.email}`)

    cy.exec(
      `node ./scripts/createOrg.js ${organisation.name} ${completeBook.title} xml wholebook`,
    )

    cy.exec(
      `node ./scripts/createOrg.js ${organisation.name} ${chapterProcessedBook.title} xml chapterProcessed`,
    )

    cy.login(admin)
    cy.contains('.Tab__Item-sc-7y90hm-0', 'Organizations').click()
    cy.contains(organisation.name).click()

    cy.url().then(url => {
      const orgId = url.split('/')[4]

      cy.log(
        `node ./scripts/seedUser.js addToTeams ${orgAdmin.username} ${orgId} orgAdmin`,
      )

      cy.exec(
        `node ./scripts/seedUser.js addToTeams ${orgAdmin.username} ${orgId} orgAdmin`,
      )
    })
  })

  beforeEach(() => {
    cy.intercept({ method: 'POST', url: 'http://localhost:3000/graphql' }).as(
      'waitForReq',
    )
  })

  it('Dashboard access and actions', () => {
    cy.login(orgAdmin)
    cy.get('[data-test-id="org-access-btn"]').should('exist')
    cy.contains('.Tab__Item-sc-7y90hm-0', 'Books and collections').click()
    cy.contains('div', completeBook.title)
    cy.contains('div', chapterProcessedBook.title)
    cy.contains('.Tab__Item-sc-7y90hm-0', 'Settings').click()

    cy.get('input[type="text"]').each(inp => {
      cy.get(inp).should('be.disabled')
    })

    cy.get('.Toggle__ToggleUI-sc-1hc4adp-3').each(toggle => {
      cy.get(toggle).should('have.attr', 'disabled')
    })

    cy.contains('.Tab__Item-sc-7y90hm-0', 'Users').click()
    cy.contains(`[title=${orgAdmin.username}]`, orgAdmin.username).click()
    cy.get('[name="givenName"]').should('be.disabled')
    cy.get('[name="surname"]').should('be.disabled')
    cy.get('[name="username"]').should('be.disabled')
    cy.get('[name="email"]').should('be.disabled')
    cy.get('[name="orgAdmin"]').should('not.be.disabled')
    cy.get('[name="editor"]').should('not.be.disabled')
    cy.contains('Organization membership')
    cy.get('[name="enabled"]').should('not.be.disabled')
  })
})
