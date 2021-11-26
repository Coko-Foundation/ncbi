import React, { useContext, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { useQuery, useMutation } from '@apollo/client'
import moment from 'moment'
import config from 'config'
import { TOCPage as TocUI } from '../../ui/Pages'
import Notification from '../../ui/components/Notification'

import {
  GET_TOC_BOOK_COMPONENT,
  GET_BOOK_COMPONENT_ERRORS,
  BOOK_COMPONENT_PUBLISH,
  CONVERT_SUBSCRIPTION,
} from '../graphql/toc'
import CurrentUserContext from '../userContext'

const PUBLISHING = 'publishing'
const UNPUBLISHED = 'unpublished'
const PUBLISHFAILED = 'publish-failed'

const getMessage = status => {
  if (status === PUBLISHING)
    return 'Preview will display when TOC loads successfully.'
  if (status === UNPUBLISHED)
    return 'To create a table of contents page for the book, chapters must be published. This page is updated with the published table of contents page on Bookshelf only once overnight when new chapters are published.'

  if (status === PUBLISHFAILED) {
    return 'Not available.  Resolve errors to generate the live view.'
  }

  return null
}

const Toc = () => {
  const { organizationId, bookId, bookComponentId } = useParams()
  const { currentUser } = useContext(CurrentUserContext)

  //    Queries
  const { loading, data, subscribeToMore } = useQuery(GET_TOC_BOOK_COMPONENT, {
    variables: { id: bookComponentId },
  })

  useEffect(() => {
    subscribeToMore({
      document: CONVERT_SUBSCRIPTION,
      updateQuery: (prev, { subscriptionData }) => {
        if (!subscriptionData.data) return prev
        return null
      },
      variables: { bookId },
    })
  })

  const { loading: loadingErrors, data: errors } = useQuery(
    GET_BOOK_COMPONENT_ERRORS,
    {
      skip: !data?.getBookComponent.id,
      variables: {
        bookComponentId: data?.getBookComponent.id,
        showHistory: true,
      },
    },
  )

  // Mutations
  const [publishBookComponent, { loading: isUpdatingToc }] = useMutation(
    BOOK_COMPONENT_PUBLISH,
    {
      refetchQueries: [
        {
          query: GET_BOOK_COMPONENT_ERRORS,
          variables: {
            bookComponentId: data?.getBookComponent.id,
            showHistory: true,
          },
        },
      ],
    },
  )

  const previewLink = data?.getBookComponent.metadata.url

  const disablePublishToc =
    [PUBLISHING, UNPUBLISHED].includes(data?.getBookComponent.status) ||
    isUpdatingToc

  const status = data?.getBookComponent.status
  const errorData = errors?.getErrors || []

  const lastPublishedDate = moment
    .utc(data?.getBookComponent.publishedDate)
    .utcOffset(moment().utcOffset())
    .format('L LT')

  const {
    orgAdminForOrganisation,
    editorForOrganisation,
    isSysAdmin,
  } = currentUser.auth

  const isOrgAdmin = orgAdminForOrganisation.includes(organizationId)
  const isEditor = editorForOrganisation.includes(organizationId)

  const canViewTabs = isSysAdmin || isOrgAdmin || isEditor

  const handlePublishToc = () =>
    publishBookComponent({
      variables: {
        bookComponent: [data?.getBookComponent.id],
      },
    }).catch(e => {
      Notification({
        type: 'danger',
        message: e.message || "Can't republish TOC",
        title: 'An error happened!',
      })
    })

  const handleDownloadToc = () => {
    const serverUrl = config['pubsweet-client'].baseUrl

    const link = `${serverUrl}/downloadTocXml?id=${bookId}`
    window.location.href = link
  }

  return (
    <TocUI
      canPublishToc={canViewTabs}
      canViewTabs={canViewTabs}
      disableDownloadToc={status !== 'published'}
      disablePublishToc={disablePublishToc}
      errorData={errorData}
      handleDownloadToc={handleDownloadToc}
      handleRepublishToc={handlePublishToc}
      isUpdatingToc={isUpdatingToc}
      lastPublishedDate={lastPublishedDate}
      loading={loading || loadingErrors}
      noPreviewMessage={getMessage(status)}
      previewLink={previewLink}
      status={status}
    />
  )
}

export default Toc
