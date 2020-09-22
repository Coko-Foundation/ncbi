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

const Button = css`
  /* stylelint-disable-next-line order/properties-alphabetical-order */
  cursor: pointer;
  line-height: calc(${th('gridUnit')} * 3);
  ${cokoTheme.cssOverrides.ui.Button};
`
const IconButton = css`
  svg {
    max-width: 20px;
    min-width: 15px;
  }
  ${cokoTheme.cssOverrides.ui.Button};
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
  colorPrimary: '#205493',
  borderRadius: '2px',
  buttonBorderColor: '#ffffff',
  menuItemHeight: '32px',
  navColor: '#eeeeee',
  colorApprove: '#578000',
  colorGreyLight: '#EEEEEE',
  // colors for statuses
  colorRevise: '#FDB81E',
  colorReview: '#5792D8',
  colorError: '#E31C3D',
  colorWarning: '#FDB81E',
  colorArchive: '#BEBEBE',
  // -end- colors for statuses

  cssOverrides: {
    ui: {
      IconButton,
      Button,
      Tabs,
      Tab,
      TabContainer,
      Menu: {
        Options,
      },
    },
  },
}

const editedTheme = merge(cokoTheme, edits)

export default editedTheme
