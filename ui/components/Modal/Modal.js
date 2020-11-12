import React from 'react'
import Modal from 'react-modal'
import styled from 'styled-components'
import PropTypes from 'prop-types'
import { th } from '@pubsweet/ui-toolkit'

Modal.setAppElement('#root')
Modal.defaultStyles.overlay.backgroundColor = 'rgba(0,0,0,0.8)'
Modal.defaultStyles.overlay.zIndex = '1'

const StyledModal = styled(Modal)`
  position: fixed;
  left: 50%;
  top: 50%;
  -webkit-transform: translate(-50%, -50%);
  transform: translate(-50%, -50%);
`

const ModalStyled = styled.div`
  background-color: ${th('colorWhite')};
  color: ${th('colorText')};
  font-family: ${th('fontReading')};
  line-height: ${th('lineHeightBase')};
  border: 1px solid rgba(104, 104, 104, 0.3);
  width: ${props => (props.width ? props.width : '50vw')};
  min-height: ${props => (props.fullSize ? '70vh' : '40vh')};
  overflow: hidden;
  display: flex;
  flex-direction: column;
`

const ModalComponent = ({ children, width, isOpen, fullSize, style }) => (
  <StyledModal isOpen={isOpen} style={style}>
    <ModalStyled fullSize={fullSize} width={width}>
      {children}
    </ModalStyled>
  </StyledModal>
)

ModalComponent.propTypes = {
  /** The contents of the Modal   */
  children: PropTypes.node,
  fullSize: PropTypes.bool,
  isOpen: PropTypes.bool,
  style: PropTypes.element,
  width: PropTypes.string,
}

ModalComponent.defaultProps = {
  children: null,
  fullSize: false,
  isOpen: false,
  style: '',
  width: '90vw',
}

export default ModalComponent
