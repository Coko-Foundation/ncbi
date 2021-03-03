import React from 'react'
import PropTypes from 'prop-types'
import styled from 'styled-components'
import { th, grid } from '@pubsweet/ui-toolkit'

const Item = styled.div`
  align-items: center;
  background: ${props =>
    props.isActive ? th('colorBackground') : 'transparent'};
  border: ${props => (props.outlined && props.isActive ? '1px solid' : 'none')};
  border-bottom: none;
  border-color: ${th('bottomBorderColor')};
  border-radius: ${props => (props.isActive ? '4px 4px 0 0 ' : '0')};
  cursor: pointer;
  display: inline-flex;
  height: ${grid(5)};
  margin: 0;
  margin-bottom: -1px;
  padding: 0 ${grid(2)};

  > button {
    margin: 0 ${grid(1)};
  }
`

const Tab = ({ key, isActive, label, onClick, outlined, ...props }) => {
  const { 'data-test-id': dataTestId } = { ...props }

  return (
    <Item
      data-test-id={dataTestId}
      isActive={isActive}
      key={key}
      onClick={onClick}
      outlined={outlined}
    >
      {label}
    </Item>
  )
}

Tab.propTypes = {
  /** The unique key of Tab */
  key: PropTypes.string.isRequired,
  /** Boolean, defines if the tab is Active */
  isActive: PropTypes.bool,
  /** Tab label */
  label: PropTypes.string.isRequired,
  /** Defines if the tab is Outlined */
  outlined: PropTypes.bool,
}

Tab.defaultProps = {
  isActive: false,
  outlined: false,
}

export default Tab
