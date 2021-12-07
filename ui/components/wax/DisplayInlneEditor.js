import React from 'react'
import PropTypes from 'prop-types'
import styled from 'styled-components'

import { Wax } from 'wax-prosemirror-core'

import configInline from './configInline'

const Wrapper = styled.div`
  display: inline;

  > div {
    display: inline;
  }
`

/* eslint-disable-next-line react/prop-types */
const Layout = ({ editor }) => <Wrapper>{editor}</Wrapper>

const DisplayInlineEditor = props => {
  const { content } = props

  return <Wax config={configInline} layout={Layout} readonly value={content} />
}

DisplayInlineEditor.propTypes = {
  content: PropTypes.string,
}

DisplayInlineEditor.defaultProps = {
  content: '',
}

export default DisplayInlineEditor
