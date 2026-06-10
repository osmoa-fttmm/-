import Layout from '@/layout'
import emptyRouterView from '@/layout/emptyRouterView'
import {
  makeSubPage
} from '../tool'

const skinTestRouter = {
  path: '/skinTest',
  name: 'skinTest',
  component: Layout,
  meta: {
    title: '肌肤测试',
    icon: 'shopping',
    breadcrumb: true,
    roles: ['skinTest']
  },
  redirect: 'noRedirect',
  children: [

    {
      path: '/skinTest/skinTestTypeConfig',
      name: 'skinTest_skinTestTypeConfig',
      component: emptyRouterView,
      meta: {
        title: '问题分类',
        roles: ['skinTestTypeConfig']
      },
      redirect: '/skinTest/skinTestTypeConfig/index',
      children: [
        makeSubPage('skinTest/skinTestTypeConfig/index', '问题分类', false),
      ]
    },
    {
      path: '/skinTest/skinTestProductConfig',
      name: 'skinTest_skinTestProductConfig',
      component: emptyRouterView,
      meta: {
        title: '产品管理',
        roles: ['skinTestProductConfig']
      },
      redirect: '/skinTest/skinTestProductConfig/index',
      children: [
        makeSubPage('skinTest/skinTestProductConfig/index', '产品管理', false),
      ]
    },
    {
      path: '/skinTest/skinTestAnalyseConfig',
      name: 'skinTest_skinTestAnalyseConfig',
      component: emptyRouterView,
      meta: {
        title: '结果分析',
        roles: ['skinTestAnalyseConfig']
      },
      redirect: '/skinTest/skinTestAnalyseConfig/index',
      children: [
        makeSubPage('skinTest/skinTestAnalyseConfig/index', '结果分析', false),
      ]
    },
    {
      path: '/skinTest/skinTestQuestionConfig',
      name: 'skinTest_skinTestQuestionConfig',
      component: emptyRouterView,
      meta: {
        title: '问题管理',
        roles: ['skinTestQuestionConfig']
      },
      redirect: '/skinTest/skinTestQuestionConfig/index',
      children: [
        makeSubPage('skinTest/skinTestQuestionConfig/index', '问题管理', false),
      ]
    },
    {
      path: '/skinTest/skinTestRecordConfig',
      name: 'skinTest_skinTestRecordConfig',
      component: emptyRouterView,
      meta: {
        title: '肌肤档案',
        roles: ['skinTestRecordConfig']
      },
      redirect: '/skinTest/skinTestRecordConfig/index',
      children: [
        makeSubPage('skinTest/skinTestRecordDataConfig/index', '档案统计', false),
        makeSubPage('skinTest/skinTestRecordConfig/index', '档案记录', false),
      ]
    },
    {
      path: '/skinTest/skinTestConfig',
      name: 'skinTest_skinTestConfig',
      component: emptyRouterView,
      meta: {
        title: '完成奖励',
        roles: ['skinTestConfig']
      },
      redirect: '/skinTest/skinTestConfig/index',
      children: [
        makeSubPage('skinTest/skinTestConfig/index', '完成奖励', false),
      ]
    },
  ]
}

export default skinTestRouter
