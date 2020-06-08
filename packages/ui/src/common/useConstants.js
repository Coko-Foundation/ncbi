import { useContext } from 'react'
import ConstantsContext from '../../../client/app/constantsContext'

const UseConstant = prop => {
  const { s } = useContext(ConstantsContext)
  return s(prop)
}

export default UseConstant
