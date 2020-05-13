/* eslint-disable react/forbid-prop-types */
/* eslint-disable react/require-default-props */
/* eslint-disable react/prop-types */
import React from 'react'
import styled from 'styled-components'
import PropTypes from 'prop-types'
import { useHistory } from 'react-router-dom'
import { override, th } from '@pubsweet/ui-toolkit'
import { Action, Icon } from '@pubsweet/ui'
import { Dropdown } from './'

// #region styled-components
const Root = styled.nav`
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: calc(${th('gridUnit')} * 6);

  ${override('ui.AppBar')};
`

const Section = styled.div`
  display: flex;
  align-items: left;
  flex-grow: 1;
`
const BackIcon = styled.div`
  width: calc(${th('gridUnit')} * 3);
  cursor: pointer;
`
const Logo = styled.span`
  margin: calc(${th('gridUnit')} * 2) 1rem calc(${th('gridUnit')} * 2) 1rem;

  ${override('ui.AppBar.Logo')};
`

const LogoLink = styled(Action)`
  &:hover {
    color: black;
  }
  &:focus {
    color: black;
  }
  & > * {
    height: calc(${th('gridUnit')} * 6);
  }

  ${override('ui.AppBar.LogoLink')};
`
const MenuItems = styled.div`
  display: flex;
  flex-grow: 1;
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
  margin: calc(${th('gridUnit')} * 3) 1rem calc(${th('gridUnit')} * 3) 0;
`

// #endregion
const colorPrimary = th('colorPrimary')

const AppBar = ({
  brandLink = '/',
  brand,
  className,
  loginLink = '/login',
  onLogoutClick,
  pushRightAfter,
  navLinkComponents,
  navLinkComponentsRight,
  user,
  rightComponent: RightComponent = DefaultRightComponent,
}) => {
  const history = useHistory()

  return (
    <Root className={className}>
      {user && (
        <BackIcon
          onClick={() =>
            history.location.pathname !== '/' ? history.goBack() : null
          }
          title="Go back"
        >
          {history.location.pathname !== '/' ? (
            <Icon color={colorPrimary}>chevron-left</Icon>
          ) : null}
        </BackIcon>
      )}
      {brand && (
        <Logo>
          <LogoLink to={brandLink}>{brand}</LogoLink>
        </Logo>
      )}
      <Section>
        <MenuItems pushRightAfter={pushRightAfter}>
          {navLinkComponents &&
            navLinkComponents.map(NavLinkComponent => (
              <div key={NavLinkComponent.props.to}>
                <Item>{NavLinkComponent}</Item>
              </div>
            ))}
        </MenuItems>
      </Section>
      <RightComponent
        loginLink={loginLink}
        onLogoutClick={onLogoutClick}
        user={user}
      />
    </Root>
  )
}
const DefaultRightComponent = ({ user, onLogoutClick, loginLink }) => (
  <>
    {user && (
      <Dropdown
        color="black"
        icon="user"
        itemsList={[{ id: 1, title: 'Log out', onClick: onLogoutClick }]}
        size="small"
      >
        {user ? user.username : ''}
        {user.admin ? ' (admin)' : ''}
      </Dropdown>
    )}

    {!user && (
      <Item>
        <Action to={loginLink}>Login</Action>
      </Item>
    )}
  </>
)

AppBar.propTypes = {
  brand: PropTypes.node,
  brandLink: PropTypes.string,
  loginLink: PropTypes.string,
  navLinkComponents: PropTypes.arrayOf(PropTypes.element),
  onLogoutClick: PropTypes.func,
  rightComponent: PropTypes.oneOfType([PropTypes.element, PropTypes.func]),
  user: PropTypes.object,
}

export default AppBar
