/* eslint-disable react/prop-types */
import React from 'react'
import styled from 'styled-components'
import { rotate360, th } from '@pubsweet/ui-toolkit'

// Courtesy of loading.io/css
const SpinnerAnimation = styled.div`
  display: inline-block;
  height: ${props => (props.size === 'small' ? '34px' : '64px')};
  width: ${props => (props.size === 'small' ? '34px' : '64px')};

  &:after {
    animation: ${rotate360} 1s linear infinite;
    border: 5px solid ${th('colorSecondary')};
    border-color: ${th('colorSecondary')} transparent ${th('colorSecondary')}
      transparent;
    border-radius: 50%;
    content: ' ';
    display: block;
    height: ${props => (props.size === 'small' ? '16px' : '46px')};
    margin: 1px;
    width: ${props => (props.size === 'small' ? '16px' : '46px')};
  }
`

const LoadingPage = styled.div`
  align-items: center;
  display: flex;
  height: 100%;
  justify-content: center;
  padding-bottom: calc(${th('gridUnit')} * 2);
`
const Container = styled.div`
  align-items: center;
  justify-content: center;
  display: flex;
  color: ${th('colorSecondary')};
`

const Spinner = ({ size, text }) =>
  size === 'small' ? (
    <Container>
      <SpinnerAnimation size={size} />
      {text}
    </Container>
  ) : (
    <LoadingPage>
      <SpinnerAnimation />
    </LoadingPage>
  )
export default Spinner
