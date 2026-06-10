import Layout from '@/layout'
import emptyRouterView from '@/layout/emptyRouterView'
import {
  makeSubPage
} from '../tool'

const tagRouter = {
  path: '/tagManage',
  name: 'tagManage',
  component: Layout,
  meta: {
    title: '标签管理',
    icon: 'tab',
    breadcrumb: true,
    roles: ['tagManage']
  },
  redirect: 'noRedirect',
  children: [
    {
      path: '/tagManage/userTitle',
      name: 'tagManage_userTitle',
      component: emptyRouterView,
      meta: {
        title: '用户头衔',
        roles: ['tagManage_userTitle']
      },
      redirect: '/tagManage/userTitle/index',
      children: [
        makeSubPage('tagManage/userTitle/index', '用户头衔', false),
      ]
    },
    {
      path: '/tagManage/userTag',
      name: 'tagManage_userTag',
      component: emptyRouterView,
      meta: {
        title: '用户标签',
        roles: ['tagManage_userTag']
      },
      redirect: '/tagManage/userTag/index',
      children: [
        makeSubPage('tagManage/userTag/index', '用户标签', false),
      ]
    },
    {
      path: '/tagManage/contributeKinds',
      name: 'tagManage_contributeKinds',
      component: emptyRouterView,
      meta: {
        title: '稿件标签',
        roles: ['tagManage_contributeKinds']
      },
      redirect: '/tagManage/contributeKinds/index',
      children: [
        makeSubPage('tagManage/contributeKinds/index', '稿件标签', false),
      ]
    },
    {
      path: '/tagManage/rfmTag',
      name: 'tagManage_rfmTag',
      component: emptyRouterView,
      meta: {
        title: 'RFM人群标签',
        roles: ['tagManage_rfmTag']
      },
      redirect: '/tagManage/rfmTag/index',
      children: [
        makeSubPage('tagManage/rfmTag/index', 'RFM人群标签', false),
      ]
    },
    // makeSubPage('tagManage/userTitle/index', '用户头衔', false, {
    //   roles: ['tagManage_userTitle']
    // }),
    // makeSubPage('tagManage/userTag/index', '用户标签', false, {
    //   roles: ['tagManage_userTag']
    // }),
    // makeSubPage('tagManage/contributeKinds/index', '稿件标签', false, {
    //   roles: ['tagManage_contributeKinds']
    // })
  ]
}

export default tagRouter
