/* eslint-disable react/prop-types */
import React, { useState } from 'react'
import PropTypes from 'prop-types'
import styled from 'styled-components'
import { override, th } from '@pubsweet/ui-toolkit'
import UserIconPath from '../../public/profile-placeholder.png'
import { Button as UIButton } from './common'

const UserIcon = styled.img`
  height: 28px;
  padding: 0 calc(${th('gridUnit')});
  vertical-align: middle;
`

const StyledDropdown = styled.div`
  background: #ffffff;
  border-radius: ${props => props.theme.borderRadius};
  color: #205493;
  display: inline-block;
  margin: 0;
  padding-left: ${th('gridUnit')};
  position: relative;

  /* stylelint-disable-next-line order/properties-alphabetical-order */
  ${override('ui.Dropdown.Wrapper')}
`

const DropdownTitle = styled(UIButton)`
  border: none;
  color: #205493;
  cursor: pointer;
  display: inline-block;
  font-family: ${props => props.theme.fontInterface};
  font-size: ${th('fontSizeBase')};
  font-weight: 400;
  height: 100%;
  line-height: calc(${th('gridUnit')} * 3);
  padding: ${props => (props.size === 'small' ? '2px' : '8px')};
  text-decoration: none;
  text-transform: capitalize;
  white-space: nowrap;

  &:hover,
  &:focus,
  &:active {
    border: none;
    color: #205493;
  }

  [disabled] {
    background-color: #f1f1f1;
  }

  /* stylelint-disable-next-line order/properties-alphabetical-order */
  ${override('ui.Dropdown.Title')}
`

const DropdownMenu = styled.ul`
  background-color: ${th('colorBackground')};
  border: ${th('borderWidth')} ${th('borderStyle')} ${th('colorPrimary')};
  border-radius: ${props => props.theme.borderRadius};
  bottom: ${props => (props.direction === 'down' ? '-' : '100%')};
  color: ${th('colorText')};
  display: ${props => (props.menuIsOpen ? 'block' : 'none')};
  font-family: ${props => props.theme.fontInterface};
  font-size: ${th('fontSizeBase')};
  font-weight: 400;
  list-style-type: none;
  margin: calc(${th('gridUnit')} / 4) 0 0 -${th('gridUnit')};
  padding: 0;
  position: absolute;
  top: ${props => (props.direction === 'down' ? '100%' : '-')};
  width: 100%;
  z-index: 9;

  /* stylelint-disable-next-line order/properties-alphabetical-order */
  ${override('ui.Dropdown.Menu')}
`

const Item = styled.li`
  cursor: pointer;
  font-family: ${th('fontInterface')};
  font-size: ${th('fontSizeBase')};
  padding: ${th('gridUnit')};
  white-space: normal;
  word-break: break-word;

  &:hover {
    background-color: ${th('colorBackgroundHue')};
  }

  /* stylelint-disable-next-line order/properties-alphabetical-order */
  ${override('ui.Dropdown.MenuItem')}
`

const UserMenuItem = ({
  children,
  direction,
  disabled = false,
  iconPosition,
  itemsList,
  primary,
  size,
  variant,
  dataTestId,
  color,
}) => {
  const [menuIsOpen, setMenuIsOpen] = useState(false)

  return (
    <StyledDropdown size={size}>
      <DropdownTitle
        color={color}
        data-test-id={dataTestId}
        disabled={disabled}
        onBlur={() => setMenuIsOpen(false)}
        onClick={() => setMenuIsOpen(!menuIsOpen)}
        outlined
        primary={primary}
        size={size}
        variant={variant}
      >
        <span data-testid="iconButton">
          {iconPosition === 'start' && <UserIcon src={UserIconPath} />}

          <span>{children}</span>

          {iconPosition === 'end' && <UserIcon src={UserIconPath} />}
        </span>
      </DropdownTitle>
      <DropdownMenu direction={direction} menuIsOpen={menuIsOpen}>
        {itemsList.map(item => (
          <Item
            key={item.id}
            onClick={() => {
              item.onClick()
              setMenuIsOpen(false)
            }}
            {...item.props}
            data-test-id={item.dataTestId}
            onMouseDown={e => e.preventDefault()}
          >
            {item.title}
          </Item>
        ))}
      </DropdownMenu>
    </StyledDropdown>
  )
}

UserMenuItem.propTypes = {
  /** Content of the button of the dropdown */
  children: PropTypes.node.isRequired,
  dataTestId: PropTypes.string,

  /** Dropdow direction */
  direction: PropTypes.oneOf(['up', 'down']),
  /** Icon Position (Defines the position of the icon (if is is at the start of the button , or at the end)) */
  iconPosition: PropTypes.oneOf(['start', 'end']),
  /** List of the items for the drop down items */
  itemsList: PropTypes.arrayOf(
    PropTypes.shape({
      /** The key for the item  */
      id: PropTypes.number.isRequired,

      /** The click function for the item  */
      onClick: PropTypes.func,

      /** The title for the item  */
      title: PropTypes.node.isRequired,
    }),
  ),

  size: PropTypes.string,
  variant: PropTypes.string,

  /** Primary property for the dropdown, if it is false(or not set) then the dropdown will be secondary  */
  primary: PropTypes.bool,
}

UserMenuItem.defaultProps = {
  direction: 'down',
  iconPosition: 'end',
  itemsList: [],
  primary: false,
  size: '',
  variant: '',
  dataTestId: '',
}

export default UserMenuItem
