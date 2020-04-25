import { useContext, useEffect } from 'react'
import MenuContext from '../../../client/app/menuContext'

export default ({ pushRightAfter, page }) => {
  const { menu, setMenu, setPushRightAfter } = useContext(MenuContext)
  useEffect(() => {
    setMenu({
      menu: {
        global: menu.menu.global,
        page: page || [],
      },
    })
    setPushRightAfter(pushRightAfter || 1)
    return () => {
      setMenu({
        menu: {
          global: menu.menu.global,
          page: [],
        },
      })
    }
  }, [])
}
