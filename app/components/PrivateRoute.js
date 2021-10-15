/* eslint-disable react/prop-types */

import React, { useContext, useEffect } from 'react'
import { Redirect, Route } from 'react-router-dom'
import { useQuery } from '@apollo/client'
import CurrentUserContext from '../userContext'

import { CURRENT_USER } from '../graphql'
import { loginUrl } from '../../ui/common/uri'

export default ({ component: Component, ...rest }) => (
  <Route
    component={props => {
      const { currentUser, setCurrentUser } = useContext(CurrentUserContext)
      const token = localStorage.getItem('token')
      const { data } = useQuery(CURRENT_USER)

      useEffect(() => {
        if (data && data.currentUser) {
          setCurrentUser(data.currentUser)
        }
      })

      if (token) {
        if (!props.match?.params.organizationId)
          return <Component {...props} currentUser={data && data.currentUser} />

        if (currentUser) {
          if (currentUser?.auth.isSysAdmin || currentUser?.auth.isPDF2XMLVendor)
            // sys admin has access to all pages
            return (
              <Component {...props} currentUser={data && data.currentUser} />
            )

          // in case a user requests acces to an organization
          // check for any other users to have access
          if (
            currentUser?.organisations &&
            currentUser?.organisations.findIndex(
              x => x.id === props.match?.params.organizationId,
            ) > -1
          ) {
            return (
              <Component {...props} currentUser={data && data.currentUser} />
            )
          }

          return <Redirect to="/organizations" />
        }

        return 'Loading'
      }

      return <Redirect to={loginUrl(props.location, 'login')} />
    }}
    {...rest}
  />
)
