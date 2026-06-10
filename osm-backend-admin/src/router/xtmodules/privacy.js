import Layout from '@/layout'
import {
  makeSubPage
} from '../tool'

const privacyRouter = {
  path: '/privacyPolicy',
  component: Layout,
  name: 'privacyPolicy',
  meta: {
    title: '隐私和使用条款',
    icon: 'eye',
    breadcrumb: true,
    roles: ['privacyPolicy']
  },
  redirect: '/privacyPolicy/index',
  children: [
    makeSubPage('privacyPolicy/index', '隐私及使用条款', false),
  ]
}

export default privacyRouter
