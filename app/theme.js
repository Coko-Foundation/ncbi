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
    color: ${th('colorText')};
    height: 34px;

    ${props => props.readOnly && readOnly};
  }

  input :focus {
    border: 1px solid ${th('colorBorder')};
    box-shadow: 0 0 1px ${th('colorPrimary')};
    outline: none;
  }

  > label {
    color: ${th('colorText')};
    font-size: 12pt;
    margin-bottom: calc(${th('gridUnit')} / 2);
    text-align: start;
  }

  /* stylelint-disable-next-line order/properties-alphabetical-order */
  ${cokoTheme.cssOverrides.ui.TextField}
`

const Link = css`
  min-width: 0;
  text-transform: none;
`

const TextArea = css`
  margin-bottom: calc(${th('gridUnit')} * 2);

  > label {
    color: ${th('colorText')};
    font-size: 12pt;
    margin-bottom: calc(${th('gridUnit')} / 2);
    text-align: start;
  }
  ${cokoTheme.cssOverrides.ui.TextArea};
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

const StepTitle = css`
  color: ${props => (props.isCurrent ? ' #205493' : '#000')};
  font-size: 18px;
  width: 180px;
`

const Bullet = css`
  background-color: #205493;
`

const edits = {
  fontDefault: 'Source Sans Pro',
  fontInterface: "'Source Sans Pro'",
  lineHeightBase: '24px',

  borderRadius: '2px',

  menuItemHeight: '32px',

  buttonBorderColor: '#ffffff',
  bottomBorderColor: '#C4C4C4',

  navColor: '#eeeeee',

  colorApprove: '#578000',
  colorBorder: '#aeb0b5',
  colorDisabled: '#BDBDBD',
  colorErrorLight: '#B40422',
  colorInnerBorder: '#D9D9DA',
  colorPrimary: '#205493',
  colorPrimaryDark: '#212121',
  colorPrimaryDarker: '#205493',
  colorRedPrimary: '#E31C3D',
  colorSecondary: '#5792D8',
  colorSuccess: '#2E8540',
  colorText: '#212121',
  colorTextPlaceholder: '#E7E7E7',
  colorWhite: '#ffffff;',

  // colors for statuses
  colorRevise: '#FDB81E',
  colorReview: '#5792D8',
  colorError: '#E31C3D',
  colorWarning: '#FDB81E',
  colorArchive: '#BEBEBE',
  // -end- colors for statuses

  cssOverrides: {
    ui: {
      Accordion,
      Action,
      Tabs,
      Tab,
      TabContainer,
      TextField,
      TextArea,
      Link,
      Steps: { Bullet, StepTitle },
      Menu: {
        Options,
      },
    },
  },

  Modal: {
    defaultStyles: {
      overlay: {
        backgroundColor: 'rgba(0,0,0,0.8)',
      },
    },
  },
}

const editedTheme = merge(cokoTheme, edits)

export default editedTheme
