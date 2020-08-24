import React from 'react'
import styled from 'styled-components'
import WebFont from 'webfontloader'

import Header from '../../components/LayoutElement/PageHeader'
import Footer from '../../components/LayoutElement/PageFooter'
import SignupContainer from './SignUpContainer'

WebFont.load({
  google: {
    families: ['Source Sans Pro:400,600', 'sans-serif'],
  },
})
const PageWrapper = styled.div`
  font-family: 'Source Sans Pro';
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
