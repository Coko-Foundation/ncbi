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
      const { setCurrentUser } = useContext(CurrentUserContext)
      const token = localStorage.getItem('token')
      const { data } = useQuery(CURRENT_USER)

      useEffect(() => {
        if (data && data.currentUser) {
          setCurrentUser(data && data.currentUser)
        }
      })

      return token ? (
        <Component {...props} currentUser={data && data.currentUser} />
      ) : (
        <Redirect to={loginUrl(props.location, 'login')} />
      )
    }}
    {...rest}
  />
)
