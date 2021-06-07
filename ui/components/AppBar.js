/* eslint-disable react/forbid-prop-types */
/* eslint-disable react/require-default-props */
/* eslint-disable react/prop-types */
import React from 'react'
import styled from 'styled-components'
import PropTypes from 'prop-types'
import { useHistory, useRouteMatch } from 'react-router-dom'
import { th } from '@pubsweet/ui-toolkit'
import { Action, Icon, Link } from '@pubsweet/ui'
import UserMenuItem from './UserMenuItem'
import Logo from '../../public/bcms-logo.png'

// #region styled-components
const Root = styled.nav`
  align-items: center;
  background: #205493;
  color: ${th('colorWhite')};
  display: flex;
  justify-content: space-between;
  min-height: calc(${th('gridUnit')} * 6);
  padding: ${th('gridUnit')} calc(${th('gridUnit')} * 2);
`

const Section = styled.div`
  align-items: left;
  display: flex;
  flex-grow: 1;
`

const BackIcon = styled.div`
  color: #ffffff;
  cursor: pointer;
  display: ${props => (props.hide ? 'none' : 'flex')};
  flex-basis: 0;
  margin-right: calc(${th('gridUnit')} * 2);

  > span {
    font-family: ${th('fontInterface')};
    font-size: 12pt;
    font-weight: 400;
    padding: 0;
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
  flex-grow: 1;
  padding: 0 calc(${th('gridUnit')} * 2);

  div {
    align-self: center;
    display: flex;
  }

  div:nth-child(${props => props.pushRightAfter}) {
    margin-left: auto;
  }
`

const Item = styled.div`
  align-items: center;
  display: inline-flex;
  font-family: ${th('fontDefault')};
  height: ${th('menuItemHeight')};
  margin: 0 calc(${th('gridUnit')} / 2);
  min-width: calc(${th('gridUnit')} * 12);
  /* background: ${th('colorPrimary')}; */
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

  const matchOrg = useRouteMatch('/organizations')
  const match = useRouteMatch('/organizations/:organizationid')

  const userDashboard =
    !user.auth.isSysAdmin &&
    !user.auth.isPDF2XMLVendor &&
    (match?.isExact || matchOrg?.isExact)

  return (
    <Root className={className}>
      {user && history && (
        <BackIcon
          hide={history.location.pathname === '/dashboard' || userDashboard}
          onClick={() =>
            history.location.pathname !== '/' ? history.goBack() : null
          }
        >
          {history.location.pathname !== '/dashboard' ? (
            <Icon color="#ffffff">chevron-left</Icon>
          ) : null}

          <span>Back</span>
        </BackIcon>
      )}

      {brand && (
        <LogoLink to={brandLink}>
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
  const { isSysAdmin } = user.auth

  const { username, givenName, surname } = user
  const fullName = user ? `${givenName || ''} ${surname || ''}` : ' '
  const displayName = fullName !== ' ' ? fullName : username
  return (
    <>
      {user && (
        <UserMenuItem
          itemsList={[{ id: 1, title: 'Log out', onClick: onLogoutClick }]}
          size="small"
        >
          {displayName}

          {isSysAdmin && ' - NCBI Admin'}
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
