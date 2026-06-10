import Layout from '@/layout'
import emptyRouterView from '@/layout/emptyRouterView'
import {
  makeSubPage
} from '../tool'

const feedBackRouter = {
  path: '/userFeedback',
  component: Layout,
  name: 'userFeedback',
  meta: {
    title: '用户反馈',
    icon: 'component',
    breadcrumb: true,
    roles: ['userFeedback'],
    badge: 'unrepliedFeedbackNum' // ISSUE-137 角标 getter 名
  },
  redirect: 'noRedirect',
  children: [
    {
      path: '/userFeedback/index',
      name:"userFeedbackIndex",
      component: emptyRouterView,
      meta: {
        title: '系统反馈',
        roles: ['systemFeedback']
      },
      redirect: '/userFeedback/index',
      children: [
        makeSubPage('userFeedback/index', '系统反馈', false),
      ]
    },
    {
      path: '/userFeedback/userComplaint',
      name:"userComplaint",
      component: emptyRouterView,
      meta: {
        title: '评论举报',
        roles: ['userComplaint']
      },
      redirect: '/userFeedback/userComplaint',
      children: [
        makeSubPage('userFeedback/userComplaint', '评论举报', false),
      ]
    },
    {
      path: '/userFeedback/inboxSend',
      name: 'inboxSend',
      component: emptyRouterView,
      meta: {
        title: '站内信发送',
        roles: ['inboxSend']
      },
      redirect: '/userFeedback/inboxSend/index',
      children: [
        makeSubPage('userFeedback/inboxSend/index', '站内信发送', false),
        makeSubPage('userFeedback/inboxSend/create', '新建发送任务', true),
        makeSubPage('userFeedback/inboxSend/detail', '任务详情', true, null, '/:id'),
      ]
    },
  ]
}

export default feedBackRouter
