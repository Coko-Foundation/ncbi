import { useContext, useEffect, useReducer } from 'react'
import MenuContext from '../../../client/app/menuContext'

const reducer = (state, action) => {
  switch (action.type) {
    case 'update':
      return {
        page: action.payload.page,
        pushRightAfter: action.payload.pushRightAfter || 5,
      }
    case 'reset':
      return { page: [] }
    default:
      return { page: state.page }
  }
}

export default (props = {}) => {
  const { menu, setMenu } = useContext(MenuContext)

  const [state, dispatch] = useReducer(reducer)

  const defaultPage = props.page ? props.page : []

  const defaultPushRightAfter = props.pushRightAfter ? props.pushRightAfter : 2

  useEffect(() => {
    setMenu({
      menu: {
        global: menu.menu.global,
        page: state ? state.page : defaultPage,
        pushRightAfter: state ? state.pushRightAfter : defaultPushRightAfter,
      },
    })
  }, [state])

  return dispatch
}
