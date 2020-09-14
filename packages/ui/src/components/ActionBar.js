/* eslint-disable react/no-array-index-key */
import React from 'react'
import PropTypes, { object } from 'prop-types'
import styled from 'styled-components'
import { override } from '@pubsweet/ui-toolkit'

const Root = styled.div`
  position: ${props => props.position};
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
const Item = styled.div`
  margin-right: 8px;
  margin-left: 8px;
`

/**
 * A component that can acts as footer action bar for the  bulk actions.
 * Often useful in dashboards, but not limited to them.
 */
const ActionBar = ({ items, pushRightAfter, position }) => (
  <Root pushRightAfter={pushRightAfter} position={position}>
    {/* // TODO: middle component */}
    <Center>
      {items.map((item, index) => (
        <Item key={`act_comp_${index + 1}`}>{item}</Item>
      ))}
    </Center>
  </Root>
)

ActionBar.propTypes = {
  items: PropTypes.arrayOf(object),
  position: PropTypes.string,
  pushRightAfter: PropTypes.number,
}

ActionBar.defaultProps = {
  items: [],
  pushRightAfter: 0,
  position: 'absolute',
}

export default ActionBar
