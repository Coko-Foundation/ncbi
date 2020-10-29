import React from 'react'
import styled from 'styled-components'
import { Icon } from '@pubsweet/ui'
import { th } from '@pubsweet/ui-toolkit'

/* List of icons :
      Warning Icon
      Query Icon
      Error Icon
      Approve Icon
      Review Icon
      Revise Icon
      Preview Icon
      Technical Review Icon
      Published Icon
      Ready To Publish Icon
      Archived Icon
      In Production Icon
      New Ftp Icon
      Lock
 */
export const LetterIcon = styled.div`
  width: 23px;
  height: 23px;
  background: ${props => props.background || th('colorArchive')};
  border-radius: 50%;
  position: relative;
  display: inline-block;
  margin-right: 8px;
  color: ${props => props.color || 'white'};
  text-align: center;
  span {
    padding: 0;
  }
`
export const CircleIcon = styled.div`
  width: 23px;
  height: 23px;
  border-radius: 50%;
  display: inline-block;
  margin-right: ${th('gridUnit')};
  margin-left: ${th('gridUnit')};
  border: calc(${th('gridUnit')} / 2) solid
    ${props => props.background || th('colorArchive')};
  background-color: ${props =>
    props.fill ? props.background : 'rgba(0, 0, 0, 0)'};
  span {
    padding: 0;
  }
`
export const WarningIcon = styled.span`
  width: 0;
  height: 0;
  border-left: 12px solid transparent;
  border-right: 12px solid transparent;
  border-bottom: 20px solid ${props => props.background || th('colorWarning')};
  position: relative;
  display: inline-block;
  margin-right: 8px;
  &::after {
    content: '!';
    position: absolute;
    left: -4px;
    color: ${props => props.color || 'black'};
    font-weight: bold;
  }
`
export const QueryIcon = styled.span`
  width: 0;
  height: 0;
  border-left: 12px solid transparent;
  border-right: 12px solid transparent;
  border-bottom: 20px solid ${props => props.background || th('colorWarning')};
  position: relative;
  display: inline-block;
  margin-right: 8px;
  &::after {
    content: '?';
    position: absolute;
    right: -3px;
    color: ${props => props.color || 'black'};
    font-size: 12px;
    font-weight: bold;
  }
`
export const ErrorIcon = styled.div`
  width: 20px;
  height: 20px;
  background: ${props => props.background || th('colorError')};
  border-radius: 50%;
  position: relative;
  display: inline-block;
  margin-right: 8px;
  &::after {
    content: '! ';
    position: absolute;
    color: ${props => props.color || 'white'};
    left: 6px;
    top: -2px;
    font-size: 19px;
  }
`
export const ApproveIcon = () => (
  <LetterIcon background={th('colorApprove')}>
    <Icon color="#fff" size={3}>
      check
    </Icon>
  </LetterIcon>
)
export const ReviewIcon = () => (
  <LetterIcon background={th('colorReview')}>R</LetterIcon>
)
export const ReviseIcon = () => (
  <LetterIcon background={th('colorRevise')}>X</LetterIcon>
)
export const PreviewIcon = () => (
  <LetterIcon background={th('colorReview')}>P</LetterIcon>
)
export const TechnicalReviewIcon = () => (
  <LetterIcon background={th('colorReview')}>T</LetterIcon>
)
export const PublishedIcon = () => (
  <LetterIcon background={th('colorApprove')}> </LetterIcon>
)

export const ReadyToPublishIcon = () => (
  <CircleIcon background={th('colorApprove')} />
)

export const ArchivedIcon = () => (
  <CircleIcon background={th('colorArchive')} fill />
)

export const InProductionIcon = () => (
  <CircleIcon background={th('colorReview')} fill />
)

export const NewFtpIcon = () => (
  <LetterIcon background={th('colorReview')}>F</LetterIcon>
)

export const LockIcon = () => (
  <Icon color="#9d9d9d" size={2}>
    lock
  </Icon>
)

export const UnLockIcon = () => (
  <Icon color="#212121" size={2}>
    unlock
  </Icon>
)

export const ConvertingIcon = () => (
  <LetterIcon background="#0071BC">
    <Icon color="#fff" size={2} style={{ marginTop: '3px' }}>
      refresh-ccw
    </Icon>
  </LetterIcon>
)
