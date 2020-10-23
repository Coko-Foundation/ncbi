import React, { useState } from 'react'
import styled from 'styled-components'
import PropTypes from 'prop-types'
import { th } from '@pubsweet/ui-toolkit'
import { Icon } from '@pubsweet/ui'

// #region styled-components
const Root = styled.div`
  background: ${th('colorWhite')};
  display: flex;
  flex-direction: column;
  align-content: start;
  align-items: start;
  justify-content: start;
  padding-top: 0;
  min-height: calc(${th('gridUnit')} * 5);
  font-size: 12pt;
  font-family: 'Open Sans Pro';

  button,
  button:hover {
    margin-left: calc(${th('gridUnit')} * 2);
  }
`

const Header = styled.div`
  color: #205493;
  display: flex;
  align-items: left;
  align-items: center;
  cursor: pointer;
`

const HeaderIcon = styled(Icon)`
  display: flex;
  align-items: left;
  transform: ${props =>
    props.isExpanded ? 'rotateZ(0deg)' : 'rotateZ(-90deg)'};
  transition: 0.2s ease transform;
`
const Content = styled.div`
  display: flex;
  margin-top: ${th('gridUnit')};
  align-items: left;
  visibility: ${props => (props.isExpanded ? 'visible' : 'hidden')};
  height: ${props => (props.isExpanded ? 'auto' : '0px')};
  transition: 0.5s fade all;
`
// #endregion

const Tabs = ({ label, buttons, startExpanded, children, icon }) => {
  const [isExpanded, setIsExpanded] = useState(startExpanded)
  const toggleExpanded = () => {
    setIsExpanded(!isExpanded)
  }
  return (
    <Root>
      <Header
        onClick={() => {
          toggleExpanded()
        }}
      >
        <HeaderIcon color="#205493" isExpanded={isExpanded}>
          {icon}
        </HeaderIcon>{' '}
        {label} {buttons && buttons.map((button, index) => button)}
      </Header>
      <Content isExpanded={isExpanded}>{children}</Content>
    </Root>
  )
}

Tabs.propTypes = {
  buttons: PropTypes.arrayOf(PropTypes.element),
  children: PropTypes.arrayOf(PropTypes.element),
  icon: PropTypes.string,
  label: PropTypes.string,
  startExpanded: PropTypes.bool,
}

Tabs.defaultProps = {
  buttons: [],
  children: [],
  icon: 'chevron-down',
  label: '',
  startExpanded: true,
}

export default Tabs
