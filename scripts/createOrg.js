/*eslint-disable */

const {
  Organisation,
  Team,
  User,
  Book,
  Collection,
} = require('@pubsweet/models')

/** 
@dev :cmd arguements
      [2] - organisation name [can be existing or new],
      [3] - book name [new book name],
      [4] - workflow [word,pdf,xml],
      [5] - Submission type [wholebook, chapterProcessed]
      [6] - Existing collection id
*/

;(async () => {
  const user = await User.findByField('username', 'admin').then(
    users => users[0],
  )
  const allowedWorkflows = ['word', 'pdf', 'xml']
  const validateWorflow = workflow => {
    let workflowIndex = -1
    workflowIndex = allowedWorkflows.findIndex(
      wf => wf.toLowerCase() === workflow.toLowerCase(),
    )
    return {
      isTrue: workflowIndex >= 0,
      workflowIndex,
    }
  }

  // const orgName = process.argv[2] ? process.argv[2] : 'newTestOrg1326'
  const orgData = {
    name: '',
    abbreviation: '',
    teams: [
      {
        role: 'sysAdmin',
        members: [
          {
            user: { id: user.id },
            status: 'enabled',
          },
        ],
      },
    ],
    settings: {
      collections: { funded: true, bookSeries: false },
      word: true,
      xml: true,
      pdf: true,
      type: { publisher: true, funder: false },
    },
  }

  let bookData = {
    title: 'chapBook1354',
    workflow: 'pdf',
    organisationId: '',
    collectionId: null,
    settings: {
      chapterIndependently: false,
      // publisher: null,
      publisher: '',
    },
  }
  const settingUpdate = {
    toc: {
      allTitle: false,
      subtitle: true,
      tocMaxDepth: '4',
      contributors: true,
      documentHistory: true,
      add_body_to_parts: false,
      order_chapters_by: 'manual',
      group_chapters_in_parts: false,
    },
    UKPMC: false,
    createPdf: true,
    publisher: '',
    citationType: 'numberedParentheses',
    publisherUrl: '',
    indexInPubmed: false,
    bookLevelLinks: false,
    versionLinkUri: '',
    citationSelfUrl: '',
    versionLinkText: '',
    xrefAnchorStyle: 'default',
    footnotesDecimal: false,
    approvalPreviewer: false,
    createVersionLink: false,
    tocExpansionLevel: '4',
    createWholebookPdf: false,
    referenceListStyle: 'decimal',
    questionAnswerStyle: 'normal',
    alternateVersionsPdf: true,
    chapterIndependently: false,
    indexChaptersInPubmed: false,
    approvalOrgAdminEditor: true,
    bookLevelLinksMarkdown: '',
    displayObjectsLocation: 'at-xref',
    specialPublisherLinkUrl: '',
    alternateVersionsPdfBook: false,
    specialPublisherLinkText: '',
    bookLevelAffiliationStyle: 'at-end',
    multiplePublishedVersions: false,
    chapterLevelAffiliationStyle: 'at-end',
  }
  const metadataUpdate = {
    doi: '',
    isbn: '',
    issn: '',
    nlmId: '',
    notes: [],
    author: [],
    editor: [],
    grants: [],
    volume: '',
    pubDate: {
      date: { day: null, year: null, month: null },
      dateType: null,
      dateRange: {
        endYear: null,
        endMonth: null,
        startYear: null,
        startMonth: null,
      },
      publicationFormat: null,
    },
    pub_loc: '',
    language: 'en',
    pub_name: '',
    openAccess: false,
    sourceType: '',
    dateCreated: { day: null, year: null, month: null },
    dateUpdated: { day: null, year: null, month: null },
    licenseType: '',
    copyrightYear: '',
    copyrightHolder: '',
    licenseStatement: '',
    otherLicenseType: '',
    openAccessLicense: false,
    copyrightStatement: '',
    collaborativeAuthors: [],
  }

  const createOrg = async orgName => {
    try {
      if (!orgName) orgName = 'newTestOrg1113'
      let org

      org = await Organisation.query().findOne({ name: orgName })
      if (!org) {
        org = await Organisation.create({
          ...orgData,
          name: orgName,
          abbreviation: orgName,
          publisherId: null,
        })
      }

      if (orgData.teams && org) {
        await Promise.all(
          orgData.teams.map(async team => {
            const foundTeam = await Team.query().findOne({
              objectId: org.id,
              objectType: 'Organisation',
              role: team.role,
            })
            await Team.query()
              .upsertGraphAndFetch(
                {
                  id: foundTeam.id,
                  ...team,
                },
                { eager: 'members.user.teams', relate: true, unrelate: false },
              )
              .eager('members.user.teams')
          }),
        )
      }
      return org
    } catch (err) {
      console.log(err)
    }
  }

  const createBook = async (orgId, bookName, isWholeBook) => {
    try {
      if (!bookName) bookName = 'newBook11112'
      bookData['settings']['publisher'] = orgId
      bookData['title'] = bookName
      bookData['organisationId'] = orgId
      const book = await Book.create({
        ...bookData,
        status: 'new-book',
        ownerId: user.id,
        // transaction: this.transaction,
      })
      const updateBook = await Book.query().patchAndFetchById(book.id, {
        ...bookData,
        settings: {
          ...settingUpdate,
          publisher: orgId,
          chapterIndependently: isWholeBook,
        },
        metadata: metadataUpdate,
      })
      return updateBook
    } catch (err) {
      console.log(err)
    }
  }

  const updateCollection = async (collectionId, bookId) => {
    try {
      const collection = await Collection.query().findOne({ id: collectionId })
      if (collection) {
        const { components } = collection
        if (components) {
          components.push(bookId)
          const updateCollection = await Collection.query().patchAndFetchById(
            collectionId,
            collection,
          )
          return updateCollection
        }
      }
    } catch (err) {
      console.log(err)
    }
  }
  updateCollection(process.argv[6], 'c5f466cc-6636-4375-997d-8ae8bff4774f')

  if (process.argv[2] && process.argv[3]) {
    const org = await createOrg(process.argv[2])
    console.log(`organisation ${org.name} created`)
    const { isTrue: isWorkflowTrue, workflowIndex } = validateWorflow(
      process.argv[4],
    )
    const selectedWorkflow = isWorkflowTrue
      ? allowedWorkflows[workflowIndex]
      : allowedWorkflows[1]
    const submissionType = process.argv[5] || 'chapterProcessed'
    const collectionId = process.argv[6] || null
    const isWholeBook = submissionType !== 'wholebook'
    bookData = { ...bookData, workflow: selectedWorkflow, collectionId }
    const book = await createBook(org.id, process.argv[3], isWholeBook)
    if (book) {
      console.log(` book ${book.title} created successfully`)
    }
    if (collectionId) {
      const updatedCollection = await updateCollection(collectionId, book.id)
      if (updatedCollection)
        console.log(
          `${book.title} added to ${updateCollection.name} successfully`,
        )
    }
  } else {
    const org = await createOrg(process.argv[2])
    console.log(`organisation ${org.name} created`)
  }
})()
