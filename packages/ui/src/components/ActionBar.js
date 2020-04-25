/* eslint-disable react/no-array-index-key */
import React from 'react'
import PropTypes, { object } from 'prop-types'
import styled from 'styled-components'
import { override } from '@pubsweet/ui-toolkit'

const Root = styled.div`
  position: absolute;
  bottom: 0;
  width: 100%;
  background: #eeeeee;
  height: 50px;
  padding: 0 10px 0;

  div:nth-child(${props => props.pushRightAfter}) {
    margin-left: auto;
  }

  ${override('ui.ActionBar')};
`

const Center = styled.div`
  display: flex;
  height: 100%;
  align-items: center;
`

/**
 * A component that can acts as footer action bar for the  bulk actions.
 * Often useful in dashboards, but not limited to them.
 */
const ActionBar = ({ items, pushRightAfter }) => (
  <Root pushRightAfter={pushRightAfter}>
    <Center>{items}</Center>
  </Root>
)

ActionBar.propTypes = {
  items: PropTypes.arrayOf(object),
  pushRightAfter: PropTypes.number,
}

ActionBar.defaultProps = {
  items: [],
  pushRightAfter: 0,
}

export default ActionBar
