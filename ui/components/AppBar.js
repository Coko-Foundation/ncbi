/* eslint-disable react/forbid-prop-types */
/* eslint-disable react/require-default-props */
/* eslint-disable react/prop-types */

import React from 'react'
import styled from 'styled-components'
import PropTypes from 'prop-types'

import { Action, Link } from '@pubsweet/ui'
import { grid, th } from '@pubsweet/ui-toolkit'

import UserMenuItem from './UserMenuItem'
import Logo from '../../public/bcms-logo.png'

// #region styled-components
const Root = styled.nav`
  align-items: center;
  background: ${th('colorPrimary')};
  color: ${th('colorTextReverse')};
  display: flex;
  justify-content: space-between;
  min-height: calc(${th('gridUnit')} * 6);
  padding: ${th('gridUnit')} calc(${th('gridUnit')} * 2);

  a,
  div {
    height: 100%;
  }
`

const Section = styled.div`
  align-items: left;
  display: flex;
  flex-grow: 1;
`

// const HomeIcon = styled(Icon)`
//   svg {
//     height: 20px;
//     margin-right: 4px;
//     stroke: ${th('colorTextReverse')};
//     width: 20px;
//   }
// `

const TopLogo = styled.img`
  max-height: 20px;
`

const LogoLink = styled(Link)`
  /* border: 1px solid transparent; */
  /* border-radius: ${th('borderRadius')}; */
  padding: ${grid(0.5)} ${grid(1)} ${grid(0.5)} ${grid(0.5)};
  transition: border 0.1s ease-in;

  /* &:hover { */
  /* border: 1px solid ${th('colorTextReverse')}; */
  /* } */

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
  font-family: ${th('fontInterface')};
  height: ${th('menuItemHeight')};
  margin: 0 calc(${th('gridUnit')} / 2);
  min-width: calc(${th('gridUnit')} * 12);
`
// #endregion

const AppBar = ({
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
  const compRegex = new RegExp(
    /\/bookmanager\/[0-9a-fA-F]{8}\b-[0-9a-fA-F]{4}\b-[0-9a-fA-F]{4}\b-[0-9a-fA-F]{4}\b-[0-9a-fA-F]{12}\/[0-9a-fA-F]{8}\b-[0-9a-fA-F]{4}\b-[0-9a-fA-F]{4}\b-[0-9a-fA-F]{4}\b-[0-9a-fA-F]{12}/,
  )

  const isInComponentUrl = !!window.location.pathname.match(compRegex)

  if (!isInComponentUrl) {
    localStorage.removeItem('bookComponentTabKey')
  }

  return (
    <Root className={className}>
      {brand && (
        <LogoLink to="/">
          <TopLogo src={Logo} />
          {/* <HomeIcon>home</HomeIcon> */}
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
  loginLink: PropTypes.string,
  navLinkComponents: PropTypes.arrayOf(PropTypes.element),
  onLogoutClick: PropTypes.func,
  rightComponent: PropTypes.oneOfType([PropTypes.element, PropTypes.func]),
  user: PropTypes.object,
}

export default AppBar
