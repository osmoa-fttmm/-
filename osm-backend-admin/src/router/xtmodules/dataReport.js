import Layout from '@/layout'
import emptyRouterView from '@/layout/emptyRouterView'
import {
  makeSubPage
} from '../tool'

const dataReportRouter = {
  path: '/dataReport',
  component: Layout,
  name: 'dataReport',
  meta: {
    title: '数据报表',
    icon: 'chart',
    breadcrumb: true,
    roles: ['dataReport']
  },
  redirect: 'noRedirect',
  children: [{
      path: 'rfmData',
      name: 'rfmData',
      component: emptyRouterView,
      meta: {
        title: 'RFM人群报表',
        roles: ['rfmData']
      },
      redirect: '/dataReport/rfmData',
      children: [
        makeSubPage('dataReport/rfmData', 'RFM人群报表', false),
      ]
    },
    {
      path: '/ugcData',
      name: 'ugcData',
      component: emptyRouterView,
      meta: {
        title: 'UGC数据',
        roles: ['ugcData']
      },
      redirect: '/dataReport/ugcData',
      children: [
        makeSubPage('dataReport/ugcData', 'UGC数据', false),
      ]
    },
    {
      path: '/brandContentData',
      name: 'brandContentData',
      component: emptyRouterView,
      meta: {
        title: '品牌内容数据数据',
        roles: ['brandContentData']
      },
      redirect: '/dataReport/brandContentData',
      children: [
        makeSubPage('dataReport/brandContentData', '品牌内容数据', false),
      ]
    },
    {
      path: '/activityFever',
      name: 'activityFever',
      component: emptyRouterView,
      meta: {
        title: '活动参与热度',
        roles: ['activityFever']
      },
      redirect: '/dataReport/activityFever',
      children: [
        makeSubPage('dataReport/activityFever', '活动参与热度', false),
      ]
    },
    {
      path: '/userConversionRate',
      name: 'userConversionRate',
      component: emptyRouterView,
      meta: {
        title: '用户转化率占比',
        roles: ['userConversionRate']
      },
      redirect: '/dataReport/userConversionRate',
      children: [
        makeSubPage('dataReport/userConversionRate', '用户转化率占比', false),
      ]
    },
    {
      path: '/integralData',
      name: 'integralData',
      component: emptyRouterView,
      meta: {
        title: '珍珠币数据',
        roles: ['integralData']
      },
      redirect: '/dataReport/integralData',
      children: [
        makeSubPage('dataReport/integralData', '珍珠币数据', false),
      ]
    },
    {
      path: 'storeData',
      name: 'storeData',
      component: emptyRouterView,
      meta: {
        title: '门店数据',
        roles: ['storeData']
      },
      redirect: '/dataReport/storeData',
      children: [
        makeSubPage('dataReport/storeData', '门店数据', false),
      ]
    },

    {
      path: '/visitRetain',
      name: 'visitRetain',
      component: emptyRouterView,
      meta: {
        title: '访问留存报表',
        roles: ['visitRetain']
      },
      redirect: '/dataReport/visitRetain',
      children: [
        makeSubPage('dataReport/visitRetain', '访问留存报表', false),
      ]
    },
    {
      path: '/visitTrend',
      name: 'visitTrend',
      component: emptyRouterView,
      meta: {
        title: '访问趋势报表',
        roles: ['visitTrend']
      },
      redirect: '/dataReport/visitTrend',
      children: [
        makeSubPage('dataReport/visitTrend', '访问趋势报表', false),
      ]
    },
    //<<<=============================================================>>>
    // makeSubPage('dataReport/visitRetain', '访问留存报表', false,{
    //   roles: ['visitRetain']
    // }),
    // makeSubPage('dataReport/visitTrend', '访问趋势报表', false,{
    //   roles: ['visitTrend']
    // }),
    // makeSubPage('dataReport/ugcData', 'UGC数据', false,{
    //   roles: ['ugcData']
    // }),
    // makeSubPage('dataReport/brandContentData', '品牌内容数据数据', false,{
    //   roles: ['brandContentData']
    // }),
    // makeSubPage('dataReport/activityFever', '活动参与热度', false,{
    //   roles: ['activityFever']
    // }),
    // makeSubPage('dataReport/userConversionRate', '用户转化率占比', false,{
    //   roles: ['userConversionRate']
    // }),
    // makeSubPage('dataReport/integralData', '珍珠币数据', false,{
    //   roles: ['integralData']
    // }),
    // makeSubPage('dataReport/storeData', '门店数据', false,{
    //   roles: ['storeData']
    // }),
  ]
}

export default dataReportRouter
