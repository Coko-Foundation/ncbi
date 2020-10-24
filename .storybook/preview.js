import React from 'react'
import { addDecorator } from '@coko/storybook'
import { ThemeProvider } from 'styled-components'
import { MemoryRouter } from 'react-router-dom'

import theme from '../app/theme'

// export const parameters = {
//   viewMode: 'docs',
// }

addDecorator(storyFn => (
  <ThemeProvider theme={theme}>{storyFn()}</ThemeProvider>
))

addDecorator(storyFn => <MemoryRouter>{storyFn()}</MemoryRouter>)
