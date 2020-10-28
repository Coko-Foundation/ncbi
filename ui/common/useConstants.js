import { useContext } from 'react'
import ConstantsContext from '../../app/constantsContext'

const UseConstant = prop => {
  const { s } = useContext(ConstantsContext)
  return s(prop)
}

export default UseConstant
