import React from "react"
import { Redirect, Route } from 'react-router-dom'

const createReturnUrl = ({ pathname, search = '' }) => pathname + search

const loginUrl = location => `/login?next=${createReturnUrl(location)}`

export default ({ component: Component, ...rest }) => (
    <Route
        {...rest}
        render={props =>
            localStorage.getItem('token') ? (
                <Component {...props} />
            ) : (
                    <Redirect to={loginUrl(props.location)} />
                )
        }
    />
)
