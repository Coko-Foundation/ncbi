import { gql } from '@apollo/client'

const editorAuthor = `
  affiliation
  degrees
  email
  givenName
  role
  suffix
  surname
`

const publishedVersions = `
  id
  bookId
  bookComponentVersionId
  metadata {
    filename
  }
  convertedFile {
    id
    status
    id
    created
    updated
    versionName
  }
  publishedDate
  status
  versionName
`

const bookComponentFile = `
  id
  created
  updated
  name
  source
  mimeType
  versionName
  status
  bcfId
  parentId
  copied
  tag
  owner {
    id
    username
    givenName
    surname
  }  
`

// eslint-disable-next-line no-unused-vars
const bookComponentVersion = `
  id
  bookId
  bookComponentId
  title
  updated
  created
  publishedDate
  abstract
  versionName
  status
  sourceFile {
    ${bookComponentFile}
  }
  convertedFile {
    ${bookComponentFile}
  }
  metadata {
    author {
      ${editorAuthor}
    }
    book_component_id
    language
    alt_title
    sub_title
    date_created
    date_updated
    section_titles
    url
  }

`

const bookComponent = `
  id
  bookId
  bookComponentVersionId
  componentType
  title
  updated
  created
  publishedDate
  abstract
  divisionId
  versionName
  alias
  status
  teams {
    id
    role
    members {
      id
      user {
        username
        givenName
        surname
        id
        status
      }
      status
    }
    object {
      objectId
      objectType
    }
    name
  }
  metadata {
    author {
      ${editorAuthor}
    }
    book_component_id
    language
    alt_title
    sub_title
    date_created
    date_updated
    section_titles
    filename
    url
  }
  channels {
    id
    topic
  }
  reviewsFiles {
    id
    name
    created
    owner {
      id
      username
      givenName
      surname
    }
  }
  reviewsResponse {
    id
    messageId
    bookComponentVersionId
    userId
    decision
  }
  owner {
    id
    username
    givenName
    surname
  }
  errors {
      id
      noticeTypeName
      severity
      assignee
      message
      bookComponentId
  }
`

const GET_BOOK_USERS = gql`
  query getBook($id: ID!, $limit: Int, $before: ID) {
    getBook(id: $id, limit: $limit, before: $before) {
      id
      title
      abstract
      abstractTitle
      subTitle
      altTitle
      edition
      workflow
      domain
      alias
      status
      bookSubmitId
      publishedDate
      collection {
        id
      }
      fileCover {
        id
        name
      }
      fileAbstract {
        id
        name
      }
      organisation {
        id
        users {
          results {
            id
            username
          }
        }
        publisherOptions {
          id
          name
        }
        collections {
          id
          title
        }
        teams {
          id
          role
          members {
            id
            user {
              username
              givenName
              surname
              id
              status
            }
          status
          }
          object {
            objectId
            objectType
          }
          name
        }
      }
      bookComponents {
        id
        bookId
        bookComponents
        bookComponentVersionId
        title
        componentType
        updated
        created
        publishedDate
        abstract
        divisionId
        versionName
        status
        errors {
          id
          noticeTypeName
          severity
          assignee
          message
          bookComponentId
        }
        sourceFiles {
          id
          status
          id
          created
          updated
        }
        convertedFile {
          id
          status
          id
          created
          updated
        }
         teams {
          id
          role
          members {
            id
            user {
              username
              givenName
              surname
              id
              status
            }
          status
          }
          object {
            objectId
            objectType
          }
          name
        }
      
       
        reviewsResponse {
          id
          messageId
          bookComponentVersionId
          userId
          decision
        }
        publishedVersions {
          ${publishedVersions}
        }
        metadata {
          author {
            ${editorAuthor}
          }
          chapter_number
          book_component_id
          language
          alt_title
          sub_title
          date_created
          date_updated
          section_titles
          filename
          url
        }
        owner{
          id
          username
        }      
      }
      parts {
        id
        bookId
        bookComponents
        bookComponentVersionId
         title
        updated
        created
        publishedDate
        abstract
        divisionId
      }
      divisions {
        id
        bookComponents
        label
      }
      settings {
        alternateVersionsPdf
        alternateVersionsPdfBook
        approvalOrgAdminEditor
        approvalPreviewer
        bookLevelAffiliationStyle
        bookLevelLinks
        bookLevelLinksMarkdown
        chapterIndependently
        chapterLevelAffiliationStyle
        citationSelfUrl
        citationType
        createPdf
        createVersionLink
        createWholebookPdf 
        displayObjectsLocation
        footnotesDecimal
        formatChapterDate
        formatPublicationDate 
        indexChaptersInPubmed
        indexInPubmed
        multiplePublishedVersions
        publisher {
          id
          name
        }
        publisherUrl
        questionAnswerStyle
        referenceListStyle
        specialPublisherLinkText
        specialPublisherLinkUrl
        toc {
          add_body_to_parts
          allTitle
          contributors
          documentHistory
          group_chapters_in_parts
          order_chapters_by
          subtitle
          tocMaxDepth
        }
        tocExpansionLevel
        UKPMC
        versionLinkText
        versionLinkUri
        xrefAnchorStyle

        # publisher
        # qaStatus
        # releaseStatus
        # supportMultiplePublishedVersions
      }
      teams {
        id
        role
        members {
          id
          user {
            username
            givenName
            surname
            id
            status
          }
        status
        }
        object {
          objectId
          objectType
        }
        name
      }
      metadata {
        author {
          ${editorAuthor}
        }
        editor {
          ${editorAuthor}
        }
        catalogId
        language
        pubDate {
          dateType
          publicationFormat
          date {
            day
            month
            year
          }
          dateRange {
            startYear
            endYear
          }
        }  
        pub_loc
        pub_name
        copyrightStatement
        copyrightYear
        copyrightHolder
        openAccess 
        licenceType
        otherLicenceType
        licenceStatement
        nlmId
        ccLicenseType
        otherLicenseType
        licenseStatement
        custom {
                type
                value
              }
      }
    }
  }
`

const UPDATE_BOOK = gql`
  mutation($id: ID!, $input: UpdateInput) {
    updateBook(id: $id, input: $input) {
      id
      title
      abstract
      edition
      alias
      bookSubmitId
      fileCover {
        id
        name
      }
      publishedDate
      fileAbstract {
        id
        name
      }
      domain
    
      metadata {
        author {
          ${editorAuthor}
        }
        editor {
          ${editorAuthor}
        }
        catalogId
        language
        pubDate {
          dateType
          publicationFormat
          date {
            day
            month
            year
          }
          dateRange {
            startYear
            endYear
          }
        }  
        pub_loc
        pub_name
        copyrightStatement
        copyrightYear
        copyrightHolder
        openAccess 
        licenceType
        otherLicenceType
        licenceStatement
        nlmId
        ccLicenseType
        otherLicenseType
        licenseStatement
        custom {
          type
          value
        }
      }
    }
  }
`

const UPDATE_COLLECTION = gql`
  mutation($id: ID!, $input: UpdateCollectionInput) {
    updateCollection(id: $id, input: $input) {
      id
      title
      abstract
      abstractTitle
      domain
      settings {
        group_books_by
        order_books_by
        author_manuscript
        published_pdf
        prepublication_draft
        collectionType

        approvalOrgAdminEditor
        approvalPreviewer
        toc {
          contributors
          publisher
        }
      }

      metadata {
        pub_date
        pub_loc
        pub_name
      }
    }
  }
`

const DELETE_BOOKS = gql`
  mutation($id: [ID]) {
    deleteBook(id: $id)
  }
`

const CHECKALL_BOOK = gql`
  mutation($action: Actions!) {
    checkAllBook(action: $action)
  }
`

const UPDATE_BOOK_TEAM = gql`
  mutation updateBookTeamMembers($input: [BookTeamMemberInput]) {
    updateBookTeamMembers(input: $input) {
      id
      members {
        id
        user {
          id
        }
      }
      role
    }
  }
`

const SUBMIT_BOOK_COMPONENTS = gql`
  mutation submitBookComponents($bookComponents: [ID]) {
    submitBookComponents(bookComponents: $bookComponents) {
      id
      title
      bookComponents {
          id
          bookId
          bookComponents
          bookComponentVersionId
          title
          componentType
          updated
          created
          publishedDate
          abstract
          divisionId
          versionName
          status
          
          publishedVersions {
            ${publishedVersions}
          }
          teams {
            id
            role
            members {
              id
              user {
                username
                givenName
                surname
                id
                status
              }
              status
            }
            object {
              objectId
              objectType
            }
            name
          }
          reviewsResponse {
            id
            messageId
            bookComponentVersionId
            userId
            decision
          }
          publishedVersions {
            ${publishedVersions}
          }
          metadata {
            author {
              ${editorAuthor}
            }
            book_component_id
            language
            alt_title
            sub_title
            date_created
            date_updated
            section_titles
            filename 
          }
          owner {
            id
            username
            givenName
            surname
          }
        }
      divisions {
        id
        label
        bookComponents
      }
    }
  }
`

const UPLOAD_CONVERT_FILE = gql`
  mutation uploadConvertFiles($files: [FileUploadInput!], $id: ID! $versionName: Int, $category: String!) {
    uploadConvertFiles(files: $files, id: $id, versionName: $versionName, category: $category) {
      id
      title
      bookComponents {
          id
          bookId
          bookComponents
          bookComponentVersionId
          title
          componentType
          updated
          created
          publishedDate
          abstract
          divisionId
          versionName
          status
          
          publishedVersions {
            ${publishedVersions}
          }
          teams {
            id
            role
            members {
              id
              user {
                username
                givenName
                surname
                id
                status
              }
              status
            }
            object {
              objectId
              objectType
            }
            name
          }
          reviewsResponse {
            id
            messageId
            bookComponentVersionId
            userId
            decision
          }
          publishedVersions {
            ${publishedVersions}
          }
          metadata {
            author {
              ${editorAuthor}
            }
            book_component_id
            language
            alt_title
            sub_title
            date_created
            date_updated
            section_titles
            filename 
          }
          owner {
            id
            username
            givenName
            surname
          }
        }
      divisions {
        id
        label
        bookComponents
      }
    }
  }
`

const GET_BOOK_DIVISIONS = gql`
  query getBookDivisions($bookId: ID!) {
    getBookDivisions(bookId: $bookId) {
      id
    }
  }
`

const GET_BOOK_COMPONENTS = gql`
  query getBookComponents($bookId: ID!) {
    getBookComponents(bookId: $bookId) {
      ${bookComponent}
    }
  }
`

const GET_BOOK_COMPONENT = gql`
  query getBookComponent($id: ID!) {
    getBookComponent(id: $id) {
      ${bookComponent}
      publishedVersions {
        ${publishedVersions}
      }
      supplementaryFiles {
        ${bookComponentFile}
      }
      convertedFile {
        ${bookComponentFile}
      }
      supportFiles {
        ${bookComponentFile}
      }
      images {
        ${bookComponentFile}
      }
      pdf {
        ${bookComponentFile}
      }
      sourceFiles {
        ${bookComponentFile}
        relatedBookComponentFile
      }
    }
  }
`

const UPLOAD_PROGRESS = gql`
  subscription uploadConvertFileProgress {
    uploadConvertFileProgress {
      file
      percentage
      total
      status
    }
  }
`

const UPDATE_BOOK_COMPONENT = gql`
  mutation updateBookComponent($id: ID!, $input: UpdateBookComponentInput) {
    updateBookComponent(id: $id, input: $input) {
      ${bookComponent}
    }
  }
`

const UPDATE_BOOK_COMPONENTS = gql`
  mutation updateBookComponents($bookComponents: [UpdateBookComponentInput]) {
    updateBookComponents(bookComponents: $bookComponents) {
      ${bookComponent}
    }
  }
`

const UPDATE_BOOK_COMPONENT_ORDER = gql`
  mutation updateBookComponentOrder(
    $divisionId: ID
    $index: Int
    $ids: [ID]
    $partId: ID
    $bookId: ID
  ) {
    updateBookComponentOrder(
      divisionId: $divisionId
      index: $index
      ids: $ids
      partId: $partId
      bookId: $bookId
    ) {
      id
    }
  }
`

const UPLOAD_FILE = gql`
  mutation($files: [FileUploadInput], $id: ID!, $category: String) {
    uploadFile(files: $files, id: $id, category: $category) {
      ${bookComponentFile}
    }
  }
`

const DELETE_FILE = gql`
  mutation deleteFile($versionName: String, $parentId: ID!) {
    deleteFile(versionName: $versionName, parentId: $parentId)
  }
`

const BOOK_COMPONENT_PUBLISH = gql`
mutation publishBookComponents(
    $bookComponent: [ID!]
  ) {
    publishBookComponents(bookComponent: $bookComponent) {
      ${bookComponent}
    }
  }
`

const NEW_BOOK_COMPONENT_VERSION = gql`
mutation createNewPublishedVersion($id: ID!) {
  createNewPublishedVersion(id:$id){
    ${bookComponent}
  }
}
`

const NEW_PART = gql`
  mutation addBookComponent($id: ID!, $input: BookPart) {
    addBookComponent(id: $id, input: $input) {
      id
      bookId
      bookComponentVersionId
      componentType
      title
      updated
      created
      publishedDate
      abstract
      divisionId
      versionName
      status
      teams {
        id
        role
        members {
          id
          user {
            username
            givenName
            surname
            id
            status
          }
          status
        }
        object {
          objectId
          objectType
        }
        name
      }
      metadata {
        author {
          ${editorAuthor}
        }
        book_component_id
        language
        alt_title
        sub_title
        date_created
        date_updated
        section_titles
        filename
      }
      channels {
        id
        topic
      }
      reviewsResponse {
        id
        messageId
        bookComponentVersionId
        userId
        decision
      }
      publishedVersions {
        ${publishedVersions}
      }
    }
  }
`

const NEW_MESSAGE = gql`
  mutation(
    $content: String
    $type: String
    $channelId: String
    $files: [FileUploadInput]
  ) {
    createMessage(
      content: $content
      type: $type
      channelId: $channelId
      files: $files
    ) {
      content
      user {
        id
      }
      id
      created
      updated
      files {
        id
        name
      }
      type
    }
  }
`

const FEEDBACK_PANEL_MESSAGES = gql`
  query messages($channelId: ID, $first: Int, $after: String, $before: String) {
    messages(
      channelId: $channelId
      first: $first
      after: $after
      before: $before
    ) {
      edges {
        content
        user {
          id
          username
        }
        id
        created
        updated
        files {
          id
          name
        }
        type
      }
      pageInfo {
        startCursor
        hasPreviousPage
        hasNextPage
      }
    }
  }
`

const MESSAGES_SUBSCRIPTION = gql`
  subscription messageCreated($channelId: ID) {
    messageCreated(channelId: $channelId) {
      id
      created
      updated
      content
      type
      files {
        id
        name
      }
      user {
        id
        username
      }
    }
  }
`

const GET_BOOK_COMPONENT_ERRORS = gql`
  query getErrors($bookComponentId: ID, $showHistory: Boolean) {
    getErrors(bookComponentId: $bookComponentId, showHistory: $showHistory) {
      id
      jobId
      sessionId
      url
      status
      updated
      errors {
        id
        noticeTypeName
        severity
        assignee
        message
        bookComponentId
      }
    }
  }
`

const CONVERT_SUBSCRIPTION = gql`
  subscription conversionCompleted($bookId: ID) {
    conversionCompleted(bookId: $bookId) {
      id
      title
      updated
      status
      bookId
      divisionId
      bookComponentVersionId
      componentType
      metadata {
        chapter_number
        filename
      }
    }
  }
`

const RECONVERT_FILE = gql`
  mutation reconvertBookComponent($id: ID!) {
    reconvertBookComponent(id: $id) {
      ${bookComponent}
    }
  }
`

const GET_ORGANISATION_USERS = gql`
  query getOrganisation($input: SearchModelInput, $id: ID!) {
    getOrganisation(input: $input, id: $id) {
      id
      name
      settings {
        type {
          publisher
          funder
        }
        collections {
          funded
          bookSeries
        }
      }
      teams {
        id
        role
        name
        members {
          id
          user {
            id
            username
            givenName
            surname
          }
          status
          awardeeAffiliation
          awardNumber
        }
      }
      users {
        metadata {
          total
          skip
          take
        }
        results {
          id
          username
          email
          givenName
          surname
          status
          awardeeAffiliation
          awardNumber
          teams {
            id
            role
            name
            members {
              id
              user {
                id
              }
              status
              awardeeAffiliation
              awardNumber
            }
          }
        }
      }
    }
  }
`

const GET_VENDOR_ISSUESDT = gql`
  query getIssuesDatatable($input: SearchModelInput) {
    getIssuesDatatable(input: $input) {
      metadata {
        total
        skip
        take
      }
      results {
        id
        title
        content
        bookComponentId
        user {
          username
          givenName
          surname
          id
          status
        }
        status
        created
        updated
        files {
          id
          name
        }
      }
    }
  }
`

const NEW_ISSUE = gql`
  mutation createIssue(
    $title: String
    $content: String
    $bookComponentId: String
    $files: [FileUploadInput]
  ) {
    createIssue(
      content: $content
      title: $title
      bookComponentId: $bookComponentId
      files: $files
    ) {
      id
      title
      content
      user {
        username
        givenName
        surname
        id
        status
      }
      created
      updated
      files {
        id
        name
      }
    }
  }
`

const NEW_COMMENT = gql`
  mutation(
    $type: String
    $content: String
    $issueId: String
    $files: [FileUploadInput]
  ) {
    createComment(
      content: $content
      type: $type
      issueId: $issueId
      files: $files
    ) {
      id
      content
      user {
        username
        givenName
        surname
        id
        status
      }
      type
      created
      updated
      files {
        id
        name
      }
    }
  }
`

const GET_COMMENTS = gql`
  query getComments($issueId: ID!) {
    getComments(issueId: $issueId) {
      id
      content
      issueId
      user {
        username
        givenName
        surname
        id
        status
      }
      created
      updated
      files {
        id
        name
      }
      type
    }
  }
`

const UPDATE_ISSUE = gql`
  mutation updateIssue($id: [ID], $status: String) {
    updateIssue(id: $id, status: $status) {
      id
      status
    }
  }
`

const UPDATETAGFILE = gql`
  mutation updateTagFile($id: ID!, $tag: String!) {
    updateTagFile(id: $id, tag: $tag) {
      id
    }
  }
`

const COMMENTS_SUBSCRIPTION = gql`
  subscription commentCreated($issueId: ID) {
    commentCreated(issueId: $issueId) {
      id
      created
      updated
      content
      type
      files {
        id
        name
      }
      user {
        username
        givenName
        surname
        id
        status
      }
    }
  }
`

const GET_ORGANIZATION = gql`
  query GetOrganisation($id: ID!) {
    getOrganisation(id: $id) {
      id
      name
    }
  }
`

export default {
  UPDATE_BOOK,
  UPDATE_BOOK_COMPONENT,
  UPDATE_BOOK_COMPONENTS,
  UPDATE_BOOK_COMPONENT_ORDER,
  UPDATETAGFILE,
  UPDATE_COLLECTION,
  GET_BOOK_COMPONENT_ERRORS,
  GET_BOOK_USERS,
  GET_BOOK_DIVISIONS,
  GET_ORGANISATION_USERS,
  DELETE_BOOKS,
  CHECKALL_BOOK,
  GET_BOOK_COMPONENTS,
  GET_BOOK_COMPONENT,
  UPDATE_BOOK_TEAM,
  UPLOAD_CONVERT_FILE,
  SUBMIT_BOOK_COMPONENTS,
  UPLOAD_PROGRESS,
  UPLOAD_FILE,
  DELETE_FILE,
  BOOK_COMPONENT_PUBLISH,
  RECONVERT_FILE,
  NEW_BOOK_COMPONENT_VERSION,
  NEW_MESSAGE,
  FEEDBACK_PANEL_MESSAGES,
  MESSAGES_SUBSCRIPTION,
  CONVERT_SUBSCRIPTION,
  NEW_PART,
  NEW_ISSUE,
  NEW_COMMENT,
  GET_VENDOR_ISSUESDT,
  GET_COMMENTS,
  UPDATE_ISSUE,
  COMMENTS_SUBSCRIPTION,
  GET_ORGANIZATION,
}
