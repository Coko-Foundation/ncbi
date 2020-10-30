/* eslint-disable react/prop-types */
import React, { useRef, useContext, useEffect } from 'react'
import { Button } from '@pubsweet/ui'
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

const Title = styled.div`
  color: ${th('colorWhite')};
  font-weight: 600;
`

const EditOrganisationPage = ({
  match: {
    params: { organisationId },
  },
}) => {
  const modalRef = useRef(null)

  const [updateOrg, { error }] = useMutation(query.UPDATE_ORGANISATION)

  const { loading, data, refetch } = useQuery(query.GET_ORGANISATION, {
    notifyOnNetworkStatusChange: true,
    variables: { id: organisationId },
  })
  const { s } = useContext(ConstantsContext)

  const setPageMenu = useMenu()
  useEffect(() => {
    setPageMenu({
      payload: {
        page: [<Title key="title">{data?.getOrganisation?.name}</Title>],
        pushRightAfter: 2,
      },
      type: 'update',
    })
  }, [JSON.stringify(data)])

  const sections = [
    {
      key: '1',
      label: 'Settings',
      dataTestId: 'settings-tab',
      content: !loading ? (
        <>
          <FormOrganisation
            editForm
            formikFormRef={modalRef}
            values={data && data.getOrganisation}
          />
          <ActionBar
            items={[
              <div key="save">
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
              <div key="cancel">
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
      label: 'Metadata templates',
      dataTestId: 'metadata-templates-tab',
      content: <div />,
    },
    {
      key: '3',
      label: 'Users',
      dataTestId: 'users-tab',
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
