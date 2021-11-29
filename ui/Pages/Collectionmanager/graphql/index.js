import { gql } from '@apollo/client'

const GET_COLLECTION = gql`
  query getCollection($id: ID!) {
    getCollection(id: $id) {
      id
      collectionType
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
        settings {
          collections {
            bookSeries
            funded
          }
        }
      }
      settings {
        groupBooks
        groupBooksBy
        orderBooksBy
        isCollectionGroup
        toc {
          contributors
          publisher
        }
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
        groupBooks
        groupBooksBy
        isCollectionGroup
        orderBooksBy
        toc {
          contributors
          publisher
        }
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

const CREATE_CUSTOM_GROUP = gql`
  mutation($id: ID!, $input: CreateCollectionInput) {
    createCustomGroup(id: $id, input: $input) {
      title
    }
  }
`

const UPDATE_CUSTOM_GROUP = gql`
  mutation($id: ID!, $input: UpdateCollectionInput) {
    updateCustomGroup(id: $id, input: $input) {
      title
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
        groupBooks
        groupBooksBy
        orderBooksBy
        isCollectionGroup
        toc {
          contributors
          publisher
        }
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

export default {
  GET_COLLECTION,
  UPDATE_COLLECTION,
  CREATE_CUSTOM_GROUP,
  UPDATE_CUSTOM_GROUP,
  UPDATE_CUSTOM_GROUP_ORDER,
}
