import React from 'react'
import styled from 'styled-components'
import PropTypes from 'prop-types'
import { Icon as UIIcon } from '@pubsweet/ui'
import { th } from '@pubsweet/ui-toolkit'

const ModalHeaderStyled = styled.div`
  font-family: ${th('fontReading')};
  line-height: ${th('lineHeightBase')};
  color: ${th('colorText')};
  padding: ${th('gridUnit')};
  border-bottom: 1px solid #eee;
  display: flex;
  align-items: flex-start;
`
const Title = styled.div`
  padding: ${th('gridUnit')};

  flex-grow: 1;
  font-family: ${th('fontReading')};

  font-size: ${th('fontSizeHeading4')};
  line-height: ${th('lineHeightBase')};
`
const CloseModal = styled.div`
  flex-grow: 0;
  font-family: ${th('fontReading')};
`
const Icon = styled(UIIcon)`
  height: 30px;
  width: 30px;
  float: right;
  justify-content: flex-end;
  cursor: pointer;
`

const ModalHeader = ({ children, hideModal, minimize }) => (
  <ModalHeaderStyled>
    <Title> {children}</Title>
    <CloseModal>
      <Icon color="#c1c1c1" onClick={hideModal} data-test-id="close-modal">
        x-square
      </Icon>
      {minimize && (
        <Icon color="#c1c1c1" onClick={hideModal}>
          minimize
        </Icon>
      )}
    </CloseModal>
  </ModalHeaderStyled>
)

ModalHeader.propTypes = {
  /** The contents of the ModalHeader   */
  children: PropTypes.node,

  /** The function to close the modal  */
  hideModal: PropTypes.func.isRequired,

  /* Minimize Icon Boolean */
  minimize: PropTypes.bool,
}

ModalHeader.defaultProps = {
  children: null,
  minimize: false,
}

export default ModalHeader
