/* eslint-disable no-debugger */
/* eslint-disable sort-keys */
/* eslint-disable react/prop-types */
import React, { useState, useRef } from 'react'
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
  padding: 10px;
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
  const modalRef = useRef(null)
  const [editMode, setEditMode] = useState(false)
  const { organisationId } = props.match.params

  const [updateOrg] = useMutation(query.UPDATE_ORGANISATION)

  // eslint-disable-next-line no-unused-vars
  const { loading, data, refetch } = useQuery(query.GET_ORGANISATION, {
    notifyOnNetworkStatusChange: true,
    variables: { id: organisationId },
  })

  return (
    <>
      <Root>
        {!loading ? (
          <FormOrganisation
            editForm
            editMode={!editMode}
            formikFormRef={modalRef}
            values={data && data.getOrganisation}
          />
        ) : (
          <span>loading ...</span>
        )}

        <Wrapper>
          {!editMode && (
            <Button
              onClick={() => setEditMode(true)}
              primary
              data-test-id="edit-organisation"
            >
              Edit
            </Button>
          )}

          {editMode && (
            <>
              <Button
                onClick={() => {
                  const createdData = modalRef.current.triggerSave()
                  if (createdData) {
                    const formData = {
                      id: organisationId,
                      ...createdData,
                    }
                    updateOrg({
                      variables: {
                        input: [formData],
                      },
                    })
                    setEditMode(false)
                  }
                }}
                primary
                data-test-id="save-edit-organisation"
              >
                Save
              </Button>
              <Button
                onClick={() => {
                  refetch()
                  setEditMode(false)
                }}
                data-test-id="cancel-edit-organisation"
              >
                Cancel
              </Button>
            </>
          )}
          <Right>{editMode && <Delete selectedRow={organisationId} />}</Right>
        </Wrapper>
      </Root>
      <HLine />
      <>
        {!loading ? (
          <UsersPage
            organisationId={organisationId}
            teams={
              data &&
              data.getOrganisation.teams.filter(team => team.role !== 'user')
            }
          />
        ) : (
          <span>Loading ...</span>
        )}
      </>
    </>
  )
}

export default EditOrganisationPage
