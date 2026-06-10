import Layout from '@/layout'
import emptyRouterView from '@/layout/emptyRouterView'
import {
  makeSubPage
} from '../tool'

const topLogoRouter = {
  path: '/interfaceManage',
  component: Layout,
  name: 'interfaceManage',
  meta: {
    title: '界面管理',
    icon: 'photos',
    breadcrumb: true,
    roles: ['interfaceManage']
  },
  redirect: 'noRedirect',
  children: [
    {
      path: '/interfaceManage/topLogo',
      name: 'interfaceManage_topLogo',
      component: emptyRouterView,
      meta: {
        title: 'LOGO管理',
        roles: ['interfaceManage_topLogo']
      },
      redirect: '/interfaceManage/topLogo/index',
      children: [
        makeSubPage('interfaceManage/topLogo/index', 'LOGO管理', false),
      ]
    },
    {
      path: '/interfaceManage/brandPic',
      name: 'interfaceManage_brandPic',
      component: emptyRouterView,
      meta: {
        title: '品牌背景图',
        roles: ['interfaceManage_brandPic']
      },
      redirect: '/interfaceManage/brandPic/index',
      children: [
        makeSubPage('interfaceManage/brandPic/index', '品牌背景图', false),
      ]
    },
    {
      path: '/interfaceManage/sharePic',
      name: 'interfaceManage_sharePic',
      component: emptyRouterView,
      meta: {
        title: '小程序分享图',
        roles: ['interfaceManage_sharePic']
      },
      redirect: '/interfaceManage/sharePic/index',
      children: [
        makeSubPage('interfaceManage/sharePic/index', '小程序分享图', false),
      ]
    },
    {
      path: '/interfaceManage/homePopup',
      name: 'interfaceManage_homePopup',
      component: emptyRouterView,
      meta: {
        title: '首页弹窗管理',
        roles: ['interfaceManage_homePopup']
      },
      redirect: '/interfaceManage/homePopup/index',
      children: [
        makeSubPage('interfaceManage/homePopup/index', '首页弹窗管理', false),
      ]
    },
    {
      path: '/interfaceManage/wechatPoster',
      name: 'interfaceManage_wechatPoster',
      component: emptyRouterView,
      meta: {
        title: '企业微信海报',
        roles: ['interfaceManage_wechatPoster']
      },
      redirect: '/interfaceManage/wechatPoster/index',
      children: [
        makeSubPage('interfaceManage/wechatPoster/index', '企业微信海报', false),
      ]
    },
    {
      path: '/interfaceManage/offlineData',
      name: 'interfaceManage_offlineData',
      component: emptyRouterView,
      meta: {
        title: '线下数据页面',
        roles: ['interfaceManage_offlineData']
      },
      redirect: '/interfaceManage/offlineData/index',
      children: [
        makeSubPage('interfaceManage/offlineData/index', '线下数据页面', false),
      ]
    },
    // makeSubPage('interfaceManage/topLogo/index', 'LOGO管理', false, {
    //   roles: ['interfaceManage_topLogo']
    // }),
    // makeSubPage('interfaceManage/brandPic/index', '品牌背景图', false, {
    //   roles: ['interfaceManage_brandPic']
    // })
  ]
}

export default topLogoRouter
