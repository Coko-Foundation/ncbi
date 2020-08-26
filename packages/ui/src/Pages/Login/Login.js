import React from 'react'
import styled from 'styled-components'

import Header from '../../components/LayoutElement/PageHeader'
import LoginContainer from './LoginContainer'
import Footer from '../../components/LayoutElement/PageFooter'

const PageWrapper = styled.div``

const Login = () => {
  return (
    <PageWrapper>
      <Header />
      <LoginContainer />
      <Footer />
    </PageWrapper>
  )
}

export default Login
