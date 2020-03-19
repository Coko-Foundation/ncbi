/* eslint-disable react/prop-types */
import React, { useState } from 'react'
import { Button, Menu } from '@pubsweet/ui'
import { useModal } from '@pubsweet/ui/src/molecules/modal'
import styled from 'styled-components'
import { useQuery } from '@apollo/react-hooks'
import query from '../graphql'
import { ActionBar } from '../../../components'
import { FormOrganisation } from './Form'
import {
  //   SelectInformation,
  //   DeleteConfirmation,
  UpdateConfirmation,
} from './Modals'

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
    variables: { id: organisationId },
    onCompleted: res => {
      initialData = res.getOrganisation
      setOrganisationData(initialData)
    },
  })
  console.log(organisationData)

  // eslint-disable-next-line no-shadow
  const UpdateBulk = ({ data }) => {
    const confirmUpdatetx = useModal({
      component: UpdateConfirmation(),
    })

    const options = [
      { label: 'Signed', value: true },
      { label: 'Pending', value: false },
    ]

    return (
      <Menu
        onChange={e => {
          confirmUpdatetx.showModal(e)
        }}
        options={options}
        placeholder="Agreement"
        value={false}
      />
    )
  }

  const setValidationActionWrapper = action => {
    if (!validationAction) {
      setValidationAction(() => () => action())
    }
  }

  const save = () => {
    validationAction()
  }
  return (
    <Root>
      {!loading ? (
        <FormOrganisation
          setValidationAction={setValidationActionWrapper}
          submitFn={values => {
            EditOrganisation({ variables: { input: values } })
          }}
          values={organisationData}
        />
      ) : (
        <span>loading ..</span>
      )}

      <Wrapper>
        {!editMode && (
          <Button primary onClick={() => setEditMode(true)}>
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
      <ActionBar rightItems={[<UpdateBulk />]} />
    </Root>
  )
}

export default EditOrganisation
