describe('Ncbi First test ', () => {
  it('Visits the Website', () => {
    cy.visit('/')

    cy.task('NCBI_Kafka_Mock', {
      convertedFiles: './introduction.output.zip',
      jobId: '4fd2b5',
    })
  })
})
