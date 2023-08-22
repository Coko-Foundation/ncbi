import React from 'react'
import PropTypes from 'prop-types'
import styled from 'styled-components'

const TagWrapper = styled.div`
  align-items: center;
  background-color: #ffffff;
  border-radius: 20px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  display: inline-flex;
  font-size: 14px;
  margin: 4px;
  padding: 4px 8px;
`

const TagText = styled.span`
  margin-right: 4px;
`

const InfoTag = ({ text }) => {
  return (
    <TagWrapper>
      <TagText>{text}</TagText>
    </TagWrapper>
  )
}

InfoTag.propTypes = {
  text: PropTypes.string.isRequired,
}

export default InfoTag
