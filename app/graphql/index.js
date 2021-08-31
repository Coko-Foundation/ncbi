/* eslint-disable sort-keys */
import { gql } from '@apollo/client'

export const CURRENT_USER = gql`
  {
    currentUser {
      id
      username
      givenName
      surname
      auth {
        isSysAdmin
        isPDF2XMLVendor

        sysAdminForOrganisation
        orgAdminForOrganisation
        editorForOrganisation
        awardeeForOrganisation
        userForOrganisation

        editorForBook
        authorForBook
        previewerForBook

        authorForBookComponent
        editorForBookComponent
        previewerForBookComponent
      }
      organisations {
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
