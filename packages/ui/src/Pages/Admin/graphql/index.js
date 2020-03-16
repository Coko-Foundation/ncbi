import gql from 'graphql-tag'

const GET_ORGANISATIONS = gql`
  query($input: OrganisationInput) {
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
      }
    }
  }
`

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
  mutation($id: ID, $input: UpdateOrganisationInput!) {
    updateOrganisation(id: $id, input: $input) {
      id
      name
      email
      agreement
    }
  }
`

export default {
  CREATE_ORGANISATION,
  GET_ORGANISATIONS,
  UPDATE_ORGANISATION,
}
