/* eslint-disable react/no-unused-state */
/* eslint-disable react/prop-types */
import React, { createContext } from 'react'
import _ from 'lodash'
import * as constants from '../config/constants.json'

const ConstantsContext = createContext({
  constants,
  s: str => _.get(constants.default, str),
})

const { Consumer } = ConstantsContext

class ConstantsProvider extends React.Component {
  constructor(props) {
    super(props)
    this.s = str => _.get(constants.default, str)

    this.state = {
      s: this.s,
    }
  }
  render() {
    return (
      <ConstantsContext.Provider value={this.state}>
        {this.props.children}
      </ConstantsContext.Provider>
    )
  }
}

export { Consumer as ConstantsConsumer, ConstantsProvider }

export default ConstantsContext
