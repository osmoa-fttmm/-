import Layout from '@/layout'
import {
  makeSubPage
} from '../tool'

const backlogRouter = {
  path: '/todoList',
  component: Layout,
  name: 'todoList',
  meta: {
    title: '待办事项',
    icon: 'table',
    breadcrumb: true,
    roles: ['todoList']
  },
  redirect: '/todoList/index',
  children: [
    makeSubPage('todoList/index', '待办事项', false),
  ]
}

export default backlogRouter
