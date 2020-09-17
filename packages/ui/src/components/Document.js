/* eslint-disable react/no-array-index-key */
import React from 'react'
import PropTypes from 'prop-types'
import styled from 'styled-components'
import { override, th } from '@pubsweet/ui-toolkit'

const Root = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 8px;
  ${override('ui.Document')};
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

const DocIcon = styled.span`
  color: ${th('colorText')};
  font-size: 10px;
  font-weight: 600;
  text-transform: uppercase;
  background-color: #e7e7e7;
  display: flex;
  flex-grow: 1;
  justify-content: center;
  text-align: center;
  line-height: 26px;
  width: 100%;
  ${override('ui.DocIcon')};
`
const DocFooter = styled.span`
  height: 6px;
  width: 100%;
  background-color: ${props => props.color};
`
/**
 * A component that can shows Word, Pdf , Execel or onother word document
 */
const Document = ({ format }) => {
  let iconBackground

  switch (format) {
    case 'word':
    case 'Word':
      iconBackground = '#205493'
      break
    case 'pdf':
    case 'Pdf':
      iconBackground = '#FDB81E'
      break
    case 'xml':
    case 'Xml':
      iconBackground = '#2E8540'
      break
    default:
      iconBackground = 'grey'
  }

  return (
    <Root format={format}>
      <IconWrapper>
        <DocIcon>{format}</DocIcon>
        <DocFooter color={iconBackground} />
      </IconWrapper>
    </Root>
  )
}
Document.propTypes = {
  format: PropTypes.string.isRequired,
}

Document.defaultProps = {}

export default Document
