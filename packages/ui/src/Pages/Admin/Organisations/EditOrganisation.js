/* eslint-disable react/prop-types */
import React, { useState } from 'react'
import { Button } from '@pubsweet/ui'
import { th } from '@pubsweet/ui-toolkit'
import styled from 'styled-components'
import { useQuery, useMutation } from '@apollo/react-hooks'
import query from '../graphql'
// import { ActionBar } from '../../../components'
import { FormOrganisation } from './Form'
// import UpdateBulk from './UpdateBulk'
import { Delete } from './Modals'
import { UsersPage } from '../Users'

const Root = styled.div`
  margin: 10px;
`

const Wrapper = styled.div`
  display: flex;
  margin: 10px;
`
const Right = styled.div`
  margin-left: auto;
`
const HLine = styled.div`
  width: 100%;
  padding-top: 2px;
  border-bottom: 1px solid ${th('colorBorder')};
`

const EditOrganisationPage = props => {
  const [validationAction, setValidationAction] = useState()
  const [editMode, setEditMode] = useState(false)
  // eslint-disable-next-line no-unused-vars
  const [organisationData, setOrganisationData] = useState()
  const { organisationId } = props.match.params
  // eslint-disable-next-line no-unused-vars
  let initialData = {}

  const [updateOrg] = useMutation(query.UPDATE_ORGANISATION)

  // eslint-disable-next-line no-unused-vars
  const { loading, error, data, refetch, networkStatus } = useQuery(
    query.GET_ORGANISATION,
    {
      variables: { id: organisationId },
      onCompleted: res => {
        initialData = res.getOrganisation
        setOrganisationData(initialData)
      },
      onError: res => {
        console.log('error ----', res)
      },
      notifyOnNetworkStatusChange: true,
    },
  )

  const setValidationActionWrapper = action => {
    if (!validationAction) {
      setValidationAction(() => () => action())
    }
  }
  //   const deleteOrganisation = () => {}
  const save = () => {
    validationAction()
    setEditMode(false)
  }
  if (loading) return null
  if (networkStatus === 4) return 'Refetching!'
  if (error) return `  ${error}`
  return (
    <>
      <Root>
        {!loading ? (
          <FormOrganisation
            editForm
            editMode={!editMode}
            setValidationAction={setValidationActionWrapper}
            submitFn={values => {
              const formData = {
                id: organisationId,
                ...values,
              }
              updateOrg({
                variables: {
                  input: [formData],
                },
              })
            }}
            values={data && data.getOrganisation}
          />
        ) : (
          <span>loading ...</span>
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
              <Button
                onClick={() => {
                  setEditMode(false)
                  refetch()
                }}
              >
                Cancel
              </Button>
            </>
          )}
          <Right>{editMode && <Delete selectedRow={organisationId} />}</Right>
        </Wrapper>
      </Root>
      <HLine />
      <Root>
        <UsersPage organisationId={organisationId} />
      </Root>
    </>
  )
}

export default EditOrganisationPage
