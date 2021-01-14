/* eslint-disable sort-keys */
import { gql } from '@apollo/client'

const CREATE_ORGANISATION = gql`
  mutation($input: CreateOrganisationInput!) {
    createOrganisation(input: $input) {
      id
      name
      email
      agreement
    }
  }
`

const UPDATE_ORGANISATION = gql`
  mutation($input: [UpdateOrganisationInput]!) {
    updateOrganisation(input: $input) {
      id
      name
      email
      agreement
    }
  }
`

const GET_ORGANISATION = gql`
  query($id: ID!) {
    getOrganisation(id: $id) {
      id
      name
      email
      agreement
      settings {
        type
        bookCompProcessing {
          xml
          pdf
          word
        }
        bookProcessing {
          xml
          pdf
        }
      }
      teams {
        id
        role
        name
        members {
          status
          user {
            id
            username
          }
        }
      }
    }
  }
`

const CHECKALL_ORGANISATION = gql`
  mutation($input: CheckAllOrganisationInput, $action: Actions!) {
    checkAll(input: $input, action: $action)
  }
`

const GET_ORGANISATIONS = gql`
  query getOrganisations($input: SearchModelInput) {
    getOrganisations(input: $input) {
      metadata {
        total
        skip
        take
      }
      results {
        id
        name
        email
        agreement
        settings {
          type
        }
        teams {
          id
          role
          object {
            objectId
            objectType
          }
          name
        }
      }
    }
  }
`

const DELETE_ORGANISATION = gql`
  mutation($id: [ID]) {
    deleteOrganisation(id: $id)
  }
`

const GET_SYSADMIN_USERS = gql`
  query sysAdmins($status: String) {
    sysAdmins(status: $status) {
      id
      role
      name
      members {
        id
        user {
          username
          givenName
          surname
          id
          status
        }
        status
      }
    }
  }
`

const GET_ORGANISATION_USERS = gql`
  query getOrganisation($input: SearchModelInput, $id: ID!) {
    getOrganisation(input: $input, id: $id) {
      id
      name
      email
      settings {
        type
      }
      teams {
        id
        role
        name
        members {
          id
          user {
            id
          }
          status
          awardeeAffiliation
          awardNumber
        }
      }
      users {
        metadata {
          total
          skip
          take
        }
        results {
          id
          username
          email
          givenName
          surname
          status
          awardeeAffiliation
          awardNumber
          teams {
            id
            role
            name
            members {
              id
              user {
                id
              }
              status
              awardeeAffiliation
              awardNumber
            }
          }
        }
      }
    }
  }
`

const CREATE_USER = gql`
  mutation($input: CokoUserCreateInput) {
    createCokoUser(input: $input) {
      id
      username
      email
      givenName
      surname
    }
  }
`

const UPDATE_USER = gql`
  mutation($id: ID, $input: NcbiUserUpdateInput) {
    updateNcbiUser(id: $id, input: $input) {
      id
      username
      email
      givenName
      surname
    }
  }
`

const VERIFY_USER = gql`
  mutation($id: [ID!]!, $organisationId: ID!) {
    verifyUsers(id: $id, organisationId: $organisationId) {
      id
      username
      email
      givenName
      surname
    }
  }
`

const REJECT_USER = gql`
  mutation($id: [ID!]!, $organisationId: ID!) {
    rejectUsers(id: $id, organisationId: $organisationId) {
      id
      username
      email
      givenName
      surname
    }
  }
`

const UPDATE_MEMBER_TEAMS = gql`
  mutation($id: ID!, $members: [TeamMemberInput]) {
    assignMembersToTeam(id: $id, members: $members) {
      name
    }
  }
`

const CHECKALL_ORGANISATION_USER = gql`
  mutation($input: CheckAllOrganizationUser, $action: Actions!) {
    checkAllOrganizationUsers(input: $input, action: $action)
  }
`

const GET_ALL_USERS = gql`
  query users {
    users {
      id
      username
      email
      givenName
      surname
      status
    }
  }
`

export default {
  CREATE_ORGANISATION,
  GET_ORGANISATION,
  GET_ORGANISATIONS,
  UPDATE_ORGANISATION,
  DELETE_ORGANISATION,
  CHECKALL_ORGANISATION,
  GET_ALL_USERS,
  GET_ORGANISATION_USERS,
  CREATE_USER,
  UPDATE_USER,
  VERIFY_USER,
  REJECT_USER,
  UPDATE_MEMBER_TEAMS,
  CHECKALL_ORGANISATION_USER,
  GET_SYSADMIN_USERS,
}
