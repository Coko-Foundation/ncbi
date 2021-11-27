import { gql } from '@apollo/client'

import {
  BOOK_SETTINGS_TEMPLATE_FIELDS,
  CREATE_BOOK_SETTINGS_TEMPLATE,
  UPDATE_BOOK_SETTINGS_TEMPLATE,
} from './bookSettingsTemplates'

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
      collectionType
      fileCover {
        id
        name
      }
      organisation {
        name
        id
        settings {
          collections {
            bookSeries
            funded
          }
        }
      }
      settings {
        approvalOrgAdminEditor
        citationSelfUrl
        groupBooks
        groupBooksBy
        isCollectionGroup
        orderBooksBy
        publisherUrl
        toc {
          contributors
          fullBookCitations
          publisher
        }
        UKPMC
      }
      metadata {
        catalogId
        bookSeriesTitle
        bookSeriesId
        pub_id
        pub_loc
        pub_name
        publicationType
        copyrightStatement
        copyrightYear
        copyrightHolder
        openAccess
        licenceType
        otherLicenceType
        ccLicenseType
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
      components
      customGroups {
        id
        title
        collectionType
        components
        settings {
          isCollectionGroup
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
          bookComponents {
            id
            bookComponentVersionId
          }
          settings {
            chapterIndependently
          }
          metadata {
            pubDate {
              dateType
              publicationFormat
              date {
                day
                month
                year
              }
              dateRange {
                startYear
                endYear
              }
            }
          }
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
        bookComponents {
          id
          bookComponentVersionId
        }
        metadata {
          pubDate {
            dateType
            publicationFormat
            date {
              day
              month
              year
            }
            dateRange {
              startYear
              endYear
            }
          }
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
        approvalOrgAdminEditor
        citationSelfUrl
        groupBooks
        groupBooksBy
        orderBooksBy
        publisherUrl
        toc {
          contributors
          fullBookCitations
          publisher
        }
        UKPMC
      }
      metadata {
        catalogId
        bookSeriesTitle
        bookSeriesId
        pub_id
        pub_name
        pub_loc
        publicationType
        copyrightStatement
        copyrightYear
        copyrightHolder
        openAccess
        licenceType
        otherLicenceType
        ccLicenseType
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

const UPDATE_CUSTOM_GROUP_ORDER = gql`
  mutation(
    $parentCollectionId: ID!
    $collectionId: ID!
    $ids: [ID]
    $index: Int
  ) {
    updateCollectionOrder(
      parentCollectionId: $parentCollectionId
      collectionId: $collectionId
      ids: $ids
      index: $index
    ) {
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
        approvalOrgAdminEditor
        citationSelfUrl
        groupBooks
        groupBooksBy
        orderBooksBy
        publisherUrl
        toc {
          contributors
          fullBookCitations
          publisher
        }
        UKPMC
      }
      metadata {
        catalogId
        bookSeriesTitle
        bookSeriesId
        pub_id
        pub_loc
        pub_name
        publicationType
        copyrightStatement
        copyrightYear
        copyrightHolder
        openAccess
        licenceType
        otherLicenceType
        ccLicenseType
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
      components
      customGroups {
        id
        title
        collectionType
        settings {
          isCollectionGroup
        }
        books {
          id
          title
          organisation {
            name
            id
          }
          bookComponents {
            id
            bookComponentVersionId
          }
          edition
          status
          workflow
          updated
          settings {
            chapterIndependently
          }

          metadata {
            pubDate {
              dateType
              publicationFormat
              date {
                day
                month
                year
              }
              dateRange {
                startYear
                endYear
              }
            }
          }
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
        bookComponents {
          id
          bookComponentVersionId
        }
        metadata {
          pubDate {
            dateType
            publicationFormat
            date {
              day
              month
              year
            }
            dateRange {
              startYear
              endYear
            }
          }
        }
      }
    }
  }
`

const COLLECTION_TEMPLATES = gql`
  ${BOOK_SETTINGS_TEMPLATE_FIELDS}

  query CollectionTemplates($organizationId: ID!, $collectionId: ID!) {
    bookSettingsTemplates(
      organizationId: $organizationId
      collectionId: $collectionId
    ) {
      ...BookSettingsTemplateFields
    }
  }
`

export {
  GET_COLLECTION,
  COLLECTION_TEMPLATES,
  CREATE_BOOK_SETTINGS_TEMPLATE,
  UPDATE_BOOK_SETTINGS_TEMPLATE,
  UPDATE_COLLECTION,
  UPDATE_CUSTOM_GROUP_ORDER,
}
