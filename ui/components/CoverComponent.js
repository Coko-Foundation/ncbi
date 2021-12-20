import React, { useEffect, useState } from 'react'
import PropTypes from 'prop-types'
import styled from 'styled-components'
import { th, grid } from '@pubsweet/ui-toolkit'
import { useDropzone } from 'react-dropzone'

import { Button } from './common'
import Label from './common/Label'

const IMAGE_CONTAINER_HEIGHT = '154px'
const IMAGE_CONTAINER_WIDTH = '100px'
const BORDER_WIDTH = '2px'

const Wrapper = styled.div``

const Main = styled.div`
  display: flex;
`

const Dropzone = styled.div`
  align-items: center;
  border: ${BORDER_WIDTH} dashed
    ${props => (!props.isDragActive ? th('colorBorder') : th('colorPrimary'))};
  display: flex;
  height: ${IMAGE_CONTAINER_HEIGHT};
  justify-content: center;
  transition: border 0.2s ease-in-out;
  width: ${IMAGE_CONTAINER_WIDTH};
`

const Img = styled.img`
  max-height: calc(${IMAGE_CONTAINER_HEIGHT} - calc(${BORDER_WIDTH} * 2));
  width: calc(${IMAGE_CONTAINER_WIDTH} - calc(${BORDER_WIDTH} * 2));
`

const Placeholder = styled.span`
  color: ${th('colorBorder')};
  text-align: center;
`

const ButtonsContainer = styled.div`
  display: flex;
  flex-direction: column;
  justify-content: space-evenly;
  margin-left: ${grid(3)};
`

const Filename = styled.div``

const CoverComponent = ({
  acceptedFileTypes,
  imageName,
  imageUrl,
  label,
  onChange,
  placeholder,
}) => {
  const [file, setFile] = useState(null)

  useEffect(() => {
    if (imageUrl && imageUrl !== file?.url) {
      setFile({
        name: imageName,
        url: imageUrl,
      })
    }
  }, [imageUrl])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: acceptedFileTypes,
    maxFiles: 1,
    onDrop: acceptedFiles => {
      const newFile = acceptedFiles[0]
      if (!newFile) return

      setFile(newFile)
      onChange(newFile)
    },
  })

  const rootProps = getRootProps({ className: 'dropzone' })
  const inputProps = getInputProps()
  const preview = file && (file.url || URL.createObjectURL(file))

  const handleClickRemove = () => {
    setFile(null)
  }

  return (
    <Wrapper>
      <Label bold value={label} />

      <Main>
        <Dropzone isDragActive={isDragActive} {...rootProps}>
          <input {...inputProps} />

          {file && <Img alt="Cover image" src={preview} />}
          {!file && <Placeholder>{placeholder}</Placeholder>}
        </Dropzone>

        <ButtonsContainer>
          <Button icon="upload-cloud" outlined {...rootProps} status="primary">
            Upload
          </Button>

          <Button
            icon="trash-2"
            onClick={handleClickRemove}
            outlined
            status="danger"
          >
            Remove
          </Button>
        </ButtonsContainer>
      </Main>

      <Filename>{file?.name}</Filename>
    </Wrapper>
  )
}

CoverComponent.propTypes = {
  acceptedFileTypes: PropTypes.arrayOf(PropTypes.string).isRequired,
  imageName: PropTypes.string,
  imageUrl: PropTypes.string,
  label: PropTypes.string,
  onChange: PropTypes.func,
  placeholder: PropTypes.string,
}

CoverComponent.defaultProps = {
  imageName: null,
  imageUrl: null,
  label: null,
  onChange: () => {},
  placeholder: 'Drop file here',
}

export default CoverComponent
