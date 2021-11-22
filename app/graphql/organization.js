import { gql } from '@apollo/client'

const BookSettingsTemplateFieldsFragment = gql`
  fragment BookSettingsTemplateFields on BookSettingsTemplate {
    id
    isCustom
    templateType

    domainId
    domainName

    values {
      metadata {
        openAccess
      }

      settings {
        approvalOrgAdminEditor
        approvalPreviewer
        bookLevelAffiliationStyle
        bookLevelLinks
        bookLevelLinksMarkdown
        chapterLevelAffiliationStyle
        citationSelfUrl
        citationType
        createPdf
        createVersionLink
        createWholebookPdf
        displayObjectsLocation
        footnotesDecimal
        indexChaptersInPubmed
        indexInPubmed
        multiplePublishedVersions
        publisherUrl
        questionAnswerStyle
        referenceListStyle
        specialPublisherLinkText
        specialPublisherLinkUrl
        toc {
          add_body_to_parts
          allTitle
          contributors
          documentHistory
          group_chapters_in_parts
          order_chapters_by
          subtitle
          tocMaxDepth
        }
        tocExpansionLevel
        UKPMC
        versionLinkText
        versionLinkUri
        xrefAnchorStyle
      }

      # qaStatus
      # releaseStatus
    }
  }
`

const BookSettingsTemplates = gql`
  ${BookSettingsTemplateFieldsFragment}

  fragment BookSettingsTemplates on Organisation {
    bookSettingsTemplates {
      chapterProcessed {
        ...BookSettingsTemplateFields
      }
      wholeBook {
        ...BookSettingsTemplateFields
      }
    }
  }
`

const GET_ORGANIZATION = gql`
  query GetOrganisation($id: ID!) {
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

const ORGANIZATION_USERS = gql`
  query OrganisationUsers($organisationId: ID!, $searchValue: String) {
    searchOrganisationUsers(
      organisationId: $organisationId
      searchValue: $searchValue
    ) {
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

const ORGANIZATION_TEMPLATES = gql`
  ${BookSettingsTemplates}

  query GetOrganisation($id: ID!) {
    getOrganisation(id: $id) {
      id
      ...BookSettingsTemplates
    }
  }
`

const SAVE_BOOK_SETTINGS_TEMPLATE = gql`
  ${BookSettingsTemplates}

  mutation SaveBookSettingsTemplate($input: SaveBookSettingsTemplateInput!) {
    saveBookSettingsTemplate(input: $input) {
      id
      ...BookSettingsTemplates
    }
  }
`

const UPDATE_USER = gql`
  mutation UpdateUser($id: ID, $input: NcbiUserUpdateInput) {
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
  mutation VerifyUser($id: [ID!]!, $organisationId: ID!) {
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
  mutation RejectUser($id: [ID!]!, $organisationId: ID!) {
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

const CHECKALL_ORGANIZATION_USERS = gql`
  mutation CheckAllOrganizationUsers(
    $input: CheckAllOrganizationUser
    $action: Actions!
  ) {
    checkAllOrganizationUsers(input: $input, action: $action)
  }
`

const UPDATE_MEMBER_TEAMS = gql`
  mutation UpdateMemberTeams($id: ID!, $members: [TeamMemberInput]) {
    assignMembersToTeam(id: $id, members: $members) {
      name
      members {
        id
        user {
          username
          givenName
          surname
          id
        }
        status
      }
    }
  }
`

/* eslint-disable-next-line import/prefer-default-export */
export {
  CHECKALL_ORGANIZATION_USERS,
  GET_ORGANIZATION,
  ORGANIZATION_TEMPLATES,
  ORGANIZATION_USERS,
  REJECT_USER,
  SAVE_BOOK_SETTINGS_TEMPLATE,
  UPDATE_MEMBER_TEAMS,
  UPDATE_USER,
  VERIFY_USER,
}
