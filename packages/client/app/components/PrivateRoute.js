/* eslint-disable react/prop-types */
import React, { useContext, useEffect } from 'react'
import { Redirect, Route } from 'react-router-dom'
import { useQuery } from '@apollo/react-hooks'
import CurrentUserContext from '../userContext'

import queries from '../graphql'

const createReturnUrl = ({ pathname, search = '' }) => pathname + search

const loginUrl = location => `/login?next=${createReturnUrl(location)}`

export default ({ component: Component, ...rest }) => (
  <Route
    component={props => {
      const { setCurrentUser } = useContext(CurrentUserContext)
      const token = localStorage.getItem('token')
      const { data, loading } = useQuery(queries.currentUser)

      useEffect(() => {
        if (data && data.currentUser) {
          setCurrentUser(data && data.currentUser)
        }
      })

      if (loading) return null

      return token ? (
        <Component {...props} />
      ) : (
        <Redirect to={loginUrl(props.location)} />
      )
    }}
    {...rest}
  />
)
