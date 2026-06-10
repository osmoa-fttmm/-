import Layout from '@/layout'
import emptyRouterView from '@/layout/emptyRouterView'
import {
  makeSubPage
} from '../tool'

const integralRouter = {
  path: '/taskCenter',
  name:'taskCenter',
  component: Layout,
  meta: {
    title: '任务管理',
    icon: 'task',
    breadcrumb: true,
    roles: ['taskCenter']
  },
  redirect: 'noRedirect',
  children: [
    {
      path: '/taskCenter/taskManage',
      name: 'taskCenter_taskManage',
      component: emptyRouterView,
      meta: {
        title: '任务中心',
        roles: ['taskCenter_taskManage']
      },
      redirect: '/taskCenter/taskManage/index',
      children: [
        makeSubPage('taskCenter/taskManage/index', '任务中心', false),
        makeSubPage('taskCenter/taskManage/addTask', '新增任务', true, null, '/:id'),
        makeSubPage('taskCenter/taskManage/taskRecord', '任务完成记录', true, null, '/:id'),
        makeSubPage('taskCenter/taskBanner/index', '任务中心banner', true),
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
