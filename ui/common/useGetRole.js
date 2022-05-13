import { useContext } from 'react'

import UserContext from '../../app/userContext'

const useGetRole = ({ organizationId, bookId, bookComponentId }) => {
  const roles = []

  const { currentUser } = useContext(UserContext)

  currentUser.auth.isSysAdmin && roles.push('sysAdmin')
  currentUser.auth.isPDF2XMLVendor && roles.push('PDF2XMLVendor')

  currentUser.auth.orgAdminForOrganisation.includes(organizationId) &&
    roles.push('orgAdminForOrganisation')

  // roles for organization
  currentUser.auth.userForOrganisation.includes(organizationId) &&
    roles.push('userForOrganisation')

  currentUser.auth.editorForOrganisation?.includes(organizationId) &&
    roles.push('editorForOrganisation')

  currentUser.auth.authorForOrganisation?.includes(organizationId) &&
    roles.push('authorForOrganisation')

  currentUser.auth.previewerForOrganisation?.includes(organizationId) &&
    roles.push('previewerForOrganisation')

  // roles for book
  currentUser.auth.editorForBook.includes(bookId) && roles.push('editorForBook')

  currentUser.auth.authorForBook?.includes(bookId) &&
    roles.push('authorForBook')

  currentUser.auth.previewerForBook.includes(bookId) &&
    roles.push('previewerForBook')

  // roles for book component

  currentUser.auth.editorForBookComponent.includes(bookComponentId) &&
    roles.push('editorForBookComponent')

  currentUser.auth.authorForBookComponent?.includes(bookComponentId) &&
    roles.push('authorForBookComponent')

  currentUser.auth.previewerForBookComponent.includes(bookComponentId) &&
    roles.push('previewerForBookComponent')

  return { roles }
}

export default useGetRole
