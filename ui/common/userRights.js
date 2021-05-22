const oneOf = (...arg) => {
  let cond = false

  arg.forEach(element => (cond = cond || element))

  return cond
}

export const canUploadBulk = ({ currentUser, organizationid, bookId }) => {
  const {
    orgAdminForOrganisation,
    editorForOrganisation,
    editorForBook,
    authorForBook,
    isSysAdmin,
  } = currentUser.auth

  const isOrgAdmin = orgAdminForOrganisation.includes(organizationid)
  const isEditor = editorForOrganisation.includes(organizationid)
  const isEditorForBook = editorForBook.includes(bookId)
  const isAuthorForBook = authorForBook.includes(bookId)

  return oneOf(
    isSysAdmin,
    isOrgAdmin,
    isEditor,
    isEditorForBook,
    isAuthorForBook,
  )
}

export const canUploadFilesTab = ({
  currentUser,
  organizationid,
  bookId,
  bookComponentId,
}) => {
  const {
    orgAdminForOrganisation,
    editorForOrganisation,
    editorForBook,
    authorForBook,
    authorForBookComponent,
    isSysAdmin,
  } = currentUser.auth

  const isOrgAdmin = orgAdminForOrganisation.includes(organizationid)
  const isEditor = editorForOrganisation.includes(organizationid)
  const isEditorForBook = editorForBook.includes(bookId)
  const isAuthorForBook = authorForBook.includes(bookId)

  const isAuthorForBookComponent = authorForBookComponent.includes(
    bookComponentId,
  )

  return oneOf(
    isSysAdmin,
    isOrgAdmin,
    isEditor,
    isEditorForBook,
    isAuthorForBook,
    isAuthorForBookComponent,
  )
}
