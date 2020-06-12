/* eslint-disable sort-keys */
import gql from 'graphql-tag'

const GET_BOOK_USERS = gql`
  query($input: SearchModelInput, $id: ID!) {
    getBook(input: $input, id: $id) {
      id
      title
      abstract
      edition
      workflow
      organisation {
        id
      }
      settings {
        chapterIndependently
        completeBook
        eachChapter
        multiplePublishedVersions
        publishPdfDownload
        requireApprovalPreview
        toc {
          group_chapters_in_parts
          order_parts_by
          order_chapters_by
          display_headings
          author
          date_created
          date_updated
          subtitle
          alt_title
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
          teams {
            id
            role
            name
          }
        }
      }
      metadata {
        author {
          affiliation
          degrees
          email
          givenName
          role
          suffix
          surname
        }
        book_id
        editor {
          affiliation
          degrees
          email
          givenName
          role
          suffix
          surname
        }
        language
        pub_date
        pub_loc
        pub_name
      }
    }
  }
`

const UPDATE_BOOK = gql`
  mutation($id: ID!, $input: UpdateInput) {
    updateBook(id: $id, input: $input) {
      id
      title
      abstract
      edition
      settings {
        chapterIndependently
        completeBook
        eachChapter
        multiplePublishedVersions
        publishPdfDownload
        requireApprovalPreview
      }
      metadata {
        author {
          affiliation
          degrees
          email
          givenName
          role
          suffix
          surname
        }
        book_id
        editor {
          affiliation
          degrees
          email
          givenName
          role
          suffix
          surname
        }
        language
        pub_date
        pub_loc
        pub_name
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

const GET_BOOK_TEAMS = gql`
  query getBookTeams($where: TeamWhereInput) {
    teams(where: $where) {
      members {
        id
        user {
          username
          id
          status
        }
        status
      }
      id
      role
      name
    }
  }
`

const UPDATE_BOOK_TEAM = gql`
  mutation updateBookTeamMembers($input: [BookTeamMemberInput]) {
    updateBookTeamMembers(input: $input) {
      id
      members {
        id
        user {
          id
        }
      }
      role
    }
  }
`

const UPLOAD_CONVERT_FILE = gql`
  mutation uploadConvertFiles($files: [UploadConvertFiles!], $id: ID!) {
    uploadConvertFiles(files: $files, id: $id) {
      id
      title
      updated
      created
      abstract
      isPublished
      metadata {
        author {
          affiliation
          degrees
          email
          givenName
          role
          suffix
          surname
        }
        book_component_id
        language
        alt_title
        sub_title
        date_created
        date_updated
      }
    }
  }
`

const GET_BOOK_COMPONENTS = gql`
  query getBookComponents($bookId: ID!) {
    getBookComponents(bookId: $bookId) {
      id
      title
      updated
      created
      isPublished
      abstract
      metadata {
        author {
          affiliation
          degrees
          email
          givenName
          role
          suffix
          surname
        }
        book_component_id
        language
        alt_title
        sub_title
        date_created
        date_updated
      }
    }
  }
`
const GET_BOOK_COMPONENT = gql`
  query getBookComponent($id: ID!) {
    getBookComponent(id: $id) {
      id
      title
      updated
      created
      isPublished
      abstract

      metadata {
        author {
          affiliation
          degrees
          email
          givenName
          role
          suffix
          surname
        }
        book_component_id
        language
        alt_title
        sub_title
        date_created
        date_updated
      }
    }
  }
`

const UPLOAD_PROGRESS = gql`
  subscription uploadConvertFileProgress {
    uploadConvertFileProgress {
      file
      percentage
      total
      status
    }
  }
`

const UPDATE_BOOK_COMPONENT = gql`
  mutation updateBookComponent($id: ID!, $input: UpdateBookComponentInput) {
    updateBookComponent(id: $id, input: $input) {
      id
      title
      abstract
      updated
      created
      isPublished
      metadata {
        author {
          affiliation
          degrees
          email
          givenName
          role
          suffix
          surname
        }
        book_component_id
        language
        alt_title
        sub_title
        date_created
        date_updated
      }
    }
  }
`

export default {
  UPDATE_BOOK,
  UPDATE_BOOK_COMPONENT,
  GET_BOOK_USERS,
  GET_BOOKS,
  DELETE_BOOKS,
  CHECKALL_BOOK,
  GET_BOOK_TEAMS,
  GET_BOOK_COMPONENTS,
  GET_BOOK_COMPONENT,
  UPDATE_BOOK_TEAM,
  UPLOAD_CONVERT_FILE,
  UPLOAD_PROGRESS,
}
