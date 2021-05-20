import React from 'react'
import Modal from 'react-modal'
import styled from 'styled-components'
import PropTypes from 'prop-types'
import { th } from '@pubsweet/ui-toolkit'

Modal.setAppElement('#root')
Modal.defaultStyles.overlay.backgroundColor = 'rgba(0,0,0,0.8)'
Modal.defaultStyles.overlay.zIndex = '1'

const StyledModal = styled(Modal)`
  left: 50%;
  position: fixed;
  top: 50%;
  transform: translate(-50%, -50%);
`

const ModalStyled = styled.div`
  background-color: ${th('colorWhite')};
  border: 1px solid rgba(104, 104, 104, 0.3);
  color: ${th('colorText')};
  display: flex;
  flex-direction: column;
  font-family: ${th('fontInterface')};
  line-height: ${th('lineHeightBase')};
  min-height: ${props => (props.fullSize ? '70vh' : '40vh')};
  overflow: hidden;
  width: ${props => (props.width ? props.width : '50vw')};
`

const ModalComponent = ({ children, width, isOpen, fullSize, style }) => (
  <StyledModal isOpen={isOpen} style={style || {}}>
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
  style: PropTypes.string,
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
