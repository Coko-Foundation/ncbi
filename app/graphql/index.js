import { gql } from '@apollo/client'

export default {
  currentUser: gql`
    {
      currentUser {
        id
        username
        admin
        auth {
          isSysAdmin
          sysAdminFor
          orgAdminFor
        }
      }
    }
  `,
}
