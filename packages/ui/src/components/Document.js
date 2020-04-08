/* eslint-disable react/no-array-index-key */
import React from 'react'
import PropTypes from 'prop-types'
import styled from 'styled-components'
import { override } from '@pubsweet/ui-toolkit'

const Root = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  ${override('ui.Document')};
`

const DocIcon = styled.span`
  display: flex;
  align-items: center;
  justify-content: center;
  height: 30px;
  width: 35px;
  text-align: center;
  color: #fff;
  border-radius: 5px;
  font-size: 13px;
  /* padding-top: 4px; */
  color: #fff;
  background: ${props => props.color};
  ${override('ui.DocIcon')};
`
/**
 * A component that can shows Word, Pdf , Execel or onother word document
 */
const Document = ({ format }) => {
  let iconBackground

  switch (format) {
    case 'word':
    case 'Word':
      iconBackground = '#09b7cb'
      break
    case 'pdf':
    case 'Pdf':
      iconBackground = '#f15d13'
      break
    case 'xml':
    case 'Xml':
      iconBackground = '#92d108'
      break
    default:
      iconBackground = 'grey'
  }

  return (
    <Root format={format}>
      <DocIcon color={iconBackground}>{format}</DocIcon>
    </Root>
  )
}
Document.propTypes = {
  format: PropTypes.string.isRequired,
}

Document.defaultProps = {}

export default Document
