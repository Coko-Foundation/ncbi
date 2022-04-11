import React from 'react'
import PropTypes from 'prop-types'
import styled from 'styled-components'
import { v4 as uuid } from 'uuid'

import { th, grid } from '@pubsweet/ui-toolkit'
import Icon from './Icon'
import Tooltip from './Tooltip'

const StopLine = () => (
  <svg
    fill="none"
    height="52"
    viewBox="0 0 86 52"
    width="86"
    xmlns="http://www.w3.org/2000/svg"
  >
    <line
      stroke="white"
      strokeWidth="4"
      x1="1.00772"
      x2="85.0077"
      y1="50.2635"
      y2="2.26351"
    />
  </svg>
)

const Label = styled.span`
  align-items: center;
  background: ${props =>
    props.missing ? th('colorError') : th('colorPrimary')};
  border-radius: ${grid(2)};
  color: ${th('colorTextReverse')};
  cursor: pointer;
  display: flex;
  font-size: '22px';
  font-weight: 600;
  height: min-content;
  justify-content: space-around;
  max-width: 70px;
  padding: 0 ${grid(1)};
  position: relative;
`

const Excluded = styled.div`
  align-items: center;
  display: flex;
  justify-content: center;
  position: absolute;
  width: 100%;
`

const StyledIcon = styled(Icon)`
  padding: 0;
  padding-left: 4px;
`

const TOCLabel = props => {
  const {
    'data-test-id': dataTestId,
    className,
    excluded,
    dublicate,
    missing,
  } = props

  const id = uuid()

  const handleClick = e => e.stopPropagation()

  if (!excluded && !dublicate && !missing) return null
  return (
    <Label
      className={className}
      data-event="click hover focus"
      data-for={id}
      data-test-id={dataTestId || `toc_label_${id}`}
      data-tip
      missing={missing}
      onClick={handleClick}
    >
      TOC
      {excluded && (
        <Excluded data-test-id="excluded">
          <StopLine />
        </Excluded>
      )}
      {dublicate && (
        <StyledIcon color="colorTextReverse" data-test-id="dublicate" size={2}>
          refresh-cw
        </StyledIcon>
      )}
      {missing && <span data-test-id="missing">? </span>}
      <Tooltip id={id} place="left">
        {excluded && 'Excluded from table of contents'}

        {dublicate && 'Appears in more than one part'}

        {missing &&
          'Can not place in TOC becuase the ordering value specified in Settings is missing from the source file'}
      </Tooltip>
    </Label>
  )
}

TOCLabel.propTypes = {
  excluded: PropTypes.bool.isRequired,
  dublicate: PropTypes.bool.isRequired,
  missing: PropTypes.bool.isRequired,
}

TOCLabel.defaultProps = {}

export default TOCLabel
