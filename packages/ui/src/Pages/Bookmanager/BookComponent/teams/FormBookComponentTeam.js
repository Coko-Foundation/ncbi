/* eslint-disable no-debugger */
/* eslint-disable sort-keys */
/* eslint-disable jsx-a11y/label-has-for */
/* eslint-disable no-unused-expressions */
/* eslint-disable react/prop-types */
import React, { useImperativeHandle } from 'react'
import { withFormik, Form, Field, ErrorMessage } from 'formik'
import { ErrorText, Button } from '@pubsweet/ui'
import { th } from '@pubsweet/ui-toolkit'
import { isEmpty, groupBy, map } from 'lodash'
import styled from 'styled-components'
import query from '../../graphql'
import OrganisationUsersInput from './OrganisationUsersInput'
import RolesInput from './RolesInput'
import UsersTable from './UsersTable'

const Wraper = styled.div`
  display: flex;
  padding: ${th('gridUnit')};
  flex-direction: column;
`

const UiField = styled(Field)`
  width: 0%;
  height: calc(${th('gridUnit')} * 4);
`

const AddMember = styled.div`
  display: flex;
`

const ButtonAddMember = styled(Button)`
  color: ${th('colorPrimary')};
  border: ${th('borderWidth')} ${th('borderStyle')} ${th('colorPrimary')};
  border-radius: ${th('borderRadius')};
  cursor: pointer;
  background: white;
  margin: 0;
  padding-top: 0;
  padding-bottom: 0;
  height: calc(${th('gridUnit')} * 5);
  width: 100px;
  &:hover {
    background: transparent;
  }
  &:focus {
    background: transparent;
  }
`

// const findSpecifiedTeam = (teams, teamId) => {
//   const foundTeam = teams.filter(team => teamId.includes(team.id))
//   if (foundTeam) {
//     return foundTeam.map(tm => ({
//       value: tm.id,
//       label: tm.name,
//       isFixed: tm.isFixed,
//     }))
//   }
//   return null
// }

const refactorTeams = teamsArray => {
  const newArray = []
  teamsArray.map(role => {
    newArray.push({
      value: role.id,
      label: role.name,
      isFixed:
        role.name === 'Editor' ||
        role.label === 'Editor' ||
        role.role === 'editor',
      role: role.role,
      ...role,
    })
  })
  return newArray
}

const Basic = ({
  setValidationAction,
  submitForm,
  handleSubmit,
  setFieldValue,
  errors,
  editForm,
  editMode,
  values,
  validateForm,
  bookComponent,
  tableProps,
  ...props
}) => {
  useImperativeHandle(props.formikFormRef, () => ({
    triggerSave: async () => {
      submitForm()
      const isValid = await validateForm()
      if (isEmpty(isValid)) {
        return values
      }
      return false
    },
    unassign: async selected => {
      setFieldValue(`teamMembers`, [
        ...values.teamMembers.filter(tm => !selected.includes(tm.id)),
      ])
    },
  }))
  let groupTeamsByUsers = []
  values.teamMembers.forEach(item => {
    const userTeams = item.teams.length ? refactorTeams(item.teams) : []

    const possibleTeams = values.possibleTeams.filter(
      element => element.userId === item.id,
    )
    const fetchAllTeams = []
    possibleTeams.forEach(team => {
      team.teams.map(role => fetchAllTeams.push(role))
    })

    // eslint-disable-next-line no-param-reassign
    item.possibleTeams =
      possibleTeams.length > 1
        ? [...userTeams, ...refactorTeams(fetchAllTeams)]
        : [...userTeams]

    groupTeamsByUsers = groupTeamsByUsers.concat({
      ...item,
      userTeams,
    })
  })

  return (
    <div>
      <Form onSubmit={handleSubmit}>
        <Wraper>
          <AddMember>
            <UiField
              component={OrganisationUsersInput}
              mappings={data => {
                if (bookComponent && bookComponent.users) {
                  // console.log(
                  //   'bookComponent.users- for input',
                  //   bookComponent.users,
                  // )
                  // const selectusers = values.added.userId

                  const userOptionTeams = map(
                    groupBy(bookComponent.users, dt => dt.userId),
                    grouped => {
                      let allteams = []
                      const teams = grouped.map(roles => roles.teams)
                      allteams = allteams.concat(...teams)
                      const { username, givenName } = grouped[0]
                      return {
                        id: grouped[0].userId,
                        userId: grouped[0].userId,
                        teams: allteams,
                        username,
                        givenName,
                      }
                    },
                  )

                  const bookUsers = userOptionTeams
                    .filter(o => o.teams !== null && o.teams !== [])
                    // .find(x => x.id === values.added.userId)
                    .map(({ userId, username, teams }) => ({
                      value: userId,
                      label: username,
                      possibleTeams: teams.map(x => ({
                        label: x.name,
                        value: x.id,
                      })),
                    }))
                  // console.log(
                  //   'bookUsers',
                  //   bookUsers.filter(
                  //     o => !values.teamMembers.some(i => i.id === o.value),
                  //   ),
                  // )

                  // return only userrsof the book that are not already displayd in the table
                  return bookUsers.filter(
                    o => !values.teamMembers.some(i => i.id === o.value),
                  )
                }
                return []
              }}
              onChange={selected => {
                setFieldValue(`added.id`, selected.value)
                setFieldValue(`added.userId`, selected.value)
                setFieldValue(`added.username`, selected.label)
                setFieldValue(
                  `added.possibleTeams`,
                  selected.possibleTeams || [{}],
                )
              }}
              placeholder="Username"
              query={query.GET_BOOK_USERS}
              variables={{
                id: values.id,
                input: {
                  skip: 0,
                  sort: { direction: 'asc', field: ['username'] },
                  take: 10,
                },
              }}
            />
            <ErrorMessage component={ErrorText} name="added.userId" />

            <UiField
              component={RolesInput}
              isMulti
              isTopInput
              onChange={selected => {
                if (!selected) {
                  // eslint-disable-next-line no-param-reassign
                  selected = []
                }
                setFieldValue(
                  `added.teamId`,
                  selected.map(sel => sel.value),
                )
                setFieldValue(
                  `added.teamName`,
                  selected.map(sel => sel.label),
                )
              }}
              options={values.added.possibleTeams}
              value={values.added.teamId.map((input, index) => ({
                id: input,
                value: input,
                label: values.added.teamName[index],
              }))}
            />
            <ErrorMessage component={ErrorText} name="organisationId" />
            <ButtonAddMember
              icon="add"
              onClick={() => {
                // console.log('add', values.added)

                if (values.added.userId && values.added.teamId) {
                  const newTeamMemeber = {
                    id: values.added.userId,
                    username: values.added.username,
                    teams: values.added.teamId.map((input, index) => ({
                      id: input,
                      value: input,
                      // role: values.added.teamName[index],
                      label: values.added.teamName[index],
                    })),
                  }
                  values.teamMembers.push(newTeamMemeber)
                  setFieldValue('teamMembers', values.teamMembers)

                  // values.added.teamId.forEach((input, index) => {
                  //   setFieldValue(
                  //     `teamMembers.[${values.teamMembers.length + index}]`,
                  //     {
                  //       ...values.added,
                  //       teams: input,
                  //       teamId: input,
                  //     },
                  //   )
                  // })

                  setFieldValue(`added`, {
                    id: null,
                    userId: null,
                    teamId: [],
                    username: null,
                    teamName: null,
                  })
                }
              }}
              primary
              size="small"
            >
              Add Member
            </ButtonAddMember>
          </AddMember>

          <>
            <UsersTable
              data={groupTeamsByUsers}
              errors={errors}
              setFieldValue={setFieldValue}
              {...tableProps}
            />
          </>
        </Wraper>
      </Form>
    </div>
  )
}

const FormBookComponentTeam = withFormik({
  handleSubmit: (values, { setSubmitting }) => {
    setSubmitting(false)
  },
  mapPropsToValues: ({ values, teamMembers, possibleTeams }) => ({
    teamMembers: (values || {}).teamMembers || teamMembers,
    possibleTeams,
    added: {
      id: null,
      userId: null,
      teamId: [],
      username: null,
      possibleTeams: [],
    },
  }),

  validate: values => {
    const errors = {}
    const teamUsers = values.teamMembers.filter(tm => tm.teamId === null)
    if (teamUsers.length > 0) {
      teamUsers.forEach(tm => {
        if (!errors[tm.id]) {
          errors[tm.id] = {}
        }
        errors[tm.id].roles = 'User should be assigned at least one role'
      })
    }

    return errors
  },
})(Basic)

export default FormBookComponentTeam
