import React from 'react'
import styled from 'styled-components'
import Logo from '../../../../client/public/top-logo.png'

const Wrapper = styled.div`
  display: block;
  background: #205493;
  height: 46px;
  width: 100%;
`
const TopLogo = styled.img`
  margin-left: 24px;
  margin-top: 5px;
  max-height: 36px;
`

const Header = () => {
  return (
    <Wrapper>
      <TopLogo alt="Logo" src={Logo} />
    </Wrapper>
  )
}
export default Header
