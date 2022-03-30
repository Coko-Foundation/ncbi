/* eslint-disable cypress/no-unnecessary-waiting */
/* eslint-disable no-console */
describe('Ncbi Mock Kafka Tests ', () => {
  it('From a submitted test book, mock notifications til Published', () => {
    // Assumptions
    // 0. Create a new book, do a new upload of docx book component, submit the book component, and it starts in 'Converting' state  [ Manual Step ]
    //  Setup book with all correct settings that you need.

    // Title of the Book itself
    const bookTitle = 'book 14'

    // 1. Book Component starts in 'Converting' state, with 'Untitled' as the name
    const title = 'Untitled'
    // The title the book component will take on after a conversion
    const title2 = 'Biotin-Thiamine-Responsive Basal Ganglia Disease'

    // 2. From 'Converting' to 'Loading Preview'

    // The uploaded file in ftp-setup/data/convert/word/in/ bcms[*].[*].docx.JOBID.[date].zip
    // The converted file in ftp-setup/data/convert/word/out

    const convertedFiles =
      'bcms3456795.bgd-biotin.docx.3cf25c.2022_03_28-11_03_29.output.zip'

    // eslint-disable-next-line jest/valid-expect-in-promise
    cy.task('NCBI_Kafka_JobId', {
      bookTitle,
      title,
      status: 'converting',
      packageType: 'wordConversion',
    }).then(x => {
      console.log(`Back from Step 2 : ${x}`)

      const jobId = x

      const msg = `{"job_id": "${jobId}", "status": 0, "timestamp": "3021-07-14 21:33:47", "converted_files": "${convertedFiles}", "notices": []} `

      cy.task('NCBI_Kafka_Mock', {
        topic: 'convert_word_book_chapter_receipt',
        message: msg,
      })

      // 3. From 'Loading Preview' to 'Previewing'
      // The title wll changed to the title in the converted XML.
      cy.wait(20000)

      // eslint-disable-next-line jest/valid-expect-in-promise
      cy.task('NCBI_Kafka_JobId', {
        bookTitle,
        title: title2,
        status: 'loading-preview',
        packageType: 'preview',
      }).then(y => {
        console.log(`Back from Step 3 : ${y}`)
        const packageId = y

        const url =
          'https://preview.ncbi.nlm.nih.gov/bookshelf/coko/br.fcgi?accid=NBK130651.1'

        const msg2 = `{"package_id": "${packageId}", "status": 0, "timestamp": "3021-07-14 23:27:23", "url": "${url}", "notices": [{"id": 2952249, "assignee": "PMC", "error_type": "PDF link", "notice_type_name": "pdflink WARN_IO_ERROR", "message": "skipping processing ... &#39;merge/final/pdf&#39; is not available.<br>", "is_cleared": false, "sd_reason": null, "severity": "warning"}]}`

        cy.task('NCBI_Kafka_Mock', {
          topic: 'ingest_book_chapter_receipt',
          message: msg2,
        })

        // 4. From 'Previewing' to 'Publishing'
        cy.wait(20000)

        cy.task('NCBI_Mock_PublishComponent', {
          bookTitle,
          title: title2,
        })

        // 5. From Publishing to Published
        cy.wait(20000)

        // ingest_book_chapter_receipt data: {"package_id": "569520", "status": 0, "timestamp": "2022-03-28 20:46:36",
        // "url": "https://preview.ncbi.nlm.nih.gov/bookshelf/coko/br.fcgi?accid=NBK130651.1", "notices": [{"id": 3789384, "assignee": "PMC", "error_type": "PDF link", "notice_type_name": "pdflink WARN_IO_ERROR", "message": "skipping processing ... &#x27;merge/final/pdf&#x27; is not available.<br>", "is_cleared": false, "sd_reason": null, "severity": "warning"}]}

        // eslint-disable-next-line jest/valid-expect-in-promise
        cy.task('NCBI_Kafka_JobId', {
          bookTitle,
          title: title2,
          status: 'publishing',
          packageType: 'preview',
        }).then(z => {
          console.log(`Back from Step 5 : ${z}`)
          const packageId2 = z

          const url2 =
            'https://preview.ncbi.nlm.nih.gov/bookshelf/coko/br.fcgi?accid=NBK130651.1'

          const msg3 = `{"package_id": "${packageId2}", "status": 0, "timestamp": "3021-07-14 23:27:23", "url": "${url2}", "notices": [{"id": 2952249, "assignee": "PMC", "error_type": "PDF link", "notice_type_name": "pdflink WARN_IO_ERROR", "message": "skipping processing ... &#39;merge/final/pdf&#39; is not available.<br>", "is_cleared": false, "sd_reason": null, "severity": "warning"}]}`

          cy.task('NCBI_Kafka_Mock', {
            topic: 'ingest_book_chapter_receipt',
            message: msg3,
          })
        })
      })

      //  Example with ERRORS - ie status != 0
      //  ingest_book_chapter_receipt data: {"package_id": "a70799", "url": "http://ipmc-prod.be-md.ncbi.nlm.nih.gov:5701/internal/utils/tm/index.fcgi?sessid=12083702", "status": 3, "timestamp": "2022-03-28 19:49:10", "notices": [{"id": 3789332, "assignee": "Publisher", "error_type": "Stylecheck", "notice_type_name": "Required child stylecheck", "message": "bgd-biotin.xml: STYLE ERROR.<br>&lt;book-meta&gt; must have a child &lt;publisher&gt;.<br>", "is_cleared": false, "sd_reason": null, "severity": "error"}]}
      //
    })
  })
})
