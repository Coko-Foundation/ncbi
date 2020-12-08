import React from 'react'
import styled from 'styled-components'
import Logo from '../../../public/top-logo.png'

const Wrapper = styled.div`
  display: flex;
  justify-content: space-between;
  background: #205493;
  height: 46px;
  width: 100%;
`
const TopLogo = styled.img`
  margin-left: 24px;
  margin-top: 5px;
  max-height: 36px;
`

const LoginLink = styled.a`
  margin: 9px;
  cursor: pointer;
  max-height: 36px;
  font-size: large;
  color: white;
`

const Header = () => (
  <Wrapper>
    <TopLogo alt="Logo" src={Logo} />
    <LoginLink href={`loginNcbi${window.location.search}`}>
      Login with myNCBI
    </LoginLink>
  </Wrapper>
)

export default Header
