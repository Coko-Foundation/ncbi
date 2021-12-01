import React, { useContext, useState } from 'react'
import { useApolloClient, useMutation, useQuery } from '@apollo/client'
import { useLocation, matchPath } from 'react-router-dom'

import { NCBI_URLS } from '../graphql/ncbiUrls'
import { NAVIGATION_ORGANIZATION, NAVIGATION_BOOK } from '../graphql/navigation'

import CurrentUserContext from '../userContext'
import { getNcbiCookie, isLoggedinToMyNcbi } from '../../ui/common/cookie'
import { AppBar } from '../../ui/components'
import AccessModal from '../../ui/Pages/Dashboard/Organization/AccessModal'

const Navigation = () => {
  const location = useLocation()
  const { pathname } = location
  const { currentUser } = useContext(CurrentUserContext)

  const [modalIsOpen, setModalIsOpen] = useState(false)

  /**
   * QUERIES
   */

  const organizationMatch = matchPath(pathname, {
    path: '/organizations/:organizationId',
  })

  const bookManagerMatch = matchPath(pathname, {
    path: '/organizations/:organizationId/bookmanager/',
  })

  const tocMatch = matchPath(pathname, {
    path:
      '/organizations/:organizationId/bookmanager/:bookId/toc/:bookComponentId',
  })

  const collectionManagerMatch = matchPath(pathname, {
    path: '/organizations/:organizationId/collectionmanager/',
  })

  const bookComponentMatch = matchPath(pathname, {
    path: '/organizations/:organizationId/bookmanager/:bookId/:bookComponentId',
  })

  const isBookManager = !!bookManagerMatch
  const isTocManager = !!tocMatch
  const isCollectionManager = !!collectionManagerMatch

  const organizationId =
    organizationMatch && organizationMatch.params.organizationId

  const bookId =
    (bookComponentMatch && bookComponentMatch.params.bookId) ||
    (tocMatch && tocMatch.params.bookId)

  const { data: organizationData } = useQuery(NAVIGATION_ORGANIZATION, {
    skip: !organizationId,
    variables: {
      id: organizationId,
    },
  })

  const { data: bookData } = useQuery(NAVIGATION_BOOK, {
    skip: !bookId,
    variables: {
      id: bookId,
    },
  })

  let showOrganization = false
  let showBackToOrganization = false
  let showBackToBook = false
  let organizationName = null
  let organizationUrl = null
  let bookName = null
  let bookUrl = null

  if (organizationData?.getOrganisation) {
    organizationName = organizationData.getOrganisation.name
    organizationUrl = `/organizations/${organizationId}`

    if (
      isTocManager ||
      (bookData?.getBook && bookData.getBook.settings.chapterIndependently)
    ) {
      showBackToBook = true
      bookName = bookData?.getBook.title
      bookUrl = `/organizations/${organizationId}/bookmanager/${bookId}`
    } else if (isBookManager || isCollectionManager) {
      showBackToOrganization = true
    } else {
      showOrganization = true
    }
  }

  /**
   * LOGOUT
   */

  const client = useApolloClient()
  const [getLogoutUrls] = useMutation(NCBI_URLS)

  const logoutUser = async () => {
    localStorage.removeItem('token')
    client.cache.reset()

    if (isLoggedinToMyNcbi()) {
      const cookie = getNcbiCookie()

      const {
        data: {
          getNcbiUrls: { signOutURL },
        },
      } = await getLogoutUrls({ variables: { cookie } })

      window.location.href = `${signOutURL}?back_url=${window.location.href}`
    } else {
      window.location.reload()
    }
  }

  /**
   * AUTH
   */

  const isSysAdmin = currentUser?.auth.isSysAdmin || false
  const isPDF2XMLVendor = currentUser?.auth.isPDF2XMLVendor || false
  const canViewOrganizationAccess = !(isSysAdmin || isPDF2XMLVendor)

  /**
   * UI
   */

  let displayName

  if (currentUser) {
    const { username, givenName, surname } = currentUser
    const fullName = givenName && surname && `${givenName} ${surname}`
    displayName = fullName || username
  }

  if (!currentUser) return null

  return (
    <>
      <AppBar
        bookName={bookName}
        bookUrl={bookUrl}
        canViewOrganizationAccess={canViewOrganizationAccess}
        displayName={displayName}
        isSysAdmin={isSysAdmin}
        loginLink="/login"
        onClickOrganizationAccess={() => setModalIsOpen(true)}
        onLogoutClick={() => logoutUser(client)}
        organizationName={organizationName}
        organizationUrl={organizationUrl}
        showBackToBook={showBackToBook}
        showBackToOrganization={showBackToOrganization}
        showOrganization={showOrganization}
      />

      <AccessModal
        currentUser={currentUser}
        hideModal={() => setModalIsOpen(false)}
        modalIsOpen={modalIsOpen}
      />
    </>
  )
}

Navigation.propTypes = {}

Navigation.defaultProps = {}

export default Navigation
