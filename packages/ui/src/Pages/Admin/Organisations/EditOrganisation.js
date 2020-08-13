/* eslint-disable react/prop-types */
import React, { useRef, useContext } from 'react'
import { Button as UIButton, Action } from '@pubsweet/ui'
import styled from 'styled-components'
import { useQuery, useMutation } from '@apollo/react-hooks'
import query from '../graphql'
import { FormOrganisation } from './Form'
import { Delete } from './Modals'
import useMenu from '../../../common/useMenu'
import { ActionBar, Notification } from '../../../components'
import ConstantsContext from '../../../../../client/app/constantsContext'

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
  const { s } = useContext(ConstantsContext)

  useMenu({
    page: [
      <Action data-test-id="users-page" to={`/admin/users/${organisationId}`}>
        {s('pages.users')}
      </Action>,
    ],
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
          <span>{s('utils.loading')}</span>
        )}
      </Root>
      <ActionBar
        items={[
          <div>
            <Button
              data-test-id="save-edit-organisation"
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

                  const notification = {
                    message: error
                      ? s('notifications.errorUpdateOrg')
                      : s('notifications.successUpdateOrg'),
                    type: error ? 'danger' : 'success',
                  }
                  Notification(notification)
                }
              }}
              primary
              size="small"
            >
              {s('form.save')}
            </Button>
          </div>,
          <div>
            <Button
              data-test-id="cancel-edit-organisation"
              onClick={() => {
                refetch()
              }}
              size="small"
            >
              {s('form.cancel')}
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
