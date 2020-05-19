/* eslint-disable sort-keys */
import gql from 'graphql-tag'

const GET_BOOK = gql`
  query($id: ID!) {
    getBook(id: $id) {
      id
      title
      abstract
      edition
      workflow
      settings {
        chapterIndependently
        completeBook
        eachChapter
        multiplePublishedVersions
        publishPdfDownload
        toc {
          group_chapters_in_parts
          order_parts_by
          order_chapters_by
          display_headings
          author
          date_created
          date_updated
          subtitle
          alt_title
        }
      }
      teams {
        id
        role
        object {
          objectId
        }
        name
      }
      metadata {
        author {
          affiliation
          degrees
          email
          givenName
          role
          suffix
          surname
        }
        bookId
        editor {
          affiliation
          degrees
          email
          givenName
          role
          suffix
          surname
        }
        language
        pub_date
        pub_loc
        pub_name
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
      settings {
        chapterIndependently
        completeBook
        eachChapter
        multiplePublishedVersions
        publishPdfDownload
      }
      metadata {
        author {
          affiliation
          degrees
          email
          givenName
          role
          suffix
          surname
        }
        bookId
        editor {
          affiliation
          degrees
          email
          givenName
          role
          suffix
          surname
        }
        language
        pub_date
        pub_loc
        pub_name
      }
    }
  }
`

const GET_BOOKS = gql`
  query getBooks($input: SearchModelInput) {
    getBooks(input: $input) {
      metadata {
        total
        skip
        take
      }
      results {
        id
        title
        status
        workflow
        updated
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

export default {
  UPDATE_BOOK,
  GET_BOOK,
  GET_BOOKS,
  DELETE_BOOKS,
  CHECKALL_BOOK,
}
