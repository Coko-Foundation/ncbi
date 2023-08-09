describe('Ncbi First test ', () => {
  it('Visits the Website', () => {
    cy.exec('node ./scripts/truncateDB.js')
    cy.exec('node ./scripts/seeds/index.js')

    cy.visit('/')
    cy.task('seed', 'dumpx')
    cy.contains('Username')

    // const convertedFiles = './introduction.output.zip'
    // const jobId = '1e5e76'
    // const msg = `{"job_id": "${jobId}", "status": 0, "timestamp": "3021-07-14 21:33:47", "converted_files": "${convertedFiles}", "notices": []} `

    // cy.task('NCBI_Kafka_Mock', {
    //   topic: 'convert_word_book_chapter_receipt',
    //   message: msg,
    // })

    // // eslint-disable-next-line cypress/no-unnecessary-waiting
    // cy.wait(5000)

    // const url =
    //   'https://preview.ncbi.nlm.nih.gov/bookshelf/coko/br.fcgi?accid=NBK122635.1'

    // const packageId = 'a3a234'

    // const msg2 = `{"package_id": "${packageId}", "status": 0, "timestamp": "3021-07-14 23:27:23", "url": "${url}", "notices": [{"id": 2952249, "assignee": "PMC", "error_type": "PDF link", "notice_type_name": "pdflink WARN_IO_ERROR", "message": "skipping processing ... &#39;merge/final/pdf&#39; is not available.<br>", "is_cleared": false, "sd_reason": null, "severity": "warning"}]}`

    // cy.task('NCBI_Kafka_Mock', {
    //   topic: 'ingest_book_chapter_receipt',
    //   message: msg2,
    // })
  })
})
