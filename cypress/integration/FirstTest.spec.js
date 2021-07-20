describe('Ncbi First test ', () => {
  it('Visits the Website', () => {
    cy.visit('/')

    cy.task('NCBI_FTP_Up', {
      fileUploadPath: './samples/source/introduction.docx',
      bookId: '2c7987d8-210b-464f-a8c1-48be4e15f272',
    })
  })
})
