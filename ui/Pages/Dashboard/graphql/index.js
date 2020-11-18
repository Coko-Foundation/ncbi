/* eslint-disable sort-keys */
import { gql } from '@apollo/client'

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
    }
  }
`

const GET_BOOK = gql`
  query($id: ID!) {
    getBook(id: $id) {
      id
      title
      settings {
        group_chapters_in_parts
        add_body_to_parts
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
        settings {
          group_chapters_in_parts
          add_body_to_parts
        }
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
  CREATE_BOOK,
  GET_BOOK,
  GET_BOOKS,
  DELETE_BOOKS,
  CHECKALL_BOOK,
}
