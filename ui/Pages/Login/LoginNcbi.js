import React, { useState, useEffect } from 'react'
import { Redirect } from 'react-router-dom'
import { useMutation } from '@apollo/client'
import config from 'config'
import styled from 'styled-components'
import { LOGIN_NCBI_USER } from './graphql'
import { getNcbiCookie, isLoggedinToMyNcbi } from '../../common/cookie'
import Spinner from '../../components/Spinner'

const Centered = styled.div`
  position: absolute;
  top: 30%;
  left: 50%;
  transform: translateX(-50%) translateY(-50%);
`

const LoginNcbi = () => {
  const [loginUser] = useMutation(LOGIN_NCBI_USER)

  const [isUserRegistered, setIsUserRegistered] = useState(null)

  useEffect(() => {
    async function getToken() {
      const cookie = getNcbiCookie()
      const { myNcbi } = config['pubsweet-client']
      const myNcbiLogin = `${myNcbi}${window.location.href}`

      if (cookie === undefined) {
        window.location.href = myNcbiLogin
      } else {
        const isLoggedin = isLoggedinToMyNcbi()

        if (!isLoggedin) {
          window.location.href = myNcbiLogin
          return
        }

        const {
          data: {
            loginNcbiUser: { token },
          },
        } = await loginUser({ variables: { cookie } })

        const isRegistered = token !== null

        if (isRegistered) {
          localStorage.setItem('token', token)
        }

        setIsUserRegistered(isRegistered)
      }
    }
    getToken()
  }, [])

  const urlParams = new URLSearchParams(window.location.search)
  const redirectPath = urlParams.get('next')

  return (
    <Centered>
      <Spinner size="small" text="Redirecting..." />
      {isUserRegistered !== null &&
        (isUserRegistered ? (
          <Redirect to={redirectPath} />
        ) : (
          <Redirect to={`/signUpNcbi${window.location.search}`} />
        ))}
    </Centered>
  )
}

export default LoginNcbi
