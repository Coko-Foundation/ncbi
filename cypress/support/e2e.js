Cypress.on('uncaught:exception', (err, runnable) => {
  // eslint-disable-next-line no-console
  console.log(err)
  return false
})
