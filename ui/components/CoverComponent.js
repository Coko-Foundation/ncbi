/* eslint-disable react/prop-types */
/* eslint-disable jsx-a11y/label-has-associated-control */
import React from 'react'
import styled from 'styled-components'
import { th, grid } from '@pubsweet/ui-toolkit'

import { Button } from './common'

const CoverInputWrapper = styled.div`
  display: flex;
  flex-direction: column;
  margin-bottom: ${grid(3)};
`

const Label = styled.div`
  text-align: left;
`

const Container = styled.div`
  display: flex;
`

const ButtonsContainer = styled.div`
  display: flex;
  flex-direction: column;
  justify-content: space-around;

  button {
    height: auto;
  }
`

const Dropzone = styled.div`
  align-items: center;
  background-color: #fff;
  border: 2px dashed
    ${props => (!props.isDragging ? th('colorBorder') : th('colorPrimary'))};
  display: flex;
  flex-direction: column;
  flex-grow: 1;
  height: 150px;
  justify-content: center;
  margin: 8px;
  max-width: 100px;
  padding: 0;
  width: 70%;

  span {
    text-align: center;
  }
`

const Filename = styled.div`
  float: right;
  text-align: left;
`

const CoverComponent = ({
  label,
  placeholder,
  url,
  filename,
  inputProps,
  rootProps,
  onCancelClick,
}) => {
  return (
    <CoverInputWrapper>
      <Label>{label}</Label>
      <Container>
        <Dropzone {...rootProps}>
          <input {...inputProps} />
          {url ? (
            <img
              alt="BCMS display not supported for file size or type"
              height="154"
              src={url}
              width="100"
            />
          ) : (
            <span>{placeholder}</span>
          )}
        </Dropzone>
        <ButtonsContainer>
          <Button icon="upload-cloud" outlined {...rootProps} status="primary">
            Upload
          </Button>
          <Button icon="x" onClick={onCancelClick} outlined status="danger">
            Remove
          </Button>
        </ButtonsContainer>
      </Container>
      <Filename>{filename}</Filename>
    </CoverInputWrapper>
  )
}

export default CoverComponent
