import { gql } from '@apollo/client'

const tocBookComponent = `
id
bookId
componentType
title
updated
created
publishedDate
status
metadata {
  url
}
publishedVersions {
  id
  publishedDate
  status
  versionName
}
errors {
  id
  noticeTypeName
  severity
  assignee
  message
  bookComponentId
}
convertedFile {
  id
  status
  id
  created
  updated
  name
}
`

const GET_TOC_BOOK_COMPONENT = gql`
  query getBookComponent($id: ID!) {
    getBookComponent(id: $id) {
   ${tocBookComponent} 
    }
  }
`

const BOOK_COMPONENT_PUBLISH = gql`
mutation publishBookComponents(
    $bookComponent: [ID!]
  ) {
    publishBookComponents(bookComponent: $bookComponent) {
      ${tocBookComponent} 
    }
  }
`

const GET_BOOK = gql`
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
      organisation {
        id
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

        metadata {
          url
        }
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
      isCurrent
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

export {
  GET_TOC_BOOK_COMPONENT,
  GET_BOOK,
  BOOK_COMPONENT_PUBLISH,
  GET_BOOK_COMPONENT_ERRORS,
  CONVERT_SUBSCRIPTION,
}
