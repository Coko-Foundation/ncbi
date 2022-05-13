/* eslint-disable react/prop-types */
import React, { cloneElement } from 'react'
import { useParams } from 'react-router-dom'
import { PERMISSIONS } from './permission-maps'
import useGetRole from './useGetRole'

const hasPermission = ({ permissions, scopes }) => {
  const scopesMap = {}

  scopes.forEach(scope => {
    scopesMap[scope] = true
  })

  return permissions.some(permission => scopesMap[permission])
}

export default function PermissionsGate({
  children,
  errorProps = null,
  scopes = [],
  showPermissionInfo,
}) {
  const { bookId, bookComponentId, organizationId } = useParams()

  const renderPermissionMessage = <div>You are not assigned any role yet</div>

  const { roles } = useGetRole({ organizationId, bookId, bookComponentId })

  const permissions = []

  roles.forEach(
    role => PERMISSIONS[role] && permissions.push(...PERMISSIONS[role]),
  )

  const permissionGranted = hasPermission({ permissions, scopes })

  if (!permissionGranted && showPermissionInfo) return renderPermissionMessage

  if (!permissionGranted && errorProps)
    return cloneElement(children, { ...errorProps })

  if (!permissionGranted) return <></>

  return <>{children}</>
}
