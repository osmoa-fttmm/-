import Layout from '@/layout'
import emptyRouterView from '@/layout/emptyRouterView'
import {
  makeSubPage
} from '../tool'

const integralRouter = {
  path: '/integral',
  name:'integral',
  component: Layout,
  meta: {
    title: '积分管理',
    icon: 'money',
    breadcrumb: true,
    roles: ['integral']
  },
  redirect: 'noRedirect',
  children: [
    {
      path: '/integral/integralRules',
      name: 'integral_integralRules',
      component: emptyRouterView,
      meta: {
        title: '规则管理',
        roles: ['integral_manage']
      },
      redirect: '/integral/integralRules/index',
      children: [
        makeSubPage('integral/integralRules/index', '规则管理', false),
        makeSubPage('integral/integralRules/addRules', '新增规则', true, null, '/:id'),
      ]
    },
    {
      path: '/integral/integralRecord',
      name: 'integral_integralRecord',
      component: emptyRouterView,
      meta: {
        title: '积分记录',
        roles: ['integral_record']
      },
      redirect: '/integral/integralRecord/index',
      children: [
        makeSubPage('integral/integralRecord/index', '积分记录', false),
      ]
    },
    // makeSubPage('integral/integralRules/index', '规则管理', false, {
    //   roles: ['integral_manage']
    // }),
    // makeSubPage('integral/integralRules/addRules', '新增规则', true, null, '/:id'),
    // makeSubPage('integral/integralRecord/index', '积分记录', false, {
    //   roles: ['integral_record']
    // })
  ]
}

export default integralRouter
