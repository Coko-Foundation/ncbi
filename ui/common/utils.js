/* eslint-disable import/prefer-default-export */
import _ from 'lodash'
import config from 'config'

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

export const getBookComponentUsers = (teams = []) => {
  let usersList = []

  _.forEach(teams, item => {
    item &&
      usersList.push(
        ...item.members.map(itm => ({
          ...itm,
          role: item?.role,
          roleId: item?.id,
          roleName: item?.name,
        })),
      )
  })

  usersList = usersList?.map(item => {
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
    book && book?.teams?.find(item => item.role === 'previewer')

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
      ?.filter(x => x.role === 'previewer')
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

export const getReviewData = ({ selectedRows, bookTeams }) => {
  const userPreviewers =
    bookTeams
      .find(item => item.role === 'previewer')
      ?.members.filter(user => user.status === 'enabled') || []

  const bookPreviewers = userPreviewers?.map(item => {
    return {
      ...item.user,
    }
  })

  const reviewData = selectedRows.map(component => {
    if (component.status === 'preview') {
      return {
        title: component.title,
        approved: 'No review requested',
        revise: '',
        pending: '',
      }
    }

    const componentTeam = component.teams
      .find(item => item.role === 'previewer')
      ?.members.filter(user => user.status === 'enabled')

    const componentPreviewers = componentTeam.map(item => {
      return {
        ...item.user,
      }
    })

    const allPreviewers = [...componentPreviewers, ...bookPreviewers]

    const approved = component.reviewsResponse.filter(
      item => item.decision === 'approve',
    )

    const revised = component.reviewsResponse.filter(
      item => item.decision === 'requestChanges',
    )

    const pending = component.reviewsResponse.filter(
      item => item.decision === null,
    )

    const approvedUsers = approved.map(item => ({
      name: getDisplayName(allPreviewers.find(x => x.id === item.userId)) || '',
    }))

    const pendingUsers = pending.map(item => ({
      name: getDisplayName(allPreviewers.find(x => x.id === item.userId)) || '',
    }))

    const revisedUsers = revised.map(item => ({
      name: getDisplayName(allPreviewers.find(x => x.id === item.userId)) || '',
    }))

    return {
      title: component.title,
      approved: approvedUsers.map(x => x.name).join(', '),
      revise: revisedUsers.map(x => x.name).join(', '),
      pending: pendingUsers.map(x => x.name).join(', '),
    }
  })

  return reviewData
}

export const getBookComponentReviewResponse = ({ bookTeams, component }) => {
  // start response
  const bookReview = component.reviewsResponse
  const userRole = component.teams.find(item => item.role === 'previewer')
  const bookUserRole = bookTeams.find(item => item.role === 'previewer')

  const bookCompPreviewers = userRole?.members.filter(
    user => user.status === 'enabled',
  )

  const bookPreviewers = bookUserRole?.members.filter(
    user => user.status === 'enabled',
  )

  const previewers = [
    ...(bookCompPreviewers || []).map(item => {
      return {
        id: item.user.id,
        name: getDisplayName(item.user),
      }
    }),
    ...(bookPreviewers || []).map(item => {
      return {
        id: item.user.id,
        name: getDisplayName(item.user),
      }
    }),
  ]

  const approved = bookReview.filter(item => item.decision === 'approve')
  const revised = bookReview.filter(item => item.decision === 'requestChanges')
  const pending = bookReview.filter(item => item.decision === null)

  const approvedUsers = approved.map(item => ({
    name: (previewers.find(x => x.id === item.userId) || {}).name || '',
  }))

  const revisedUsers = revised.map(item => ({
    name: (previewers.find(x => x.id === item.userId) || {}).name || '',
  }))

  const pendingUsers = pending.map(item => ({
    name: (previewers.find(x => x.id === item.userId) || {}).name || '',
  }))

  return { approvedUsers, pendingUsers, revisedUsers }
}

export const onClickFileDownload = fileId => {
  const fileLink = `${config['pubsweet-client'].baseUrl}/downloadFileVersion?id=${fileId}&category=comment`
  window.location.href = fileLink
}
