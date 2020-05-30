import { store } from 'react-notifications-component'

export default ({ message, type = 'success' }) => {
  const capitalize = s => {
    if (typeof s !== 'string') return ''
    return s.charAt(0).toUpperCase() + s.slice(1)
  }

  return store.addNotification({
    title: capitalize(type),
    message,
    type,
    container: 'top-right',
    animationIn: ['animated', 'fadeIn'],
    animationOut: ['animated', 'fadeOut'],
    dismiss: {
      duration: 3000,
      showIcon: true,
    },
  })
}
