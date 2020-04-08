/* eslint-disable sort-keys */
import gql from 'graphql-tag'

const CREATE_BOOK = gql`
  mutation($input: CreateBookInput!) {
    createBook(input: $input) {
      id
      organisation {
        id
        name
      }
      updated
      title
      workflow
      status
      settings {
        chapterIndependently
        multiplePublishedVersions
        publishPdfDownload
        completeBook
        eachChapter
      }
    }
  }
`

const GET_BOOK = gql`
  query($id: ID!) {
    getBook(id: $id) {
      id
      title
    }
  }
`

const GET_BOOKS = gql`
  query($input: SearchModelInput) {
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

export default {
  CREATE_BOOK,
  GET_BOOK,
  GET_BOOKS,
  DELETE_BOOKS,
}
