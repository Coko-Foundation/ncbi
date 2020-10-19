import styled from 'styled-components'
import { IconButton as uiIconButton, Icon } from '@pubsweet/ui'
import Modal from 'react-modal'
import { th } from '@pubsweet/ui-toolkit'
import { Button, ModalBody as uiModalBody } from '../../components'

export const Root = styled.div`
  font-family: ${th('fontReading')};
`
export const PapperIcon = styled(Icon)`
  margin: ${th('gridUnit')};
  background: #eee;
  color: ${th('colorArchive')};
`
export const ModalBody = styled(uiModalBody)`
  margin-bottom: 0 !important;
  max-width: 700px;
  height: inherit;
  max-height: calc(100vh - 170px) !important;
  font-family: ${th('fontReading')};
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  overflow-y: auto !important;
  padding-right: 0;
  box-shadow: -15px 0px calc(${th('gridUnit')}*3) 0px rgba(33, 33, 33, 0.15);
`
export const FeedBackItemsContainer = styled.div`
  display: flex;
  flex-direction: column;
  overflow-y: auto !important;
`

export const StyledModal = styled(Modal)`
  > div {
    width: 100%;
    height: 100%;
  }
  border: 1px solid #eee;
  position: fixed;
  top: 143px;
  right: 0 !important;
  bottom: 0px !important;
  min-width: 35%;
`
export const FeedBack = styled.div`
  display: flex;
  flex-direction: column;
  margin-bottom: ${th('gridUnit')};
  color: ${th('colorText')};
  font-family: ${th('fontReading')};
  font-size: ${th('fontSizeBase')};
  line-height: calc(${th('gridUnit')}*3);
  align-items: start;
  div {
    word-break: break-all;
  }
`
export const FeedBackOptions = styled.div`
  display: flex;
  flex-direction: column;
  margin-bottom: ${th('gridUnit')};
  color: ${th('colorText')};
  font-family: ${th('fontReading')};
  font-size: ${th('fontSizeBase')};
  line-height: calc(${th('gridUnit')}*3);
  margin-top: ${th('gridUnit')};
  margin-right: ${th('gridUnit')};
`
export const ChatContainer = styled.div`
  border-top: calc(${th('gridUnit')} / 4) solid #eee;
  display: flex;
  justify-content: space-between;
  width: 100%;
  margin-bottom: ${th('gridUnit')};
`

export const Container = styled.div`
  display: flex;
  justify-content: space-between;
  width: 100%;
`
export const ContainerRight = styled.div`
  display: flex;
  flex-direction: row-reverse;
  justify-content: end;
  margin-top: 5px;
  margin-bottom: -${th('gridUnit')};
  max-width: 100%;
  padding-right: calc(${th('gridUnit')}*3);
`

export const Author = styled.div`
  font-weight: 700;
  width: 50%;
`
export const Date = styled.div`
  width: 50%;
  display: flex;
  justify-content: flex-end;
  margin-right: ${th('gridUnit')};
`

export const Type = styled.div`
  width: 100%;
  color: ${props => props.color};
`
export const File = styled.div`
  width: 100%;
  text-decoration: underline;
  display: flex;
  color: #686868;
`
export const Label = styled.label`
  display: flex;
  color: ${th('colorText')};
  cursor: pointer;
`

export const Action = styled.div`
  width: 100%;
  text-align: center;
  border-bottom: 1px solid ${th('colorPrimary')};
  line-height: 0.1em;
  margin: ${th('gridUnit')} 0 calc(${th('gridUnit')}*4);
  span {
    font-weight: 600;
    background: ${th('colorGreyLight')} !important;
    color: ${th('colorPrimary')};
    padding: ${th('gridUnit')};
  }
`
export const VerticalContainer = styled.div`
  display: flex;
  flex-direction: column;
  flex-grow: 1;
  margin-top: ${th('gridUnit')};
  justify-content: space-between;
  position: relative;

  .mentions--multiLine .mentions__control {
    font-size: 14pt;
  }
  .mentions--multiLine .mentions__highlighter {
    border: 1px solid transparent;
    padding: ${th('gridUnit')};
    padding-bottom: 40px !important;
    outline: 0;
    height: 160px !important;
    max-height: 160px !important;
    overflow: auto !important;
    text-rendering: geometricPrecision;
    line-height: calc(${th('gridUnit')}*3);
  }
  textarea {
    height: 160px;
    max-height: 160px !important;
    overflow: auto !important;
    padding-bottom: 40px !important;
    border-radius: ${th('borderRadius')};
    resize: none;
  }
  .mentions--multiLine .mentions__input {
    border: 1px solid silver;
    padding: ${th('gridUnit')};
    outline: 0;
    text-rendering: geometricPrecision;
    height: 160px !important;
    max-height: 160px !important;
    /* max-width: 500px; */
    overflow: auto !important;
    line-height: calc(${th('gridUnit')}*3);
  }

  .mentions__suggestions__list {
    background-color: white;
    border: 1px solid rgba(0, 0, 0, 0.15);
    font-size: 10pt;
  }

  .mentions__suggestions__item {
    padding: 5px 15px;
    border-bottom: 1px solid rgba(0, 0, 0, 0.15);
  }

  .mentions__suggestions__item--focused {
    background-color: #cee4e5;
  }

  .mentions__mention {
    position: relative;
    z-index: 1;
    color: blue;
    text-shadow: 1px 1px 1px white, 1px -1px 1px white, -1px 1px 1px white,
      -1px -1px 1px white;
    text-decoration: underline;
    pointer-events: none;
  }
`

export const ButtonsContainer = styled.div`
  bottom: ${th('gridUnit')};
  width: 100%;
  display: flex;
  position: absolute;
  right: 4;
  bottom: ${props =>
    props.hasFileUploaded && !props.hideFiles ? '30px' : ' 4px'};
  width: 100%;
  justify-content: space-between;
  align-content: flex-end;
`
export const SendButton = styled(Button)`
  height: 36px;
  padding: 0 3px;
  margin-right: ${th('gridUnit')};
  border-radius: ${th('borderRadius')};
`
export const Line = styled.div`
  height: 0px;
  border: 1px solid ${th('colorPrimaryDarker')};
  margin-bottom: ${th('gridUnit')};
`
export const IconButton = styled(uiIconButton)`
  padding: 0 8px;
  border-radius: ${th('borderRadius')};
  span {
    padding: 0 2px;
  }
  svg {
    max-width: 20px;
    min-width: 15px;
  }
`
export const InputWrapper = styled.div`
  display: ${props => (props.hidden ? 'none' : 'flex')};
  align-items: flex-start;
  margin-bottom: calc(${th('gridUnit')} / 2);
  label {
    padding: 10px;
    color: ${th('colorText')};
    width: 55%;
  }
  > div {
    width: 45%;
  }
`

export const ColumnWraper = styled.div`
  display: flex;
  flex-wrap: nowrap;
  padding: ${th('gridUnit')};
`
export const Column = styled.div`
  flex-grow: 1;
  flex-shrink: 1;
  padding-right: calc(${th('gridUnit')} * 5);
  display: inline-block;
`
export const Line = styled.div`
  height: 0px;
  border: 1px solid ${th('colorPrimaryDarker')};
  margin-bottom: ${th('gridUnit')};
`
export const IconButton = styled(uiIconButton)`
  padding: 0 8px;
  border-radius: ${th('borderRadius')};
  span {
    padding: 0 2px;
  }
  svg {
    max-width: 20px;
    min-width: 15px;
  }
`
export const InputWrapper = styled.div`
  display: ${props => (props.hidden ? 'none' : 'flex')};
  align-items: flex-start;
  margin-bottom: calc(${th('gridUnit')} / 2);
  label {
    padding: 10px;
    color: ${th('colorText')};
    width: 55%;
  }
  > div {
    width: 45%;
  }
`

export const ColumnWraper = styled.div`
  display: flex;
  flex-wrap: nowrap;
  padding: ${th('gridUnit')};
`
export const Column = styled.div`
  flex-grow: 1;
  flex-shrink: 1;
  padding-right: calc(${th('gridUnit')} * 5);
  display: inline-block;
`
export const Line = styled.div`
  height: 0px;
  border: 1px solid ${th('colorPrimaryDarker')};
  margin-bottom: ${th('gridUnit')};
`
export const IconButton = styled(uiIconButton)`
  padding: 0 8px;
  border-radius: ${th('borderRadius')};
  span {
    padding: 0 2px;
  }
  svg {
    max-width: 20px;
    min-width: 15px;
  }
`
export const InputWrapper = styled.div`
  display: ${props => (props.hidden ? 'none' : 'flex')};
  align-items: flex-start;
  margin-bottom: calc(${th('gridUnit')} / 2);
  label {
    padding: 10px;
    color: ${th('colorText')};
    width: 55%;
  }
  > div {
    width: 45%;
  }
`

export const ColumnWraper = styled.div`
  display: flex;
  flex-wrap: nowrap;
  padding: ${th('gridUnit')};
`
export const Column = styled.div`
  flex-grow: 1;
  flex-shrink: 1;
  padding-right: calc(${th('gridUnit')} * 5);
  display: inline-block;
`
