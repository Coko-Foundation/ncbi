/* eslint-disable react/forbid-prop-types */
/* eslint-disable react/require-default-props */
/* eslint-disable react/prop-types */
import React from 'react'
import styled from 'styled-components'
import PropTypes from 'prop-types'
import { useHistory } from 'react-router-dom'
import { th } from '@pubsweet/ui-toolkit'
import { Action, Icon, Link } from '@pubsweet/ui'
import { UserMenuItem } from './'
import Logo from '../../../client/public/bcms-logo.png'

// #region styled-components
const Root = styled.nav`
  display: flex;
  align-items: center;
  padding: ${th('gridUnit')} calc(${th('gridUnit')} * 2);
  background: #205493;
  justify-content: space-between;
  min-height: calc(${th('gridUnit')} * 6);
`

const Section = styled.div`
  display: flex;
  align-items: left;
  flex-grow: 1;
`
const BackIcon = styled.div`
  display: ${props => (props.hide ? 'none' : 'flex')};
  margin-right: calc(${th('gridUnit')} * 2);
  width: calc(${th('gridUnit')} * 3);
  color: #ffffff;
  flex-basis: 0;
  cursor: pointer;
  > span {
    padding: 0;
    font-size: 12pt;
    font-family: ${th('fontInterface')};
    font-weight: 400;
  }
`
const TopLogo = styled.img`
  max-height: 20px;
`

const LogoLink = styled(Link)`
  padding-top: calc(${th('gridUnit')} / 2);
  &:hover {
    color: black;
  }
  &:focus {
    color: black;
  }
`
const MenuItems = styled.div`
  display: flex;
  padding: 0 calc(${th('gridUnit')} * 2);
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
  height: ${th('menuItemHeight')};
  min-width: calc(${th('gridUnit')} * 12);
  font-family: ${th('fontInterface')};
  background: ${th('colorPrimary')};
`

// #endregion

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
      {user && history && (
        <BackIcon
          hide={history.location.pathname !== '/' ? null : true}
          onClick={() =>
            history.location.pathname !== '/' ? history.goBack() : null
          }
        >
          {history.location.pathname !== '/' ? (
            <Icon color="#ffffff">chevron-left</Icon>
          ) : null}
          <span>Back</span>
        </BackIcon>
      )}

      {brand && (
        <LogoLink href={brandLink}>
          <TopLogo src={Logo} />
        </LogoLink>
      )}

      <Section>
        <MenuItems pushRightAfter={pushRightAfter}>
          {navLinkComponents &&
            navLinkComponents.map((NavLinkComponent, index) => (
              <div key={`act_comp_${index + 1}`}>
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
const DefaultRightComponent = ({ user, onLogoutClick, loginLink }) => {
  const { isSysAdmim } = user.auth

  return (
    <>
      {user && (
        <UserMenuItem
          itemsList={[{ id: 1, title: 'Log out', onClick: onLogoutClick }]}
          size="small"
        >
          {user ? user.username : ''}
          {isSysAdmim && ' (admin)'}
        </UserMenuItem>
      )}

      {!user && (
        <Item>
          <Action to={loginLink}>Login</Action>
        </Item>
      )}
    </>
  )
}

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
