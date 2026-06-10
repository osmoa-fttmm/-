import Layout from '@/layout'
import {
  makeSubPage
} from '../tool'

const channelCodeRouter = {
  path: '/channelCode',
  component: Layout,
  name: 'channelCode',
  meta: {
    title: '渠道二维码管理',
    icon: 'code',
    breadcrumb: true,
    roles: ['channelCode']
  },
  redirect: '/channelCode/index',
  children: [
    makeSubPage('channelCode/index', '渠道二维码管理', false),
  ]
}

export default channelCodeRouter
