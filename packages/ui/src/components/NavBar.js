/* eslint-disable react/forbid-prop-types */
/* eslint-disable react/require-default-props */
/* eslint-disable react/prop-types */
import React from 'react'
import styled from 'styled-components'
import PropTypes from 'prop-types'
import { th } from '@pubsweet/ui-toolkit'

// #region styled-components
const Root = styled.nav`
  display: flex;
  align-items: center;
  align-content: center;
  padding: ${th('gridUnit')} calc(${th('gridUnit')} * 2);
  background: ${th('colorGreyLight')};
  justify-content: space-between;
  min-height: calc(${th('gridUnit')} * 6);
`

const Section = styled.div`
  display: flex;
  align-items: left;
`
const Title = styled.div`
  display: flex;
  align-items: center;
  flex-grow: 1;
  margin: 0;
  font-family: ${th('fontInterface')};
  font-weight: 600;
  font-size: 12pt;
  color: ${th('colorText')};
`
const MenuItems = styled.div`
  display: flex;
  div {
    align-self: center;
  }
  div:nth-child(${props => props.pushRightAfter}) {
    margin-left: auto;
  }
`

const Item = styled.div`
  align-items: center;
  display: inline-flex;
  padding: 0 ${props => (props.lastItem ? 0 : th('gridUnit'))};
  height: ${th('menuItemHeight')};
`

// #endregion

const NavBar = ({ children, className, pushRightAfter, navComponents }) => (
  <Root className={className}>
    <Title>{children}</Title>
    <Section>
      <MenuItems pushRightAfter={pushRightAfter}>
        {navComponents &&
          navComponents.map((NavLinkComponent, index) => (
            <Item key={`nav_comp_${index + 1}`} {...NavLinkComponent.props}>
              {NavLinkComponent}
            </Item>
          ))}
      </MenuItems>
    </Section>
  </Root>
)

NavBar.propTypes = {
  children: PropTypes.node,
  navComponents: PropTypes.arrayOf(PropTypes.element),
  children: PropTypes.element.isRequired,
}

export default NavBar
