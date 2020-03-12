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
  ${override('ui.ActionBar')};
`

const Center = styled.div`
  display: flex;
  height: 100%;
  align-items: center;
`
const Element = styled.span`
  margin: 0 2px 0;
`
const Right = styled.span`
  margin-left: auto;
`

/**
 * A component that can acts as footer action bar for the  bulk actions.
 * Often useful in dashboards, but not limited to them.
 */
const ActionBar = ({ listItems, rightListItems }) => (
  <Root>
    <Center>
      {' '}
      {listItems.length > 0 && listItems.map(item => <Element>{item}</Element>)}
      <Right>
        {' '}
        {rightListItems.length > 0 &&
          rightListItems.map(item => <Element>{item}</Element>)}
      </Right>
    </Center>
  </Root>
)

ActionBar.propTypes = {
  listItems: PropTypes.arrayOf(object),
  rightListItems: PropTypes.arrayOf(object),
}

ActionBar.defaultProps = {
  listItems: [],
  rightListItems: [],
}

export default ActionBar
