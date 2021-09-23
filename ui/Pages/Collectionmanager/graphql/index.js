import { gql } from '@apollo/client'

const GET_COLLECTION = gql`
  query getCollection($id: ID!) {
    getCollection(id: $id) {
      id
      title
      domain
      workflow
      updated
      abstract
      abstractTitle
      fileCover {
        id
        name
      }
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
      metadata {
        catalogId
        bookSeriesTitle
        bookSeriesId
        pub_id
        pub_name
        pub_date
        pub_loc
        pub_date
        pub_loc
        pub_name
        publicationType
        copyrightStatement
        copyrightYear
        copyrightHolder
        openAccess
        licenceType
        otherLicenceType
        licenceStatement
        ccLicenseType
        otherLicenseType
        licenseStatement
        nlmId
        custom {
          type
          value
        }
        author {
          givenName
        }
        editor {
          givenName
          surname
          role
        }
        notes {
          type
          title
          description
        }
      }
      books {
        id
        title
        organisation {
          name
          id
        }
        edition
        status
        workflow
        updated
        settings {
          chapterIndependently
        }
        metadata {
          pub_date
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
      domain
      workflow
      updated
      abstract
      abstractTitle
      fileCover {
        id
        name
      }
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
      metadata {
        catalogId
        bookSeriesTitle
        bookSeriesId
        pub_id
        pub_name
        pub_date
        pub_loc
        pub_date
        pub_loc
        pub_name
        publicationType
        copyrightStatement
        copyrightYear
        copyrightHolder
        openAccess
        licenceType
        otherLicenceType
        licenceStatement
        ccLicenseType
        otherLicenseType
        licenseStatement
        nlmId
        custom {
          type
          value
        }
        author {
          givenName
        }
        editor {
          givenName
          surname
          role
        }
        notes {
          type
          title
          description
        }
      }
      books {
        id
        title
      }
    }
  }
`

export default {
  GET_COLLECTION,
  UPDATE_COLLECTION,
}
