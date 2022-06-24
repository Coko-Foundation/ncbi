Cypress.on('uncaught:exception', (err, runnable) => {
  // eslint-disable-next-line no-console
  console.log('11111111111111111111111111', err)
  return false
})
