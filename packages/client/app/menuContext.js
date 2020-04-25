/* eslint-disable react/prop-types */
import React from 'react'

const MenuContext = React.createContext({
  menu: {
    global: [],
    page: [],
  },
  pushRightAfter: 0,
  setMenu: () => {},
  setPushRightAfter: () => {},
})

const { Provider, Consumer } = MenuContext

export { Consumer as MenuConsumer, Provider as MenuProvider }

export default MenuContext
