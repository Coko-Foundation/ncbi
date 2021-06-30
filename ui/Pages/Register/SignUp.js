import React from 'react'
import styled from 'styled-components'

import Header from '../../components/LayoutElement/PageHeader'
import Footer from '../../components/LayoutElement/PageFooter'
import SignupContainer from './SignUpContainer'

const PageWrapper = styled.div`
  font-family: ${props => props.theme.fontInterface};
  font-weight: 400;
`

const Signup = () => (
  <PageWrapper>
    <Header />
    <SignupContainer />
    <Footer />
  </PageWrapper>
)

export default Signup
