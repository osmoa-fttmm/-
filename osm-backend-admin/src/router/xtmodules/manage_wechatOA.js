import Layout from '@/layout'
import emptyRouterView from '@/layout/emptyRouterView'
import {
  makeSubPage
} from '../tool'

const wechatOARouter = {
  path: '/wechatOA',
  component: Layout,
  name: 'wechatOA',
  meta: {
    title: '微信公众号',
    icon: 'wechat',
    breadcrumb: true,
    roles: ['wechatOA']
  },
  redirect: 'noRedirect',
  children: [
    {
      path: '/wechatOA/config',
      name: 'wechatOA_config',
      component: emptyRouterView,
      meta: {
        title: '基础配置',
        roles: ['wechatOA_config']
      },
      redirect: '/wechatOA/config/index',
      children: [
        makeSubPage('wechatOA/config/index', '基础配置', false)
      ]
    },
    {
      path: '/wechatOA/overview',
      name: 'wechatOA_overview',
      component: emptyRouterView,
      meta: {
        title: '统计概览',
        roles: ['wechatOA_overview']
      },
      redirect: '/wechatOA/overview/index',
      children: [
        makeSubPage('wechatOA/overview/index', '统计概览', false)
      ]
    },
    {
      path: '/wechatOA/fans',
      name: 'wechatOA_fans',
      component: emptyRouterView,
      meta: {
        title: '公众号用户',
        roles: ['wechatOA_fans']
      },
      redirect: '/wechatOA/fans/index',
      children: [
        makeSubPage('wechatOA/fans/index', '公众号用户', false)
      ]
    },
    {
      path: '/wechatOA/menu',
      name: 'wechatOA_menu',
      component: emptyRouterView,
      meta: {
        title: '菜单管理',
        roles: ['wechatOA_menu']
      },
      redirect: '/wechatOA/menu/index',
      children: [
        makeSubPage('wechatOA/menu/index', '菜单管理', false)
      ]
    },
    {
      path: '/wechatOA/reply',
      name: 'wechatOA_reply',
      component: emptyRouterView,
      meta: {
        title: '自动回复',
        roles: ['wechatOA_reply']
      },
      redirect: '/wechatOA/reply/index',
      children: [
        makeSubPage('wechatOA/reply/index', '自动回复', false)
      ]
    },
    {
      path: '/wechatOA/pushLog',
      name: 'wechatOA_pushLog',
      component: emptyRouterView,
      meta: {
        title: '推送日志',
        roles: ['wechatOA_pushLog']
      },
      redirect: '/wechatOA/pushLog/index',
      children: [
        makeSubPage('wechatOA/pushLog/index', '推送日志', false)
      ]
    },
    {
      path: '/wechatOA/syncLog',
      name: 'wechatOA_syncLog',
      component: emptyRouterView,
      meta: {
        title: '数据同步',
        roles: ['wechatOA_syncLog']
      },
      redirect: '/wechatOA/syncLog/index',
      children: [
        makeSubPage('wechatOA/syncLog/index', '数据同步', false)
      ]
    }
  ]
}

export default wechatOARouter
