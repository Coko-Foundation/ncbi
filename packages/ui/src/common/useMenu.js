import { useContext, useEffect } from 'react'
import MenuContext from '../../../client/app/menuContext'

export default page => {
  const { menu, setMenu } = useContext(MenuContext)
  useEffect(() => {
    setMenu({
      menu: {
        global: menu.menu.global,
        page,
      },
    })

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
