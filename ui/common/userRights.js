const oneOf = (...arg) => {
  let cond = false

  arg.forEach(element => (cond = cond || element))

  return cond
}

export const hasOneModifierRole = ({
  currentUser,
  organizationid,
  bookId,
  bookComponentId,
}) => {
  const {
    isSysAdmin,
    orgAdminForOrganisation,
    editorForBook,
    authorForBook,
    editorForBookComponent,
    authorForBookComponent,
  } = currentUser.auth

  const isOrgAdmin = orgAdminForOrganisation.includes(organizationid)
  const isEditorForBook = editorForBook.includes(bookId)
  const isAuthorForBook = authorForBook.includes(bookId)

  const isEditorForBookComponent = editorForBookComponent.includes(
    bookComponentId,
  )

  const isAuthorForBookComponent = authorForBookComponent.includes(
    bookComponentId,
  )

  return oneOf(
    isSysAdmin,
    isOrgAdmin,
    isEditorForBook,
    isAuthorForBook,
    isEditorForBookComponent,
    isAuthorForBookComponent,
  )
}

export const canPublishMultiple = ({
  currentUser,
  organizationid,
  bookId,
  bookComponentIds,
}) => {
  const {
    isSysAdmin,
    orgAdminForOrganisation,
    editorForBook,
  } = currentUser.auth

  const isOrgAdmin = orgAdminForOrganisation.includes(organizationid)
  const isEditorForBook = editorForBook.includes(bookId)

  return oneOf(isSysAdmin, isOrgAdmin, isEditorForBook)
}

export const canPublish = ({
  currentUser,
  organizationid,
  bookId,
  bookComponentId,
}) => {
  const {
    isSysAdmin,
    orgAdminForOrganisation,
    editorForBook,
    editorForBookComponent,
  } = currentUser.auth

  const isOrgAdmin = orgAdminForOrganisation.includes(organizationid)
  const isEditorForBook = editorForBook.includes(bookId)

  const isEditorForBookComponent = editorForBookComponent.includes(
    bookComponentId,
  )

  return oneOf(
    isSysAdmin,
    isOrgAdmin,
    isEditorForBook,
    isEditorForBookComponent,
  )
}

export const canUploadBulk = ({ currentUser, organizationid, bookId }) => {
  const {
    orgAdminForOrganisation,
    editorForBook,
    authorForBook,
    isSysAdmin,
  } = currentUser.auth

  const isOrgAdmin = orgAdminForOrganisation.includes(organizationid)
  const isEditorForBook = editorForBook.includes(bookId)
  const isAuthorForBook = authorForBook.includes(bookId)

  return oneOf(isSysAdmin, isOrgAdmin, isEditorForBook, isAuthorForBook)
}

export const canUploadFilesTab = ({
  currentUser,
  organizationid,
  bookId,
  bookComponentId,
}) => {
  return hasOneModifierRole({
    currentUser,
    organizationid,
    bookId,
    bookComponentId,
  })
}

export const isOnlyPreviewer = ({
  currentUser,
  organizationid,
  bookId,
  bookComponentId,
}) => {
  const hasOneofModifierRoles = hasOneModifierRole({
    currentUser,
    organizationid,
    bookId,
    bookComponentId,
  })

  const { previewerForBook, previewerForBookComponent } = currentUser.auth

  const isPreviewer =
    previewerForBook.includes(bookId) ||
    previewerForBookComponent.includes(bookComponentId)

  return !hasOneofModifierRoles && isPreviewer
}
