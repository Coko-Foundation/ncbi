import React from 'react'
import PropTypes from 'prop-types'
import styled from 'styled-components'
import { th } from '@pubsweet/ui-toolkit'

const Wrapper = styled.div`
  background: ${th('colorWhite')};
  border-top: 2px solid ${th('colorPrimary')};
  bottom: 0;
  display: flex;
  flex-direction: row;
  padding: ${th('gridUnit')} calc(${th('gridUnit')} * 2);
  position: fixed;
  width: 100%;

  > div {
    width: 33.3%;
  }
`

const Left = styled.div`
  display: flex;
  flex-direction: row;
  height: 100%;
  justify-content: start;
`

const Center = styled.div`
  align-content: center;
  align-items: center;
  display: flex;
  height: 100%;
  justify-content: center;
`

const Right = styled.div`
  display: flex;
  flex-direction: row;
  height: 100%;
  justify-content: flex-end;
`

const Item = styled.div`
  margin: ${props => props.margin};
`

/**
 * A component that can acts as footer action bar for the  bulk actions.
 * Often useful in dashboards, but not limited to them.
 */
const ActionBar = ({ leftComponents, middleComponents, rightComponents }) => {
  return (
    <Wrapper>
      <Left>
        {leftComponents &&
          leftComponents?.map((item, index) => (
            <Item key={`act_left_${index + 1}`} margin="0 8px 0 0">
              {item}
            </Item>
          ))}
      </Left>
      <Center>
        {middleComponents &&
          middleComponents?.map((item, index) => (
            <Item key={`act_middle_${index + 1}`} margin="0 8px">
              {item}
            </Item>
          ))}
      </Center>
      <Right>
        {rightComponents &&
          rightComponents?.map((item, index) => (
            <Item key={`act_right_${index + 1}`} margin="0 0 0 8px">
              {item}
            </Item>
          ))}
      </Right>
    </Wrapper>
  )
}

ActionBar.propTypes = {
  leftComponents: PropTypes.arrayOf(PropTypes.node),
  middleComponents: PropTypes.arrayOf(PropTypes.node),
  rightComponents: PropTypes.arrayOf(PropTypes.node),
}

ActionBar.defaultProps = {
  leftComponents: [],
  middleComponents: [],
  rightComponents: [],
}

export default ActionBar
