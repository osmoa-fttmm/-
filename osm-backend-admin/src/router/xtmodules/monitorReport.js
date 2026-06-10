import Layout from '@/layout'
import emptyRouterView from '@/layout/emptyRouterView'
import {
  makeSubPage
} from '../tool'

const monitorReportRouter = {
  path: '/monitorReport',
  component: Layout,
  name: 'monitorReport',
  meta: {
    title: '监测报表',
    icon: 'chart',
    breadcrumb: true,
    roles: ['monitorReport']
  },
  redirect: 'noRedirect',
  children: [{
      path: '/monitorReport/manuscriptMonitor',
      name: 'monitorReport_manuscriptMonitor',
      component: emptyRouterView,
      meta: {
        title: '稿件监测报表',
        roles: ['manuscriptMonitor']
      },
      redirect: '/monitorReport/manuscriptMonitor/index',
      children: [
        makeSubPage('monitorReport/manuscriptMonitor/index', '稿件监测报表', false),
      ]
    },
    {
      path: '/monitorReport/activityMonitor',
      name: 'monitorReport_activityMonitor',
      component: emptyRouterView,
      meta: {
        title: '活动监测报表',
        roles: ['activityMonitor']
      },
      redirect: '/monitorReport/activityMonitor/index',
      children: [
        makeSubPage('monitorReport/activityMonitor/index', '活动监测报表', false),
      ]
    },
    {
      path: '/monitorReport/productMonitor',
      name: 'monitorReport_productMonitor',
      component: emptyRouterView,
      meta: {
        title: '产品信息监测报表',
        roles: ['productMonitor']
      },
      redirect: '/monitorReport/productMonitor/index',
      children: [
        makeSubPage('monitorReport/productMonitor/index', '产品信息监测报表', false),
      ]
    },
    {
      path: '/monitorReport/storyMonitor',
      name: 'monitorReport_storyMonitor',
      component: emptyRouterView,
      meta: {
        title: '品牌故事监测报表',
        roles: ['storyMonitor']
      },
      redirect: '/monitorReport/storyMonitor/index',
      children: [
        makeSubPage('monitorReport/storyMonitor/index', '品牌故事监测报表', false),
      ]
    }
  ]
}

export default monitorReportRouter
