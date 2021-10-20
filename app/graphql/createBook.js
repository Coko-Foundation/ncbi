import { gql } from '@apollo/client'

// const roleFields = `
//   affiliation
//   degrees
//   email
//   givenName
//   role
//   suffix
//   surname
// `

const GET_ORGANIZATION = gql`
  query GetOrganisation($id: ID!) {
    getOrganisation(id: $id) {
      id
      name
      collections {
        id
        title
      }
      publisherOptions {
        id
        name
      }
      settings {
        pdf
        word
        xml
        collections {
          funded
        }
        type {
          publisher
          funder
        }
      }
    }
  }
`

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
        approvalOrgAdminEditor
        chapterIndependently
        citationType
        multiplePublishedVersions
        toc {
          add_body_to_parts
          contributors
          documentHistory
          group_chapters_in_parts
          order_chapters_by
          tocMaxDepth
        }
      }
    }
  }
`

const UPDATE_BOOK = gql`
  mutation($id: ID!, $input: UpdateInput) {
    updateBook(id: $id, input: $input) {
      id
      workflow
      settings {
        chapterIndependently
      }
      bookComponents {
        id
        bookComponentVersionId
      }
    }
  }
`

// # title
// # abstract
// # edition
// # alias
// # bookSubmitId
// # fileCover {
// #   id
// #   name
// # }
// # fileAbstract {
// #   id
// #   name
// # }
// # domain

// # metadata {
// #   author {
// #     ${roleFields}
// #   }
// #   editor {
// #     ${roleFields}
// #   }
// #   catalogId
// #   language
// #   pub_date
// #   pub_loc
// #   pub_name
// #   copyrightStatement
// #   copyrightYear
// #   copyrightHolder
// #   openAccess
// #   licenceType
// #   otherLicenceType
// #   licenceStatement
// #   nlmId
// #   ccLicenseType
// #   otherLicenseType
// #   licenseStatement
// #   publicationType
// #   custom {
// #     type
// #     value
// #   }
// # }

export { CREATE_BOOK, GET_ORGANIZATION, UPDATE_BOOK }
