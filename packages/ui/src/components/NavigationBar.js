import React from 'react'
import PropTypes from 'prop-types'
import { Action as UiAction, AppBar as UIAppBar } from '@pubsweet/ui'
import styled from 'styled-components'
import { override, th } from '@pubsweet/ui-toolkit'
import { Dropdown as UIDropdown } from './Dropdown'

const Root = styled.div`
  align-items: center;
  display: flex;
  flex-basis: 100%;
  background-color: #cccccc;
  font-family: ${props => props.theme.fontInterface};

  /* stylelint-disable-next-line order/properties-alphabetical-order */
  ${override('ui.NavigationBar')}
`
const Section = styled.div`
  flex-grow: 1;
  align-items: center;
`

const Action = styled(UiAction)`
  color: ${th('colorTextReverse')};
  margin: 0;
  /* margin-right: ${th('gridUnit')}; */
`
const AppBar = styled(UIAppBar)`
  box-shadow: none;
  display: flex;
`
const Brand = styled.span`
  color: ${th('colorTextReverse')};
`
const Dropdown = styled(UIDropdown)`
  color: ${th('colorTextReverse')};
  text-transform: lowercase;
  margin-right: ${th('gridUnit')};
`
/**
 * A component which displays a list of items at the top of the application
 * Often useful in a Dashoard as a Navigation menu
 */
const NavigationBar = ({ brand, menuLinks, user, onLogoutClick }) => (
  <Root>
    <Section>
      {user && user.username ? (
        <AppBar
          brand={<Brand>{brand}</Brand>}
          navLinkComponents={menuLinks.map(item => (
            <Action to={item.to} data-testid="navigationBarLinkId">
              {item.title}
            </Action>
          ))}
          onLogoutClick={onLogoutClick}
          user={user}
          rightComponent={RightComponent}
        />
      ) : (
        <AppBar
          brand={<Brand>{brand}</Brand>}
          navLinkComponents={menuLinks.map(item => (
            <Action to={item.to} data-testid="navigationBarLinkId">
              {item.title}
            </Action>
          ))}
        />
      )}
    </Section>
  </Root>
)

// eslint-disable-next-line react/prop-types
const RightComponent = ({ user, onLogoutClick }) => (
  <Dropdown
    itemsList={[{ id: 1, title: 'log out', onClick: onLogoutClick }]}
    iconPosition="end"
    icon="user"
  >
    {user ? user.username : ''}
  </Dropdown>
)

NavigationBar.propTypes = {
  /** Brand name of the application */
  brand: PropTypes.string.isRequired,

  /** An object taking on a particular shape */
  menuLinks: PropTypes.arrayOf(
    PropTypes.shape({
      to: PropTypes.string.isRequired,
      title: PropTypes.string.isRequired,
    }),
  ),

  /** Data that will be passed to the rightComponent for the logged in user status */
  user: PropTypes.shape({
    username: PropTypes.string,
    admin: PropTypes.bool,
  }),
}

NavigationBar.defaultProps = {
  // eslint-disable-next-line react/default-props-match-prop-types
  brand: 'NO',
  menuLinks: [
    {
      to: '/',
      title: null,
    },
  ],
  user: {
    username: null,
    admin: false,
  },
}

export default NavigationBar
