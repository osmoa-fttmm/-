import Layout from '@/layout'
import emptyRouterView from '@/layout/emptyRouterView'
import {
  makeSubPage
} from '../tool'

const personalityConfigRouter = {
  path: '/personalityConfig',
  component: Layout,
  name: 'personalityConfig',
  meta: {
    title: '个性化配置',
    icon: 'component',
    breadcrumb: true,
    roles: ['personalityConfig']
  },
  redirect: 'noRedirect',
  children: [
    {
      path: '/personalityConfig/thousandPeople/index',
      name:"thousandPeople",
      component: emptyRouterView,
      meta: {
        title: '千人千面模板',
        roles: ['thousandPeople']
      },
      redirect: '/personalityConfig/thousandPeople/index',
      children: [
        makeSubPage('personalityConfig/thousandPeople/index', '千人千面模板', false),
        makeSubPage('personalityConfig/thousandPeople/addTemplate', '新增模板', true, null, '/:id'),
      ]
    }
  ]
}

export default personalityConfigRouter
