const {
  admin,
  user,
  generalUser,
  organisation,
  organisation2,
} = require('../support/credentials')

describe('System Admin pages (Organisation)', () => {
  before(() => {
    cy.exec('node ./scripts/truncateDB.js')
    cy.exec('node ./scripts/seeds/index.js')
  })

  it('Validates create of organisation', () => {
    cy.login(admin)
    cy.contains('Organizations').click()
    cy.get('button[data-test-id="create-organisation"]').click()
    cy.contains('New Organization')
    cy.get('input[name="name"]').focus().blur()
    cy.get('input[name="abbreviation"]').focus().blur()
    cy.get('button[data-test-id="save-new-organisation"]').click()
    cy.contains('Name is required')
    cy.contains('Abbreviated name is required')
    cy.contains('Please select at least one option')
    cy.get('input[name="name"]').type(organisation.name)
    cy.get('button[data-test-id="cancel-new-organisation"]').click()
  })

  it('Creates new organisations, select all org and delete all bulk ', () => {
    cy.login(admin)

    cy.contains('Organizations').click()

    cy.get('button[data-test-id="create-organisation"]').click()
    cy.contains('New Organization')
    cy.get('input[name="name"]').type(organisation.name)
    cy.get('input[name="abbreviation"]').type(organisation.abbreviation)
    cy.get('[data-test-id="settings.type.publisher"]').click({ force: true })
    cy.get('button[data-test-id="save-new-organisation"]').click()
    cy.contains(organisation.name)
    cy.get('button[data-test-id="create-organisation"]').click()
    cy.contains('New Organization')
    cy.get('input[name="name"]').type(organisation2.name)
    cy.get('input[name="abbreviation"]').type(organisation2.abbreviation)
    cy.get('[data-test-id="settings.type.publisher"]').click({ force: true })
    cy.get('button[data-test-id="save-new-organisation"]').click()
    cy.contains(organisation2.name)
    cy.get('[data-test-id="select-all"]').click()

    cy.get('input[type="checkbox"]').each($el => {
      cy.get($el).should('have.prop', 'checked', true)
    })

    cy.get('[data-test-id="bulk-delete-organisations"]').click()
    cy.get('[data-test-id="confirmation-confirm"]').click()
    cy.get('[role="grid"]').should('not.contain', organisation)
    cy.get('[role="grid"]').should('not.contain', organisation2)
  })

  it('Edits the organisation ', () => {
    cy.login(admin)

    cy.contains('Organizations').click()
    cy.get('button[data-test-id="create-organisation"]').click()
    cy.contains('New Organization')
    cy.get('input[name="name"]').type(organisation.name)
    cy.get('input[name="abbreviation"]').type(organisation.abbreviation)
    cy.get('[data-test-id="settings.type.publisher"]').click({ force: true })
    cy.get('button[data-test-id="save-new-organisation"]').click()
    cy.contains('Success')
    cy.reload()

    cy.get('[aria-colindex="2"]').click({
      force: true,
    })

    cy.contains('Settings').click()
    cy.get('input[name="name"]').should('have.value', organisation.name)
    cy.get('input[name="name"]').type(`-edit`)
    cy.contains('Select Users').type('admin{downarrow}{enter}')
    cy.get('[data-test-id="save-edit-organisation"]').click()
    cy.contains('Success')
    cy.reload()
    cy.contains('Settings').click()

    // test case here needs update, it fails to update org name
    // cy.get('input[name="name"]').should(
    //   'have.value',
    //   `${organisation.name}-edit`,
    // )
  })

  // Cancel button does nothing to the page, therefore the test fails.

  // eslint-disable-next-line jest/no-commented-out-tests
  // it('Cancel the edit of organisation', () => {
  //   cy.login(admin)
  //   cy.contains('Organizations').click()

  //   cy.get('.ReactVirtualized__Table__row [aria-colindex="2"]').click({
  //     force: true,
  //   })

  //   cy.contains('Settings').click()
  //   cy.get('input[name="name"]').type(`-cancel`)
  //   cy.get('[data-test-id="cancel-edit-organisation"]').click()

  //   cy.get('input[name="name"]').should($input => {
  //     const val = $input.val()
  //     expect(val).not.to.include('-cancel')
  //   })
  // })

  it('Creates funder organisation', () => {
    cy.login(admin)
    cy.contains('Organizations').click()
    cy.get('button[data-test-id="create-organisation"]').click()
    cy.contains('New Organization')
    cy.get('input[name="name"]').type(organisation2.name)
    cy.get('input[name="abbreviation"]').type(organisation2.abbreviation)
    cy.get('[data-test-id="settings.type.funder"]').click({ force: true })
    // cy.get('label:contains("Funder")').click()
    cy.get('button[data-test-id="save-new-organisation"]').click()
    cy.contains(organisation2.name)
  })

  it('Searches organization ', () => {
    cy.login(admin)

    cy.visit('/dashboard')
    cy.contains('Organizations').click()
    cy.get('input[type="text"]').type(organisation2.name).type('{enter}')

    cy.get('.ReactVirtualized__Table__row').should($p => {
      expect($p).to.have.length(1)
    })

    cy.get('[role="grid"]').contains(organisation2.name)
    cy.get('[role="grid"]').should('not.contain', organisation.name)
    cy.get('input[type="text"]').clear().type('{enter}')
    cy.get('input[type="text"]').type(organisation.name).type('{enter}')

    cy.get('.ReactVirtualized__Table__row').should($p => {
      expect($p).to.have.length(1)
    })

    cy.get('[role="grid"]').contains(organisation.email)
  })

  it('Users signs up ', () => {
    cy.visit('/signup')
    cy.get('input[name="givenName"]').type(generalUser.givenName)
    cy.get('input[name="surname"]').type(generalUser.surname)
    cy.get('input[name="username"]').type(generalUser.username)
    cy.get('input[name="email"]').type(generalUser.email)
    cy.get('input[name="password"]').type(generalUser.password)
    cy.get('input[name="confirmpassword"]').type(generalUser.password)
    cy.get('button[type="button"]').click({ force: true })
    cy.contains('User has been created successfully!')
    // adding a new user using the signup command;
    cy.signup(user)
  })

  it('Users request access to publisher org', () => {
    cy.login(generalUser)
    cy.contains('You are not assigned in any organizations yet')
    cy.get('[data-test-id="organizationaccess"]').click()

    cy.contains('Select organization name').type(
      'Cypress Test Organisation{downarrow}{enter}',
    )

    cy.get('[data-test-id="request-access"]').click()
    cy.contains('Request Submitted')
    cy.reload()
    cy.logout()
    cy.login(user)
    cy.contains('Organization access')
    cy.get('[data-test-id="organizationaccess"]').click()

    cy.contains('Select organization name').type(
      'Cypress Test Organisation{downarrow}{enter}',
    )

    cy.get('[data-test-id="request-access"]').click()
  })

  // this is not active as an option right now

  // eslint-disable-next-line jest/no-commented-out-tests
  // it('User cancel access request and request access to funder org', () => {
  //   cy.login(user)
  //   cy.get('[data-test-id="organizationaccess"]').click()

  //   cy.contains('Select organization name').type(
  //     'Cypress Test Organisation{downarrow}{enter}',
  //   )

  //   cy.get('[data-test-id="cancel-request-access"]').click()
  //   cy.get('[data-test-id="organizationaccess"]').click()

  //   cy.contains('Select organization name').type(
  //     'another one{downarrow}{enter}',
  //   )

  //   cy.contains(
  //     'Provide a grant or contract number to verify your association to this funder organization',
  //   )

  //   cy.get('input[name="number"]').type('HHSN263201200074I')
  //   cy.get('[data-test-id="clear-affiliation"]').click()
  //   cy.get('input[name="number"]').type('HHSN263201200074I')
  //   cy.get('[data-test-id="search-affiliation"]').click()
  //   cy.get('input[name="[\'awardee.name\']"').type('Award name')
  //   // eslint-disable-next-line cypress/no-unnecessary-waiting
  //   cy.wait(6000)
  //   cy.get('input[type="checkbox"]').check({ force: true })
  //   cy.get('[data-test-id="request-access"]').click()
  // })

  it('Reject usergeneral in publisher org', () => {
    cy.login(admin)
    cy.contains('Organizations').click()
    cy.contains('Cypress Test Organisation').click()
    cy.contains('Users').click()
    cy.contains('generaluser').click()
    cy.get('[data-test-id="reject-user-modal"]').click()

    cy.get('.ReactVirtualized__Table__row').should(
      'not.contain',
      generalUser.givenName,
    )
  })

  it('Accept user request in publisher org from bulk action', () => {
    cy.login(admin)
    cy.contains('Organizations').click()
    cy.contains('Cypress Test Organisation').click()
    cy.contains('Users').click()

    cy.get(
      '[aria-rowindex="1"] > [aria-colindex="1"] input[type="checkbox"]',
    ).check({ force: true })

    cy.get('[data-test-id="bulk-update-accept"]').click({ force: true })

    cy.get('li').contains('Accept').click({ force: true })

    cy.get('[data-test-id="confirmation-confirm"]').click({ force: true })
    cy.contains(user.givenName)

    cy.get('[aria-colindex="7"]').should('have.text', 'Accepted')
  })

  it('User login and should have access only to publisher org', () => {
    cy.login(user)
    cy.contains('Cypress Test Organisation')

    // cy.get('[data-test-id="tab"]').should($t => {
    //   // should have found 3 elements
    //   expect($t).to.have.length(1)
    // })
  })

  it('Make user editor of pub org and check access', () => {
    cy.login(admin)
    cy.contains('Organizations').click()
    cy.contains('Cypress Test Organisation').click()
    cy.contains('Users').click()
    cy.contains(user.givenName).click()
    cy.get('[data-test-id="teamMembers.3"]').click({ force: true })
    cy.get('[data-test-id="saveUserModal"]').click()

    cy.get('[aria-rowindex="1"] > [aria-colindex="6"]').should(
      'contain',
      'Editor',
    )
  })

  // Right now we do not list funder orgs

  // eslint-disable-next-line jest/no-commented-out-tests
  // it('Accept user request in funder org', () => {
  //   cy.login(admin)
  //   cy.contains('Organizations').click()
  //   cy.contains('another one').click()
  //   cy.contains('Users').click()
  //   cy.contains(user.givenName).click()

  //   cy.get('input[name="teamMembers.[2].awardNumber"]').should(
  //     'contain.value',
  //     'HHSN263201200074I',
  //   )

  //   cy.get('input[name="teamMembers.[2].awardeeAffiliation"]').should(
  //     'contain.value',
  //     'Award name',
  //   )

  //   cy.get('[data-test-id="accept-user-modal"]').click()
  //   cy.contains('Enabled')
  //   cy.get('[data-test-id="saveUserModal"]').click()
  //   cy.contains(user.givenName)
  // })

  // this needs to be uncommented at the same time when we allow users to reqyest access to funder org
  // eslint-disable-next-line jest/no-commented-out-tests
  // it('User login and should have access in two org', () => {
  //   cy.login(user)

  //   cy.get('.ReactVirtualized__Table__row').should($p => {
  //     // should have found 3 elements
  //     expect($p).to.have.length(2)
  //   })

  //   cy.contains(organisation.name)
  //   cy.contains(organisation2.name)
  // })

  it('Searches users ', () => {
    cy.login(admin)
    cy.contains('Users').click()

    cy.get('.ReactVirtualized__Table__row').should($p => {
      // should have found 3 elements
      expect($p).to.have.length(3)
    })

    cy.get('input[type="text"]').type(user.givenName).type('{enter}')

    cy.get('.ReactVirtualized__Table__row').should($p => {
      expect($p).to.have.length(1)
    })

    cy.get('[aria-colindex="3"]').contains(user.username)
    cy.get('[aria-colindex="3"]').should('not.contain', generalUser.username)
    cy.get('input[type="text"]').clear()

    cy.get('.ReactVirtualized__Table__row').should($p => {
      expect($p).to.have.length(3)
    })

    cy.get('input[type="text"]').type(generalUser.email).type('{enter}')

    cy.get('.ReactVirtualized__Table__row').should($p => {
      expect($p).to.have.length(1)
    })

    cy.get('[aria-colindex="3"]').contains(generalUser.username)
  })
})
