/* eslint-disable dot-notation */
/* eslint-disable react/prop-types */

import { createContext } from 'react'
import * as constants from '../config/constants.json'

const ConstantsContext = createContext({
  constants,
  s: str => {
    console.log('str', str)
    return constants
  },
})

const { Provider, Consumer } = ConstantsContext

export { Consumer as ConstantsConsumer, Provider as ConstantsProvider }

export default ConstantsContext
