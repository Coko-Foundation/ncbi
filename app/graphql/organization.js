import { gql } from '@apollo/client'

const BookSettingsTemplateFieldsFragment = gql`
  fragment BookSettingsTemplateFields on BookSettingsTemplate {
    id
    isCustom
    templateType

    values {
      bookLevelAffiliationStyle
      bookLevelLinks
      bookLevelLinksMarkdown
      chapterLevelAffiliationStyle
      createBookLevelPdf
      createChapterLevelPdf
      createVersionLink
      displayHeadingLevel
      displayObjectsLocation
      footnotesDecimal
      indexChaptersInPubmed
      indexInPubmed
      openAccessStatus
      qaStatus
      questionAnswerStyle
      referenceListStyle
      releaseStatus
      supportMultiplePublishedVersions
      tocAltTitle
      tocChapterLevelDates
      tocContributors
      tocExpansionLevel
      tocSubtitle
      UKPMC
      versionLinkText
      versionLinkUri
      xrefAnchorStyle

      addBodyToParts
      citationStyle
      groupChaptersInParts
      orderChaptersBy
      requireApprovalByEditor
      requireApprovalByOrgAdmin
      requireApprovalByPreviewers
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
  ${BookSettingsTemplates}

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
export { GET_ORGANIZATION, SAVE_BOOK_SETTINGS_TEMPLATE }
