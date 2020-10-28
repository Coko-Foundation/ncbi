/* eslint-disable no-debugger */
/* eslint-disable no-param-reassign */
import 'regenerator-runtime/runtime'
import React from 'react'
import ReactDOM from 'react-dom'
import { hot } from 'react-hot-loader'
import { Root } from 'pubsweet-client'
import { createBrowserHistory } from 'history'
import theme from './theme'

import routes from './routes'

const history = createBrowserHistory()

const rootEl = document.getElementById('root')

ReactDOM.render(
  <Root
    history={history}
    // makeApolloConfig={config => {
    //   config.cacheRedirects = {
    //     Query: {
    //       getBook: (_, args, { getCacheKey }) =>
    //         getCacheKey({ __typename: 'Book', id: args.id }),
    //       divisions: (_, args, { getCacheKey }) => {
    //         console.log(args)
    //         debugger
    //       },
    //     },
    //   }
    //   return config
    // }}
    routes={routes}
    theme={theme}
  />,
  rootEl,
)

export default hot(module)(Root)
