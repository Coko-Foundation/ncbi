/* eslint-disable react/prop-types */
import React, { useRef } from 'react'
import { Button as UIButton, Action } from '@pubsweet/ui'
import styled from 'styled-components'
import { useQuery, useMutation } from '@apollo/react-hooks'
import query from '../graphql'
import { FormOrganisation } from './Form'
import { Delete } from './Modals'
import useMenu from '../../../common/useMenu'
import { ActionBar, Notification } from '../../../components'

const Root = styled.div`
  margin: 10px;
`
const Button = styled(UIButton)`
  padding: ${props => (props.size === 'small' ? '2px' : '8px')};
`

const EditOrganisationPage = props => {
  const modalRef = useRef(null)
  const { organisationId } = props.match.params

  const [updateOrg, { error }] = useMutation(query.UPDATE_ORGANISATION)

  const { loading, data, refetch } = useQuery(query.GET_ORGANISATION, {
    notifyOnNetworkStatusChange: true,
    variables: { id: organisationId },
  })
  useMenu({
    page: [<Action to={`/admin/users/${organisationId}`}>Users</Action>],
    pushRightAfter: 1,
  })
  return (
    <>
      <Root>
        {!loading ? (
          <FormOrganisation
            editForm
            formikFormRef={modalRef}
            values={data && data.getOrganisation}
          />
        ) : (
          <span>loading ...</span>
        )}
      </Root>
      <ActionBar
        items={[
          <div>
            <Button
              onClick={async () => {
                const createdData = await modalRef.current.triggerSave()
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

                  let type = 'success'
                  let message = 'Organization was modified succesfully'
                  if (error) {
                    message = 'Organization was not modified'
                    type = 'error'
                  }
                  Notification({ message, type })
                }
              }}
              primary
              size="small"
            >
              Save
            </Button>
          </div>,
          <div>
            <Button
              onClick={() => {
                refetch()
              }}
              size="small"
            >
              Cancel
            </Button>
          </div>,
          <div>
            <Delete selectedRow={organisationId} />
          </div>,
        ]}
        pushRightAfter={3}
      />
    </>
  )
}

export default EditOrganisationPage
