import React from 'react'
import PropTypes from 'prop-types'
import styled from 'styled-components'
import { th, grid } from '@pubsweet/ui-toolkit'

const Wrapper = styled.div`
  background: ${th('colorBackground')};
  border-top: 2px solid ${th('colorPrimary')};
  bottom: 0;
  display: flex;
  flex-direction: row;
  padding-top: ${grid(1)};
`

const Box = styled.div`
  display: flex;
  flex: 1;
  justify-content: center;
`

const Left = styled.div`
  margin-right: auto;
`

const Right = styled.div`
  margin-left: auto;
`

/**
 * A component that can acts as footer action bar for the  bulk actions.
 * Often useful in dashboards, but not limited to them.
 */
const ActionBar = ({ leftComponent, middleComponent, rightComponent }) => {
  return (
    <Wrapper>
      <Box>
        <Left>{leftComponent}</Left>
      </Box>
      <Box>{middleComponent}</Box>
      <Box>
        <Right>{rightComponent}</Right>
      </Box>
    </Wrapper>
  )
}

ActionBar.propTypes = {
  /** The component to be shown left (React component, array of components, etc.) */
  leftComponent: PropTypes.node,
  /** The component to be shown in the middle */
  middleComponent: PropTypes.node,
  /** The component to be shown right */
  rightComponent: PropTypes.node,
}

ActionBar.defaultProps = {
  leftComponent: null,
  middleComponent: null,
  rightComponent: null,
}

export default ActionBar
