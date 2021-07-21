describe('Ncbi First test ', () => {
  it('Visits the Website', () => {
    cy.visit('/')

    cy.task('NCBI_Kafka_Mock_Convert_Word_Book_Chapter', {
      convertedFiles: './introduction.output.zip',
      jobId: '1e5e76',
    })

    cy.task('NCBI_Kafka_Mock_Ingest_Book_Chapter', {
      url:
        'https://preview.ncbi.nlm.nih.gov/bookshelf/coko/br.fcgi?accid=NBK122635.1',
      packageId: 'a3a234',
    })
  })
})
