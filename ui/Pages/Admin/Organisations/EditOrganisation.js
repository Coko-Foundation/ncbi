/* eslint-disable react/prop-types */
import React, { useRef, useContext } from 'react'
import { Button as UIButton } from '@pubsweet/ui'
import { th } from '@pubsweet/ui-toolkit'
import styled from 'styled-components'
import { useQuery, useMutation } from '@apollo/react-hooks'
import query from '../graphql'
import { FormOrganisation } from './Form'
// import { Delete } from './Modals'
import useMenu from '../../../common/useMenu'
import ConstantsContext from '../../../../app/constantsContext'
import { ActionBar, Notification, Tabs } from '../../../components'
import { UsersTab } from '../Users'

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
    pushRightAfter: 1,
  })
  const sections = [
    {
      key: '1',
      label: 'Settings',
      content: !loading ? (
        <>
          <FormOrganisation
            editForm
            formikFormRef={modalRef}
            values={data && data.getOrganisation}
          />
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
                  color={th('colorPrimary')}
                  data-test-id="cancel-edit-organisation"
                  onClick={() => {
                    refetch()
                  }}
                  outline
                  size="small"
                >
                  {s('form.cancel')}
                </Button>
              </div>,
              // <div>
              //   <Delete selectedRow={organisationId} />
              // </div>,
            ]}
          />
        </>
      ) : (
        <span>{s('utils.loading')}</span>
      ),
    },
    {
      key: '2',
      label: 'Users',
      content: <UsersTab organisation={data && data.getOrganisation} />,
    },
  ]

  return (
    <>
      <Tabs activeKey="1" tabItems={sections} />
    </>
  )
}

export default EditOrganisationPage
