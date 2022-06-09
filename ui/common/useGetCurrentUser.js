import { useContext } from 'react'
import UserContext from '../../app/userContext'

const useGetCurrentUser = () => {
  const { currentUser } = useContext(UserContext)
  return currentUser
}

export default useGetCurrentUser
