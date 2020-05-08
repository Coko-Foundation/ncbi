/* eslint-disable react/prop-types */
import React from 'react'
import styled from 'styled-components'
import { Icon } from '@pubsweet/ui'
import { th } from '@pubsweet/ui-toolkit'

const UiModalMenu = styled.a`
  font-family: ${th('fontInterface')};
  font-size: ${th('fontSizeBase')};
  height: 20px;
  background: #eeeeee;
  max-width: 100%;
  display: flex;
  /* justify-content: space-between; */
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
`

const Right = styled.div`
  display: flex;
  align-items: center;
  height: 100%;
  justify-content: flex-end;
`
const User = styled.span`
  color: ${th('colorPrimary')};
  display: inline-flex;
  max-width: 200px;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  cursor: pointer;
`

const ModalMenu = ({ prev, current, next }) => (
  <UiModalMenu>
    <Part align="left">
      {prev ? (
        <Center>
          <Icon>arrow-left</Icon>
          {/* Prev: <User>{prev}</User> */}
          {/* Prev:{' '} */}
          <a href="#" onClick={prev}>
            Prev
          </a>
        </Center>
      ) : (
        ''
      )}
    </Part>
    <Part align="center">{current}</Part>
    <Part align="right">
      {next ? (
        <Right>
          {/* Next: <User>{next}</User> */}
          {/* Next:{' '} */}
          <a href="#" onClick={next}>
            Next
          </a>
          <Icon>arrow-right</Icon>
        </Right>
      ) : (
        ''
      )}
    </Part>
  </UiModalMenu>
)

export default ModalMenu
