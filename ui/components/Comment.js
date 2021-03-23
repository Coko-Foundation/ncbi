import React from 'react'
import PropTypes from 'prop-types'
import styled from 'styled-components'
import { th } from '@pubsweet/ui-toolkit'

const Wrapper = styled.div`
  background: ${th('colorWhite')};
  border: 1px solid ${th('colorInnerBorder')};
  border-radius: ${th('borderRadius')};
  display: flex;
  flex-direction: column;
  font-family: ${th('fontInterface')};
  margin-bottom: ${th('gridUnit')};
  padding: calc(${th('gridUnit')} * 2);
`
const Header = styled.div`
  display: flex;
  flex-direction: column;
`
const Title = styled.div`
  display: flex;
  margin-bottom: ${th('gridUnit')};
`
const Name = styled.span`
  font-size: 11pt;
  font-weight: 600;
`
const Default = styled.span`
  font-size: 11pt;
  margin-left: ${th('gridUnit')};
`
const Username = styled.span`
  color: ${th('colorText')};
  cursor: pointer;
  font-size: 11pt;
  margin-left: ${th('gridUnit')};
`

const Body = styled.div`
  display: flex;
`

const Comment = ({ name, role, username, date, children }) => {
  return (
    <Wrapper>
      <Header>
        <Title>
          <Name>{name}</Name>
          {role && <Default>({role})</Default>}
          {username && <Username>@{username}</Username>}
          {date && <Default> ∙ {date}</Default>}
        </Title>
      </Header>
      <Body>{children}</Body>
    </Wrapper>
  )
}

Comment.propTypes = {
  name: PropTypes.string,
  role: PropTypes.string,
  username: PropTypes.string,
  date: PropTypes.string,
  children: PropTypes.node,
}
Comment.defaultProps = {
  name: '',
  role: '',
  username: '',
  date: '',
  children: '',
}
export default Comment
