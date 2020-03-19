/* eslint-disable react/prop-types */
import React, { useState } from 'react'
import { Button } from '@pubsweet/ui'
import styled from 'styled-components'
import { useQuery } from '@apollo/react-hooks'
import query from '../graphql'
import { ActionBar } from '../../../components'
import { FormOrganisation } from './Form'
import UpdateBulk from './UpdateBulk'

const Root = styled.div`
  margin: 10px;
`

const Wrapper = styled.div`
  display: flex;
`
const Right = styled.div`
  margin-left: auto;
`

const EditOrganisation = props => {
  const [validationAction, setValidationAction] = useState()
  const [editMode, setEditMode] = useState(false)
  // eslint-disable-next-line no-unused-vars
  const [organisationData, setOrganisationData] = useState()
  const { organisationId } = props.match.params
  // eslint-disable-next-line no-unused-vars
  let initialData = {}

  // eslint-disable-next-line no-unused-vars
  const { loading, error, data } = useQuery(query.GET_ORGANISATION, {
    onCompleted: res => {
      initialData = res.getOrganisation
      setOrganisationData(initialData)
    },
    variables: { id: organisationId },
  })

  const setValidationActionWrapper = action => {
    if (!validationAction) {
      setValidationAction(() => () => action())
    }
  }

  const save = () => {
    validationAction()
  }
  if (loading) return null
  return (
    <Root>
      {!loading ? (
        <FormOrganisation
          editMode
          setValidationAction={setValidationActionWrapper}
          submitFn={values => {
            EditOrganisation({ variables: { input: values } })
          }}
          values={data && data.getOrganisation}
        />
      ) : (
        <span>loading ..</span>
      )}

      <Wrapper>
        {!editMode && (
          <Button onClick={() => setEditMode(true)} primary>
            Edit
          </Button>
        )}

        {editMode && (
          <>
            <Button onClick={save} primary>
              Save
            </Button>
            <Button onClick={() => setEditMode(false)}> Cancel</Button>
          </>
        )}
        <Right>
          {editMode && <Button primary>Delete Organisation</Button>}
        </Right>
      </Wrapper>
      <ActionBar
        rightItems={[
          <UpdateBulk /* refetchData={refetchData} selectedRows={selectedRows} */
          />,
        ]}
      />
    </Root>
  )
}

export default EditOrganisation
