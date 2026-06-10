import Layout from '@/layout'
import emptyRouterView from '@/layout/emptyRouterView'
import {
  makeSubPage
} from '../tool'

const settingsRouter = {
  path: '/settings',
  name: 'settings',
  component: Layout,
  meta: {
    title: '系统设置',
    icon: 'setup',
    breadcrumb: true,
    roles: ['settings']
  },
  redirect: 'noRedirect',
  children: [
    {
      path: '/settings/roleManagement',
      name: 'settings_roleManagement',
      component: emptyRouterView,
      meta: {
        title: '角色管理',
        roles: ['settings_roleManagement']
      },
      redirect: '/settings/roleManagement/index',
      children: [
        makeSubPage('settings/roleManagement/index', '角色管理', false),
        makeSubPage('settings/roleManagement/addRole', '新增角色', true, null, '/:id')
      ]
    },
    {
      path: '/settings/userManagement',
      name: 'settings_userManagement',
      component: emptyRouterView,
      meta: {
        title: '用户管理',
        roles: ['settings_userManagement']
      },
      redirect: '/settings/userManagement/index',
      children: [
        makeSubPage('settings/userManagement/index', '用户管理', false),
      ]
    },
  ]
}

export default settingsRouter
