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
        citationType
        createWholebookPdf
        createPdf
        createVersionLink
        displayObjectsLocation
        footnotesDecimal
        indexChaptersInPubmed
        indexInPubmed
        publisherUrl
        questionAnswerStyle
        referenceListStyle
        multiplePublishedVersions
        UKPMC
        versionLinkText
        versionLinkUri
        xrefAnchorStyle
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

/* eslint-disable-next-line import/prefer-default-export */
export { GET_ORGANIZATION, ORGANIZATION_TEMPLATES, SAVE_BOOK_SETTINGS_TEMPLATE }
