/* eslint-disable no-unused-vars */
/* eslint-disable react/no-array-index-key */
import React from 'react'
import PropTypes from 'prop-types'
import styled from 'styled-components'
import { Icon } from '@pubsweet/ui'
import { override, th } from '@pubsweet/ui-toolkit'

const Root = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  ${override('ui.Status')};
`
const IconWrapper = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 30px;
  width: 40px;
  border-radius: 5px;
  text-align: center;
  overflow: hidden;
`

/**
 * A component that can shows  Status of book and book components
 */
const Status = ({ type }) => {
  let icon = ''
  let iconBackground

  switch (type) {
    case 'error':
    case 'Error':
      iconBackground = '#205493'
      icon = '!'
      break
    case 'preview':
      iconBackground = '#205493'
      icon = 'eye'
      break
    case 'readyToPublish':
      iconBackground = '#FDB81E'
      break

    default:
      iconBackground = 'grey'
  }

  return (
    <Root>
      <IconWrapper>
        <Icon>{icon}</Icon>
        <span>{type}</span>
      </IconWrapper>
    </Root>
  )
}
Status.propTypes = {
  type: PropTypes.string.isRequired,
}

Status.defaultProps = {}

export default Status
