/* stylelint-disable declaration-no-important */

import { css } from 'styled-components'
import { merge } from 'lodash'

import { theme as cokoTheme } from '@coko/client'
import { th, grid } from '@pubsweet/ui-toolkit'
import '@fontsource/source-sans-pro'

const activeTab = css`
  background: #fff;
  border: 1px solid ${th('colorPrimary')};
  border-bottom: none;
  font-weight: bold;
`

const Tabs = css`
  border-bottom: 1px solid ${th('colorPrimary')};

  ${cokoTheme.cssOverrides.ui.Tabs};
`

const TabContainer = css`
  border: 5px solid grey;
  border-left: none;

  ${cokoTheme.cssOverrides.ui.TabContainer};
`

const Tab = css`
  background: #eee;
  border: none;
  border-left: none;
  color: ${th('colorText')};
  cursor: pointer;
  margin: 5px;
  transition: all 0.1s ease-in;

  /* stylelint-disable-next-line order/properties-alphabetical-order */
  ${props => props.active && activeTab}

  ${cokoTheme.cssOverrides.ui.Tab};
`

const readOnly = css`
  background: ${th('colorBackgroundHue')};
  cursor: not-allowed;
`

const TextField = css`
  border-width: 0px !important;
  line-height: ${th('lineHeightBase')};
  margin-bottom: calc(${th('gridUnit')} * 2);
  padding: 0 !important;
  width: ${props => (props.width ? props.width : '100%')};

  input {
    border-radius: ${th('borderRadius')};
    border-style: solid !important;
    border-width: 1px;
    color: ${th('fontColor')};
    height: calc(${th('gridUnit')} * 4);

    ${props => props.readOnly && readOnly};
  }

  input :focus {
    border: 1px solid ${th('borderColor')};
    box-shadow: 0 0 1px ${th('colorPrimary')};
    outline: none;
  }

  > label {
    color: ${th('fontColor')};
    font-size: 12pt;
    margin-bottom: calc(${th('gridUnit')} / 2);
    text-align: start;
  }

  /* stylelint-disable-next-line order/properties-alphabetical-order */
  ${cokoTheme.cssOverrides.ui.TextField}
`

const Button = css`
  border-radius: ${th('borderRadius')};
  cursor: pointer;
  height: ${props => (props.submit ? '40px' : 'auto')};
  line-height: calc(${th('gridUnit')} * 3);
  margin: 0 calc(${th('gridUnit')} / 3);
  padding: 0;
  padding-left: ${th('gridUnit')}!important;
  padding-right: ${th('gridUnit')}!important;
  text-transform: none !important;
  width: ${props => (props.fullWidth ? '100%' : 'auto')};

  span {
    text-transform: none !important;
  }

  &:hover {
    color: ${props => props.color};
  }

  &:focus {
    color: ${props => props.color};
  }

  /* stylelint-disable-next-line order/properties-alphabetical-order */
  ${cokoTheme.cssOverrides.ui.Button}
`

// this cant get the styles from here
const IconButton = css`
  padding-right: ${th('gridUnit')};

  span {
    max-width: 20px !important;
    text-transform: none;
  }

  button {
    text-transform: none;
  }

  svg {
    max-width: 20px !important;
    min-width: 15px;
  }

  /* stylelint-disable-next-line order/properties-alphabetical-order */
  ${cokoTheme.cssOverrides.ui.IconButton}
`

const Action = css`
  border: ${th('borderWidth')} ${th('borderStyle')} ${th('colorBackground')};
  border-radius: ${th('borderRadius')};
  color: ${th('colorTextReverse')};
  font-weight: normal;
  line-height: ${grid(3)};
  padding: 3px;
  text-align: center;
  text-decoration: none;
  width: 100%;
  /* stylelint-disable no-descending-specificity */
  :hover,
  :focus,
  :active {
    border: ${th('borderWidth')} ${th('borderStyle')} ${th('colorBackground')};
    color: ${th('colorBackground')};
    text-decoration: none;
  }
`

const Accordion = css`
  > div > span {
    color: ${th('colorPrimaryDarker')};
    font-style: normal;
    font-weight: 500;
    text-transform: capitalize;
  }
`

const Options = css`
  bottom: 45px;
  left: 0;
  position: absolute;
  right: 0;
`

const edits = {
  fontDefault: 'Source Sans Pro',
  colorText: '#212121',
  borderRadius: '2px',
  buttonBorderColor: '#ffffff',
  bottomBorderColor: '#C4C4C4',
  colorApprove: '#578000',
  colorPrimary: '#205493',
  colorSecondary: '#5792D8',
  colorGreyDark: '#BDBDBD',
  borderColor: '#aeb0b5',
  colorErrorLight: '#B40422',
  colorDisabled: '#BDBDBD',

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
  colorGreyLight: '#eeeeee;',
  cssOverrides: {
    ui: {
      Accordion,
      IconButton,
      Action,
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
