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
      settings {
        chapterIndependently
      }
    }
  }
`

const GET_BOOK = gql`
  query($id: ID!) {
    getBook(id: $id) {
      id
      title
      bookComponents {
        id
      }
      publishedDate
      settings {
        toc {
          add_body_to_parts
          group_chapters_in_parts
        }
      }
    }
  }
`

const GET_DASHBOARD = gql`
  query getDashboard($input: SearchModelInput) {
    getDashboard(input: $input) {
      metadata {
        total
        skip
        take
      }
      results {
        ... on Book {
          id
          title
          status
          workflow
          updated
          errors {
            id
            severity
            assignee
          }
          publishedDate
          bookComponents {
            id
            bookComponentVersionId
          }
          settings {
            toc {
              group_chapters_in_parts
              add_body_to_parts
            }
            chapterIndependently
          }
          organisation {
            name
            id
          }
        }
        ... on Collection {
          id
          title
          workflow
          updated
          status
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
            }
            author_manuscript
            published_pdf
            prepublication_draft
          }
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

const CREATE_ORGANISATION = gql`
  mutation($input: CreateOrganisationInput!) {
    createOrganisation(input: $input) {
      id
      name
      agreement
    }
  }
`

const UPDATE_ORGANISATION = gql`
  mutation($input: [UpdateOrganisationInput]!) {
    updateOrganisation(input: $input) {
      id
      name
      agreement
      abbreviation
      publisherId
      settings {
        type {
          publisher
          funder
        }
        collections {
          funded
          bookSeries
        }
        xml
        pdf
        word
      }
      teams {
        id
        role
        name
        members {
          status
          user {
            id
            username
          }
        }
      }
    }
  }
`

const GET_ORGANISATION = gql`
  query($id: ID!) {
    getOrganisation(id: $id) {
      id
      name
      agreement
      abbreviation
      publisherId
      collections {
        id
        title
      }
      settings {
        type {
          publisher
          funder
        }
        collections {
          funded
          bookSeries
        }
        xml
        pdf
        word
      }
      teams {
        id
        role
        name
        members {
          status
          user {
            id
            username
          }
        }
      }
    }
  }
`

const CHECKALL_ORGANISATION = gql`
  mutation($input: CheckAllOrganisationInput, $action: Actions!) {
    checkAll(input: $input, action: $action)
  }
`

const UPDATE_MEMBER_TEAMS = gql`
  mutation($id: ID!, $members: [TeamMemberInput]) {
    assignMembersToTeam(id: $id, members: $members) {
      name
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
    }
  }
`

const REQUEST_ACCESS_TO_ORGANISATION = gql`
  mutation RequestAccessToOrganisation($id: ID!, $members: [TeamMemberInput]) {
    requestAccessToOrganisation(id: $id, members: $members) {
      name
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
    }
  }
`

const GET_ORGANISATIONS = gql`
  query getOrganisations($input: SearchModelInput) {
    getOrganisations(input: $input) {
      metadata {
        total
        skip
        take
      }
      results {
        id
        name
        agreement
        settings {
          type {
            publisher
            funder
          }
        }
        teams {
          id
          role
          object {
            objectId
            objectType
          }
          name
          members {
            id
            status
            user {
              id
              username
            }
          }
        }
      }
    }
  }
`

const DELETE_ORGANISATION = gql`
  mutation($id: [ID]) {
    deleteOrganisation(id: $id)
  }
`

const GET_SYSADMIN_USERS = gql`
  query sysAdmins($status: String) {
    sysAdmins(status: $status) {
      id
      role
      name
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
    }
  }
`

// const GET_ALL_USERS = gql`
//   query users() {
//     users() {
//       id
//       givenName
//       surname
//       status
//       auth
//       awardeeAffiliation
//       awardNumber
//     }
//   }
// `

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
      }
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

const CREATE_USER = gql`
  mutation($input: NcbiUserCreateInput) {
    createNcbiUser(input: $input) {
      id
      username
      email
      givenName
      surname
      # verificationAwardNumber
    }
  }
`

const UPDATE_USER = gql`
  mutation($id: ID, $input: NcbiUserUpdateInput) {
    updateNcbiUser(id: $id, input: $input) {
      id
      username
      email
      givenName
      surname
      # verificationAwardNumber
    }
  }
`

const VERIFY_USER = gql`
  mutation($id: [ID!]!, $organisationId: ID!) {
    verifyUsers(id: $id, organisationId: $organisationId) {
      id
      username
      email
      givenName
      surname
      # verificationAwardNumber
    }
  }
`

const REJECT_USER = gql`
  mutation($id: [ID!]!, $organisationId: ID!) {
    rejectUsers(id: $id, organisationId: $organisationId) {
      id
      username
      email
      givenName
      surname
      # verificationAwardNumber
    }
  }
`

const CHECKALL_ORGANISATION_USER = gql`
  mutation($input: CheckAllOrganizationUser, $action: Actions!) {
    checkAllOrganizationUsers(input: $input, action: $action)
  }
`

const GET_ALL_USERS = gql`
  query AllUsers($input: SearchModelInput) {
    searchUsers(input: $input) {
      results {
        id
        username
        email
        givenName
        surname
        status
        auth {
          isSysAdmin
          isPDF2XMLVendor
          sysAdminForOrganisation
          orgAdminForOrganisation
        }
        organisations {
          id
          name
          teams {
            id
            role
            name
            members {
              id
              status
              user {
                id
              }
            }
          }
        }
      }
    }
  }
`

const CREATE_COLLECTION = gql`
  mutation($input: CreateCollectionInput) {
    createCollection(input: $input) {
      id
      title
    }
  }
`

const GET_COLLECTIONS = gql`
  query getCollections($input: SearchModelInput) {
    getCollections(input: $input) {
      results {
        id
        title
      }
    }
  }
`

export default {
  CREATE_BOOK,
  CREATE_COLLECTION,
  GET_BOOK,
  GET_COLLECTIONS,
  GET_DASHBOARD,
  DELETE_BOOKS,
  CHECKALL_BOOK,
  GET_ORGANISATIONS,
  CREATE_ORGANISATION,
  GET_ORGANISATION,
  UPDATE_ORGANISATION,
  DELETE_ORGANISATION,
  CHECKALL_ORGANISATION,
  GET_ALL_USERS,
  GET_ORGANISATION_USERS,
  CREATE_USER,
  UPDATE_MEMBER_TEAMS,
  REQUEST_ACCESS_TO_ORGANISATION,
  UPDATE_USER,
  VERIFY_USER,
  REJECT_USER,
  CHECKALL_ORGANISATION_USER,
  GET_SYSADMIN_USERS,
}
