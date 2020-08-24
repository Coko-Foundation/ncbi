import React from 'react'
<<<<<<< HEAD
import { LoginForm as Form, Login } from '../Pages/Login/'
import PageHeader from '../components/LayoutElement/PageHeader'
import PageFooter from '../components/LayoutElement/PageFooter'

export const Header = () => <PageHeader />
export const LoginForm = () => <Form />
export const Footer = () => <PageFooter />

export const LoginPage = () => <Login />
=======
import Login from '../Pages/Login/'

export const LoginForm = () => <Login />
>>>>>>> Login:new design - review remarks

export default { component: Login, title: 'Login' }
