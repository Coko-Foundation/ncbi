// import React from 'react'
// import { Button, IconButton } from '@pubsweet/ui'

// import { useModal } from '@pubsweet/ui/src/molecules/modal'
// import { Modal, ModalBody, ModalFooter, ModalHeader } from '../ui/components'

// // eslint-disable-next-line react/prop-types
// const HooksComponent = ({ hideModal }) => {
//   const customLogic = () => {
//     hideModal()
//   }

//   return (
//     <Modal role="dialog">
//       <ModalHeader hideModal={hideModal}>Title</ModalHeader>
//       <ModalBody>test</ModalBody>
//       <ModalFooter>
//         <Button onClick={customLogic} primary>
//           Save
//         </Button>
//       </ModalFooter>
//     </Modal>
//   )
// }

// export const NewOrg = () => {
//   const ctx = useModal({ component: HooksComponent })
//   return (
//     <IconButton
//       icon="plus"
//       onClick={e => {
//         ctx.showModal(e)
//       }}
//       primary
//     >
//       New Organization
//     </IconButton>
//   )
// }

// export default { component: Modal, title: 'Modal' }
