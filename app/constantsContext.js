/* eslint-disable react/no-unused-state */
/* eslint-disable react/prop-types */
import React from 'react'
import _ from 'lodash'
import * as constants from '../config/constants.json'

const ConstantsContext = React.createContext({
  constants,
  s: str => _.get(constants.default, str),
})

const { Provider, Consumer } = ConstantsContext

export { Consumer as ConstantsConsumer, Provider as ConstantsProvider }

export default ConstantsContext
