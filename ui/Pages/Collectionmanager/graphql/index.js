/* eslint-disable sort-keys */
import { gql } from '@apollo/client'

const GET_COLLECTION = gql`
  query getCollection($id: ID!) {
    getCollection(id: $id) {
      id
      title
      workflow
      updated
      organisation {
        name
        id
      }
      settings {
        group_books
        group_books_by
        order_books_by
        toc {
          contributors
          publisher
          publication_date
        }
        author_manuscript
        published_pdf
        prepublication_draft
      }
      metadata {
        pub_date
        pub_loc
        pub_name
      }
      books {
        id
        title
        workflow
        organisation {
          id
        }
      }
    }
  }
`

export default {
  GET_COLLECTION,
}
