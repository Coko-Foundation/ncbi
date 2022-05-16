import { gql } from '@apollo/client'

const GET_BOOK_COMPONENT = gql`
  query getBookComponent($id: ID!) {
    getBookComponent(id: $id) {
      id
    }
  }
`

const GET_BOOK = gql`
  query getBook($id: ID!, $limit: Int, $before: ID) {
    getBook(id: $id, limit: $limit, before: $before) {
      id
      bookComponents {
        id
      }
    }
  }
`

// eslint-disable-next-line import/prefer-default-export
export { GET_BOOK, GET_BOOK_COMPONENT }
