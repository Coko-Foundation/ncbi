import { gql } from '@apollo/client'

const GET_BOOK_COMPONENT = gql`
  query getBookComponent($id: ID!) {
    getBookComponent(id: $id) {
      id
    }
  }
`

const GET_BOOK = gql`
  query getBook($id: ID!, $divisionLabel: [String], $skip: Int, $take: Int) {
    getBook(id: $id, divisionLabel: $divisionLabel, skip: $skip, take: $take) {
      metadata {
        total
        skip
        take
      }
      results {
        id
        bookComponents {
          id
        }
      }
    }
  }
`

const GET_FUNDED_COLLECTIONS_OF_OTHER_ORGANIZATIONS = gql`
  query GetFundedCollectionsOfOtherOrganizations($organisationId: ID!) {
    getFundedCollectionsOfOtherOrganisations(organisationId: $organisationId) {
      id
      collectionType
      title
      organisation {
        id
        name
      }
    }
  }
`

// eslint-disable-next-line import/prefer-default-export
export {
  GET_BOOK,
  GET_BOOK_COMPONENT,
  GET_FUNDED_COLLECTIONS_OF_OTHER_ORGANIZATIONS,
}
