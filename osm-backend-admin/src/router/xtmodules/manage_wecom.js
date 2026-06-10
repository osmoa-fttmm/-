import Layout from '@/layout'
import emptyRouterView from '@/layout/emptyRouterView'
import {
  makeSubPage
} from '../tool'

const wecomRouter = {
  path: '/wecom',
  component: Layout,
  name: 'wecom',
  meta: {
    title: '企业微信',
    icon: 'peoples',
    breadcrumb: true,
    roles: ['wecom']
  },
  redirect: 'noRedirect',
  children: [
    {
      path: '/wecom/config',
      name: 'wecom_config',
      component: emptyRouterView,
      meta: {
        title: '基础配置',
        roles: ['wecom_config']
      },
      redirect: '/wecom/config/index',
      children: [
        makeSubPage('wecom/config/index', '基础配置', false)
      ]
    },
    {
      path: '/wecom/department',
      name: 'wecom_department',
      component: emptyRouterView,
      meta: {
        title: '部门管理',
        roles: ['wecom_department']
      },
      redirect: '/wecom/department/index',
      children: [
        makeSubPage('wecom/department/index', '部门管理', false)
      ]
    },
    {
      path: '/wecom/user',
      name: 'wecom_user',
      component: emptyRouterView,
      meta: {
        title: '成员管理',
        roles: ['wecom_user']
      },
      redirect: '/wecom/user/index',
      children: [
        makeSubPage('wecom/user/index', '成员管理', false)
      ]
    },
    {
      path: '/wecom/tag',
      name: 'wecom_tag',
      component: emptyRouterView,
      meta: {
        title: '客户标签',
        roles: ['wecom_tag']
      },
      redirect: '/wecom/tag/index',
      children: [
        makeSubPage('wecom/tag/index', '客户标签', false)
      ]
    },
    {
      path: '/wecom/external',
      name: 'wecom_external',
      component: emptyRouterView,
      meta: {
        title: '外部联系人',
        roles: ['wecom_external']
      },
      redirect: '/wecom/external/index',
      children: [
        makeSubPage('wecom/external/index', '外部联系人', false)
      ]
    },
    {
      path: '/wecom/report',
      name: 'wecom_report',
      component: emptyRouterView,
      meta: {
        title: '数据报表',
        roles: ['wecom']
      },
      redirect: '/wecom/report/index',
      children: [
        makeSubPage('wecom/report/index', '数据报表', false)
      ]
    },
    {
      path: '/wecom/callback',
      name: 'wecom_callback',
      component: emptyRouterView,
      meta: {
        title: '回调日志',
        roles: ['wecom_callback']
      },
      redirect: '/wecom/callback/index',
      children: [
        makeSubPage('wecom/callback/index', '回调日志', false)
      ]
    },
    {
      path: '/wecom/welcome',
      name: 'wecom_welcome',
      component: emptyRouterView,
      meta: {
        title: '欢迎语',
        roles: ['wecom_welcome']
      },
      redirect: '/wecom/welcome/index',
      children: [
        makeSubPage('wecom/welcome/index', '欢迎语', false)
      ]
    }
  ]
}

export default wecomRouter
