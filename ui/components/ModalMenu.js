/* eslint-disable react/prop-types */
import React from 'react'
import styled from 'styled-components'
import { Icon } from '@pubsweet/ui'
import { th } from '@pubsweet/ui-toolkit'

const UiModalMenu = styled.a`
  font-family: ${th('fontInterface')};
  font-size: ${th('fontSizeBase')};
  height: 25px;
  background: #eeeeee;
  max-width: 100%;
  display: flex;
  padding: 2px 8px;
  align-items: center;
`
const Part = styled.div`
  width: 33%;
  text-align: ${props => props.align};
  align-items: center;
`
const Center = styled.div`
  display: flex;
  align-items: center;
  height: 100%;
  cursor: pointer;
`

const Right = styled.div`
  display: flex;
  align-items: center;
  height: 100%;
  justify-content: flex-end;
  cursor: pointer;
`

const ModalMenu = ({ prev, prevUser, current, next, nextUser }) => (
  <UiModalMenu>
    <Part align="left">
      {prev ? (
        <Center onClick={prev}>
          <Icon>chevron-left</Icon>
          <span>Previous: {prevUser}</span>
        </Center>
      ) : (
        ''
      )}
    </Part>
    <Part align="center">{current}</Part>
    <Part align="right">
      {next ? (
        <Right onClick={next}>
          <span>Next: {nextUser}</span>
          <Icon>chevron-right</Icon>
        </Right>
      ) : (
        ''
      )}
    </Part>
  </UiModalMenu>
)

export default ModalMenu
