/* eslint-disable sort-keys */
import gql from 'graphql-tag'

export const CURRENT_USER = gql`
  {
    currentUser {
      id
      username
      admin
      auth {
        isSysAdmin
        sysAdminFor
        orgAdminFor
      }
    }
  }
`

export const NCBI_URLS = gql`
  mutation($cookie: String!) {
    getNcbiUrls(cookie: $cookie) {
      homePageURL
      registerURL
      signInURL
      signOutURL
    }
  }
`
