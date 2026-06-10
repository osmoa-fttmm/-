import Vue from 'vue'
import Router from 'vue-router'

Vue.use(Router)

/* Layout */
import Layout from '@/layout'

/* Router Modules */
import backlogRouter from './xtmodules/backlog'
import contentRouter from './xtmodules/manage_cont'
import userRouter from './xtmodules/manage_user'
import integralRouter from './xtmodules/manage_integral'
import privacyRouter from './xtmodules/privacy'
import bannerRouter from './xtmodules/manage_banner'
import bookingRouter from './xtmodules/manage_booking'
import topLogoRouter from './xtmodules/manage_logo'
import settingsRouter from './xtmodules/settings'
import tagRouter from './xtmodules/manage_tag'
import taskCenterRouter from './xtmodules/taskCenter'
import distributionRouter from './xtmodules/distribution'
import feedBackRouter from './xtmodules/manage_feedback'
import activityRouter from './xtmodules/manage_activity'
import dataReportRouter from './xtmodules/dataReport'
import monitorReportRouter from './xtmodules/monitorReport'
import storeRouter from './xtmodules/manage_store'
import goodsRouter from './xtmodules/manage_goods'
import channelCodeRouter from './xtmodules/channelCode'
import integralMallRouter from './xtmodules/manage_integralMall'
import payMallRouter from './xtmodules/manage_payMall'
import mallRouter from './xtmodules/manage_mall'
import diyCRMRouter from './xtmodules/manage_diyCRM'
import trainRouter from './xtmodules/manage_train'
import skinTestRouter from './xtmodules/manage_skinTest'
import personalityConfigRouter from './xtmodules/personalityConfig'
import thirdpartyRouter from "./xtmodules/manage_thirdparty"
import wechatOARouter from "./xtmodules/manage_wechatOA"
import wecomRouter from "./xtmodules/manage_wecom"
/**
 * Note: sub-menu only appear when route children.length >= 1
 * Detail see: https://panjiachen.github.io/vue-element-admin-site/guide/essentials/router-and-nav.html
 *
 * hidden: true                   if set true, item will not show in the sidebar(default is false)
 * alwaysShow: true               if set true, will always show the root menu
 *                                if not set alwaysShow, when item has more than one children route,
 *                                it will becomes nested mode, otherwise not show the root menu
 * redirect: noRedirect           if set noRedirect will no redirect in the breadcrumb
 * name:'router-name'             the name is used by <keep-alive> (must set!!!)
 * meta : {
    roles: ['admin','editor']    control the page roles (you can set multiple roles)
    title: 'title'               the name show in sidebar and breadcrumb (recommend set)
    icon: 'svg-name'             the icon show in the sidebar
    noCache: true                if set true, the page will no be cached(default is false)
    affix: true                  if set true, the tag will affix in the tags-view
    breadcrumb: false            if set false, the item will hidden in breadcrumb(default is true)
    activeMenu: '/example/list'  if set path, the sidebar will highlight the path you set
  }
 */

/**
 * constantRoutes
 * a base page that does not have permission requirements
 * all roles can be accessed
 */
export const constantRoutes = [
  {
    path: '/redirect',
    component: Layout,
    hidden: true,
    children: [
      {
        path: '/redirect/:path*',
        component: () => import('@/views/redirect/index')
      }
    ]
  },
  {
    path: '/login',
    component: () => import('@/views/login/index'),
    hidden: true
  },
  {
    path: '/auth-redirect',
    component: () => import('@/views/login/auth-redirect'),
    hidden: true
  },
  {
    path: '/404',
    component: () => import('@/views/error-page/404'),
    hidden: true
  },
  {
    path: '/401',
    component: () => import('@/views/error-page/401'),
    hidden: true
  },
  // {
  //   path: '/excel',
  //   component: () => import('@/views/excel/upload-excel'),
  //   hidden: true
  // },
  {
    path: '/',
    component: Layout,
    redirect: '/home',
    children: [
      {
        path: 'home',
        component: () => import('_v/index'),
        name: 'home',
        meta: { title: '控制台', icon: 'dashboard' },
      }
    ]
  }
]

/**
 * asyncRoutes
 * the routes that need to be dynamically loaded based on user roles
 */
export const asyncRoutes = [
  /** when your routing map is too long, you can split it into small modules **/ 

  contentRouter,
  userRouter,
  personalityConfigRouter,
  dataReportRouter,
  monitorReportRouter,
  integralRouter,
  tagRouter,
  bannerRouter,
  topLogoRouter,
  bookingRouter,
  distributionRouter,
  taskCenterRouter,
  skinTestRouter,
  activityRouter,
  integralMallRouter,
  payMallRouter,
  mallRouter,
  thirdpartyRouter,
  wechatOARouter,
  wecomRouter,
  channelCodeRouter,
  diyCRMRouter,
  trainRouter,
  storeRouter,
  goodsRouter,
  privacyRouter,
  feedBackRouter,
  settingsRouter,

  { path: '*', redirect: '/home', hidden: true }
]

const createRouter = () => new Router({
  // mode: 'history', // require service support
  scrollBehavior: () => ({ y: 0 }),
  routes: constantRoutes
})

const router = createRouter()

// Detail see: https://github.com/vuejs/vue-router/issues/1234#issuecomment-357941465
export function resetRouter() {
  const newRouter = createRouter()
  router.matcher = newRouter.matcher // reset router
}

export default router
