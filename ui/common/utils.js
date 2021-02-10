/* eslint-disable import/prefer-default-export */
import _ from 'lodash'

export const getDisplayName = ({ givenName, surname, username }) => {
  return givenName || surname ? `${givenName || ''} ${surname || ''}` : username
}

// order array based on another array
export function mapOrder(array, order, key) {
  array.sort((a, b) => {
    const A = a[key]
    const B = b[key]

    if (order.indexOf(A) > order.indexOf(B)) {
      return 1
    }

    return -1
  })

  return array
}

export const getBookComponentUsers = teams => {
  let usersList = []

  _.forEach(teams, item => {
    usersList.push(
      ...item.members.map(itm => ({
        ...itm,
        role: item?.role,
        roleId: item?.id,
        roleName: item?.name,
      })),
    )
  })

  usersList = usersList.map(item => {
    const displayName =
      item.user.givenName || item.user.surname
        ? `${item.user.givenName || ''} ${item.user.surname || ''}`
        : item.user.username

    return {
      display: displayName,
      id: item.user.id,
      role: item.role,
      roleId: item.roleId,
      roleName: item.roleName,
    }
  })

  return _.uniqBy(usersList, 'id')
}

export const getAllUsers = (book, bookComponent) => {
  const bookEditors = book && book?.teams?.find(item => item.role === 'editor')

  const bookPreviewer =
    book && book?.teams?.find(item => item.role === 'Previewer')

  const bookOrgAdmins =
    book &&
    book.organisation?.teams?.find(item => item.role === 'adminOrganisation')

  const bookComponentUsers =
    (bookComponent &&
      bookComponent.teams &&
      getBookComponentUsers(bookComponent.teams)) ||
    []

  const bookEditorUsers =
    (bookEditors && getBookComponentUsers([bookEditors])) || []

  const bookPreviewerUsers =
    (bookEditors && getBookComponentUsers([bookPreviewer])) || []

  const bookOrgAdminUsers =
    (bookOrgAdmins && getBookComponentUsers([bookOrgAdmins])) || []

  return [
    ...bookComponentUsers,
    ...bookPreviewerUsers,
    ...bookEditorUsers,
    ...bookOrgAdminUsers,
  ]
}

export const getAllRoles = (book, bookComponent) => {
  const bookCompRoles =
    (bookComponent.teams &&
      bookComponent?.teams?.map(({ id, role, name }) => ({
        display: `${name}s`,
        id,
        name,
        role,
      }))) ||
    []

  const bookEditor =
    book?.teams
      ?.filter(x => x.role === 'editor')
      ?.map(({ id, role, name }) => ({
        display: `${name}s`,
        id,
        name,
        role,
      })) || []

  const bookPreviewer =
    book?.teams
      ?.filter(x => x.role === 'Previewer')
      ?.map(({ id, role, name }) => ({
        display: `${name}s`,
        id,
        name,
        role,
      })) || []

  const orgAdmin =
    book?.organisation?.teams
      .filter(x => x.role === 'adminOrganisation')
      ?.map(({ id, role, name }) => ({
        display: `${name}s`,
        id,
        name,
        role,
      })) || []

  return _.uniqBy(
    [...bookCompRoles, ...bookEditor, ...bookPreviewer, ...orgAdmin],
    'id',
  )
}
