/* eslint-disable sort-keys */
import { css } from 'styled-components'
import { merge } from 'lodash'

import cokoTheme from '@pubsweet/coko-theme'
import { th } from '@pubsweet/ui-toolkit'
import 'typeface-source-sans-pro'

const activeTab = css`
  border: 1px solid ${th('colorPrimary')};
  border-bottom: none;
  background: #fff;
  font-weight: bold;
`
const Tabs = css`
  border-bottom: 1px solid ${th('colorPrimary')};

  ${cokoTheme.cssOverrides.ui.Tabs};
`
const TabContainer = css`
  border-left: none;
  border: 5px solid grey;

  ${cokoTheme.cssOverrides.ui.TabContainer};
`

const Tab = css`
  border-left: none;
  border: none;
  background: #eee;
  margin: 5px;
  color: ${th('colorText')};
  cursor: pointer;
  transition: all 0.1s ease-in;
  /* stylelint-disable-next-line order/properties-alphabetical-order, order/order */
  ${props => props.active && activeTab}

  ${cokoTheme.cssOverrides.ui.Tab};
`
const readOnly = css`
  background: ${th('colorBackgroundHue')};
  cursor: not-allowed;
`

const TextField = css`
  line-height: ${th('lineHeightBase')};
  margin-bottom: calc(${th('gridUnit')} * 2);
  width: ${props => (props.width ? props.width : '100%')};
  border-width: 0px;
  padding: 0 !important;
  input {
    ${props => props.readOnly && readOnly};
    height: calc(${th('gridUnit')} * 4);
    color: ${th('fontColor')};
    border: 2px solid ${th('colorGreyLight')};
    border-radius: 2px;
    border-color: ${props =>
      props.hasError ? '#e31c3d' : th('colorGreyLight')};
  }
  input :focus {
    box-shadow: 0 0 2px ${th('colorPrimary')};
  }
  > label {
    text-align: start;
    font-size: 12pt;
    color: ${th('fontColor')};
    margin-bottom: calc(${th('gridUnit')} / 2);
  }
  ${cokoTheme.cssOverrides.ui.TextField};
`

const Button = css`
  /* stylelint-disable-next-line order/properties-alphabetical-order */
  cursor: pointer;
  border-radius: ${th('borderRadius')};
  line-height: calc(${th('gridUnit')} * 3);
  text-transform: none !important;
  margin: 0 calc(${th('gridUnit')} / 3);
  padding: 0;
  width: ${props => (props.fullWidth ? '100%' : 'auto')};
  <<<<<<<headheight: ${props => (props.submit ? '40px' : '')};
  =======height: ${props => (props.submit ? '40px' : 'auto')};

  >>>>>>>4cd126cefc4de61e30709f128df1ab3aaff7c97e span {
    text-transform: none !important;
  }
  &:hover {
    color: ${props => props.color || '#ffffff'};
  }
  &:focus {
    color: ${props => props.color || '#ffffff'};
  }
  ${cokoTheme.cssOverrides.ui.Button};
`
const Accordion = css`
  > div > span {
    color: ${th('colorPrimaryDarker')};
    text-transform: capitalize;
    font-weight: 500;
    font-style: normal;
  }
`

// this cant get the styles from here
const IconButton = css`
  padding-right: ${th('gridUnit')};

  span {
    text-transform: none;
    max-width: 20px !important;
  }
  button {
    text-transform: none;
  }
  svg {
    max-width: 20px !important;
    min-width: 15px;
  }
  ${cokoTheme.cssOverrides.ui.IconButton};
`

const Options = css`
  position: absolute;
  bottom: 45px;
  left: 0;
  right: 0;
`

const edits = {
  fontDefault: 'Source Sans Pro',
  colorText: '#212121',
  borderRadius: '2px',
  buttonBorderColor: '#ffffff',
  colorApprove: '#578000',
  colorPrimary: '#205493',
  colorSecondary: '#5792D8',
  colorGreyDark: '#BDBDBD',
  borderColor: '#aeb0b5',
  colorErrorLight: '#B40422',

  // colors for statuses
  colorRevise: '#FDB81E',
  colorReview: '#5792D8',
  colorError: '#E31C3D',
  colorWarning: '#FDB81E',
  colorArchive: '#BEBEBE',
  // -end- colors for statuses
  fontColor: '#212121',
  colorRedPrimary: '#E31C3D',
  menuItemHeight: '32px',
  navColor: '#eeeeee',
  fontInterface: "'Source Sans Pro'",
  colorPrimaryDark: '#212121',
  colorPrimaryDarker: '#205493;',
  colorWhite: '#ffffff;',
  colorGrey: '#aeb0B5;',
  colorGreyLight: '#aeb0b5;',
  cssOverrides: {
    ui: {
      Accordion,
      IconButton,
      Button,
      Tabs,
      Tab,
      TabContainer,
      TextField,
      Menu: {
        Options,
      },
    },
  },
  Modal: { defaultStyles: { overlay: { backgroundColor: 'rgba(0,0,0,0.8)' } } },
}

const editedTheme = merge(cokoTheme, edits)
export default editedTheme
