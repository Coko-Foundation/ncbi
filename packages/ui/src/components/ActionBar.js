/* eslint-disable no-nested-ternary */
/* eslint-disable react/no-array-index-key */
import React from 'react'
import PropTypes from 'prop-types'
import styled from 'styled-components'
import { override, th } from '@pubsweet/ui-toolkit'

const Root = styled.div`
  position: ${props => props.position};
  bottom: 0;
  width: 100%;
  background: #fff;
  border-top: 2px solid ${th('colorPrimary')};
  height: 50px;
  padding: 0;
  ${override('ui.ActionBar')};
  > div {
    margin: 0 calc(${th('gridUnit')} * 2);
    height: 100%;
    display: flex;
    flex-direction: row;
  }
`

const Left = styled.div`
  display: flex;
  flex-direction: row;
  flex-grow: 1;
  height: 100%;
  align-items: center;
`

const Center = styled.div`
  display: flex;
  height: 100%;
  width: 98%;
  position: absolute;
  align-items: center;
  align-content: center;
  justify-content: center;
`
const Right = styled.div`
  display: flex;
  flex-direction: row;
  height: 100%;
  align-items: center;
`
const Item = styled.div`
  margin-right: 8px;
  margin-left: 8px;
  z-index: 999;
  margin: ${props =>
    props.right ? '0 0 0 8px' : props.left ? '0 8px 0 0' : '0 8px'};
`

/**
 * A component that can acts as footer action bar for the  bulk actions.
 * Often useful in dashboards, but not limited to them.
 */
const ActionBar = ({
  items,
  pushRightAfter = 0,
  position,
  middleComponents,
}) => {
  const getItems = (start, to) => {
    const itemList = []
    if (start <= to <= items.length) {
      for (let i = start; i < to; i += 1) {
        itemList.push(items[i])
      }
    }
    return itemList
  }
  // eslint-disable-next-line no-param-reassign
  pushRightAfter = pushRightAfter || items.length
  return (
    <Root position={position} pushRightAfter={pushRightAfter}>
      <div>
        <Left>
          {getItems(0, pushRightAfter)?.map((item, index) => (
            <Item key={`act_left_${index + 1}`} left>
              {item}
            </Item>
          ))}
        </Left>
        <Center>
          {middleComponents &&
            middleComponents?.map((component, index) => (
              <Item key={`act_middle_${index + 1}`}>{component}</Item>
            ))}
        </Center>
        <Right>
          {getItems(pushRightAfter, items.length)?.map((item, index) => (
            <Item key={`act_right_${index + 1}`} right>
              {item}
            </Item>
          ))}
        </Right>
      </div>
    </Root>
  )
}

ActionBar.propTypes = {
  items: PropTypes.arrayOf(PropTypes.element),
  middleComponents: PropTypes.arrayOf(PropTypes.element),
  position: PropTypes.string,
  // eslint-disable-next-line react/require-default-props
  pushRightAfter: PropTypes.number,
}

ActionBar.defaultProps = {
  items: [],
  middleComponents: [],
  position: 'absolute',
  // pushRightAfter: 0,
}

export default ActionBar
