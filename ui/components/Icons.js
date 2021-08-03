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
      Admin Icon
 */

export const LetterIcon = styled.div`
  background: ${props => props.background || th('colorArchive')};
  border-radius: 50%;
  color: ${props => props.color || 'white'};
  display: inline-block;
  height: 23px;
  margin-right: 8px;
  position: relative;
  text-align: center;
  width: 23px;

  span {
    padding: 0;
  }
`

export const CircleIcon = styled.div`
  background-color: ${props =>
    props.fill ? props.background : 'rgba(0, 0, 0, 0)'};
  border: calc(${th('gridUnit')} / 2) solid
    ${props => props.background || th('colorArchive')};
  border-radius: 50%;
  display: inline-block;
  height: 23px;
  /* margin-left: ${th('gridUnit')}; */
  margin-right: ${th('gridUnit')};
  width: 23px;

  span {
    padding: 0;
  }
`

export const WarningIcon = styled.span`
  border-bottom: 20px solid ${props => props.background || th('colorWarning')};
  border-left: 12px solid transparent;
  border-right: 12px solid transparent;
  display: inline-block;
  height: 0;
  margin-right: 8px;
  position: relative;
  width: 0;

  &::after {
    align-content: center;
    color: ${props => props.color || 'black'};
    content: '!';
    display: flex;
    font-size: 18px;
    justify-content: center;
    margin-top: 1px;
    position: absolute;
    right: -3px;
  }

  @-moz-document url-prefix() {
    &::after {
      margin-top: -1px;
    }
  }
`

export const QueryIcon = styled.span`
  border-bottom: 20px solid ${props => props.background || th('colorWarning')};
  border-left: 12px solid transparent;
  border-right: 12px solid transparent;
  display: inline-block;
  height: 0;
  margin-right: 8px;
  position: relative;
  width: 0;

  &::after {
    align-content: center;
    color: ${props => props.color || 'black'};
    content: '?';
    display: flex;
    font-size: 17px;
    justify-content: center;
    /* margin-top: 1px; */
    position: absolute;
    right: -3px;
  }

  @-moz-document url-prefix() {
    &::after {
      margin-top: -1px;
    }
  }
`

export const ErrorIcon = styled.div`
  background: ${props => props.background || th('colorError')};
  border-radius: 50%;
  display: inline-block;
  height: 20px;
  margin-right: 8px;
  position: relative;
  width: 20px;

  &::after {
    align-content: center;
    color: ${props => props.color || 'white'};
    content: '! ';
    display: flex;
    font-size: 16px;
    justify-content: center;
  }

  @-moz-document url-prefix() {
    &::after {
      margin-top: -1px;
    }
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

export const NewVersionIcon = () => (
  <LetterIcon background={th('colorReview')}>N</LetterIcon>
)

export const TechnicalReviewIcon = () => (
  <LetterIcon background={th('colorReview')}>T</LetterIcon>
)

export const PublishedIcon = () => (
  <LetterIcon background={th('colorApprove')}> </LetterIcon>
)
export const PublishingIcon = () => (
  <LetterIcon background={th('colorApprove')}>
    <Icon color="#fff" size={2} style={{ marginTop: '3px' }}>
      refresh-ccw
    </Icon>
  </LetterIcon>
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

export const DeleteIcon = styled(Icon)`
  background: #b80d40;
  border-radius: 8px;
  cursor: pointer;
`

export const AdminIcon = ({ className }) => (
  <LetterIcon background="#0071BC" className={className}>
    <Icon color="#fff" size={2} style={{ marginTop: '3px' }}>
      check
    </Icon>
  </LetterIcon>
)
