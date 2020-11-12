import React from 'react'
import styled from 'styled-components'
import PropTypes from 'prop-types'
import { Icon as UIIcon } from '@pubsweet/ui'
import { th } from '@pubsweet/ui-toolkit'

const ModalHeaderStyled = styled.div`
  font-family: 'Source Sans Pro';
  font-weight: 600;
  font-size: 12pt;
  line-height: ${th('lineHeightBase')};
  color: ${th('colorText')};
  padding: ${th('gridUnit')};
  border-bottom: 1px solid rgba(104, 104, 104, 0.3);
  display: flex;
  align-items: center;
`
const Title = styled.div`
  padding: ${th('gridUnit')};
  flex-grow: 1;
  line-height: ${th('lineHeightBase')};
`
const CloseModal = styled.div`
  flex-grow: 0;
`
const Icon = styled(UIIcon)`
  height: 30px;
  width: 30px;
  float: right;
  justify-content: flex-end;
  cursor: pointer;
  > svg {
    stroke-width: 1px;
  }
`

const ModalHeader = ({ children, hideModal, minimize }) => (
  <ModalHeaderStyled>
    <Title> {children}</Title>
    <CloseModal>
      <Icon color="#686868" data-test-id="close-modal" onClick={hideModal}>
        x-circle
      </Icon>
      {minimize && (
        <Icon color="#686868" onClick={hideModal}>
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
