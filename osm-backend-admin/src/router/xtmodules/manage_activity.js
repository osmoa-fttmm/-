import Layout from '@/layout'
import emptyRouterView from '@/layout/emptyRouterView'
import {
  makeSubPage
} from '../tool'

const activityRouter = {
  path: '/activityManage',
  name: 'activityManage',
  component: Layout,
  meta: {
    title: '活动管理',
    icon: 'work',
    breadcrumb: true,
    roles: ['activityManage']
  },
  redirect: 'noRedirect',
  children: [
    {
      path: '/activityManage/apply',
      name: 'activityManage_apply',
      component: emptyRouterView,
      meta: {
        title: '申请管理',
        roles: ['activityManage_apply']
      },
      redirect: '/activityManage/apply/index',
      children: [
        makeSubPage('activityManage/apply/index', '申请管理', false),
      ]
    },
    {
      path: '/activityManage/signIn',
      name: 'activityManage_signIn',
      component: emptyRouterView,
      meta: {
        title: '签到管理',
        roles: ['activityManage_signIn']
      },
      redirect: '/activityManage/signIn/index',
      children: [
        makeSubPage('activityManage/signIn/index', '签到管理', false),
      ]
    },
    {
      path: '/activityManage/activity',
      name: 'activityManage_activity',
      component: emptyRouterView,
      meta: {
        title: '抽奖管理',
        roles: ['activityManage_activity']
      },
      redirect: '/activityManage/activity/index',
      children: [
        makeSubPage('activityManage/activity/index', '抽奖管理', false),
        makeSubPage('activityManage/activity/prizeList', '奖品配置', true),
        makeSubPage('activityManage/activity/winningRecord', '中奖记录', true, null, '/:id'),
      ]
    },
    {
      path: '/activityManage/rankingAward',
      name: 'activityManage_rankingAward',
      component: emptyRouterView,
      meta: {
        title: '点赞排行榜管理（老）',
        roles: ['activityManage_rankingAward']
      },
      redirect: '/activityManage/rankingAward/index',
      children: [
        makeSubPage('activityManage/rankingAward/index', '排行榜管理', false),
        makeSubPage('activityManage/rankingAward/configList', '新增配置', true),
      ]
    },
    {
      path: '/activityManage/liveRankingAward',
      name: 'activityManage_liveRankingAward',
      component: emptyRouterView,
      meta: {
        title: '活跃排行榜管理',
        roles: ['activityManage_liveRankingAward']
      },
      redirect: '/activityManage/liveRankingAward/index',
      children: [
        makeSubPage('activityManage/liveRankingAward/index', '活跃排行榜管理', false),
        makeSubPage('activityManage/liveRankingAward/configList', '新增配置', true),
      ]
    },
    {
      path: '/activityManage/praise',
      name: 'activityManage_praise',
      component: emptyRouterView,
      meta: {
        title: '集赞管理',
        roles: ['activityManage_praise']
      },
      redirect: '/activityManage/praise/index',
      children: [
        makeSubPage('activityManage/praise/index', '集赞管理', false),
        makeSubPage('activityManage/praise/praiseRecord', '集赞记录', true, null, '/:id'),
      ]
    },
    {
      path: '/activityManage/pullNew',
      name: 'activityManage_pullNew',
      component: emptyRouterView,
      meta: {
        title: '拉新管理',
        roles: ['activityManage_pullNew']
      },
      redirect: '/activityManage/pullNew/index',
      children: [
        makeSubPage('activityManage/pullNew/index', '拉新管理', false),
        makeSubPage('activityManage/pullNew/configList', '拉新奖励配置', true),
        makeSubPage('activityManage/pullNew/winningRecord', '中奖记录', true, null, '/:id'),
      ]
    },
    {
      path: '/activityManage/question',
      name: 'activityManage_question',
      component: emptyRouterView,
      meta: {
        title: '问卷管理',
        roles: ['activityManage_question']
      },
      redirect: '/activityManage/question/index',
      children: [
        makeSubPage('activityManage/question/index', '问卷管理', false),
      ]
    },
    {
      path: '/activityManage/liveBroadcast',
      name: 'activityManage_liveBroadcast',
      component: emptyRouterView,
      meta: {
        title: '直播管理',
        roles: ['activityManage_liveBroadcast']
      },
      redirect: '/activityManage/liveBroadcast/index',
      children: [
        makeSubPage('activityManage/liveBroadcast/index', '直播管理', false),
      ]
    },
    {
      path: '/activityManage/liveBroadcastLotteryRecord',
      name: 'activityManage_liveBroadcastLotteryRecord',
      component: emptyRouterView,
      meta: {
        title: '直播中奖记录',
        roles: ['liveBroadcastLotteryRecord']
      },
      redirect: '/activityManage/liveBroadcastLotteryRecord/index',
      children: [
        makeSubPage('activityManage/liveBroadcastLotteryRecord/index', '直播中奖记录', false),
      ]
    },
    {
      path: '/activityManage/bargain',
      name: 'activityManage_bargain',
      component: emptyRouterView,
      meta: {
        title: '砍价管理',
        roles: ['activityManage_bargain']
      },
      redirect: '/activityManage/bargain/index',
      children: [
        makeSubPage('activityManage/bargain/index', '砍价管理', false),
        makeSubPage('activityManage/bargain/bargainRecord', '砍价记录', true, null, '/:id'),
        makeSubPage('activityManage/bargain/completeRecord', '砍价完成记录', true, null, '/:id'),
      ]
    },
    {
      path: '/activityManage/group',
      name: 'activityManage_group',
      component: emptyRouterView,
      meta: {
        title: '拼团管理',
        roles: ['activityManage_group']
      },
      redirect: '/activityManage/group/index',
      children: [
        makeSubPage('activityManage/group/index', '拼团管理', false),
        makeSubPage('activityManage/group/groupRecord', '拼团记录', true, null, '/:id'),
        makeSubPage('activityManage/group/completeRecord', '拼团完成记录', true, null, '/:id'),
      ]
    },
    {
      path: '/activityManage/blindBox',
      name: 'activityManage_blindBox',
      component: emptyRouterView,
      meta: {
        title: '盲盒管理',
        roles: ['activityManage_blindBox']
      },
      redirect: '/activityManage/blindBox/index',
      children: [
        makeSubPage('activityManage/blindBox/index', '盲盒管理', false),
        makeSubPage('activityManage/blindBox/blindRecord', '盲盒记录', true, null, '/:id'),
        // makeSubPage('activityManage/blindBox/groupRecord', '拼团记录', true, null, '/:id'),
      ]
    },
    {
      path: '/activityManage/surpriseInterface',
      name: 'activityManage_surpriseInterface',
      component: emptyRouterView,
      meta: {
        title: '惊喜界面',
        roles: ['activityManage_surpriseInterface']
      },
      redirect: '/activityManage/surpriseInterface/index',
      children: [
        makeSubPage('activityManage/surpriseInterface/index', '惊喜界面', false),
      ]
    },
    {
      path: '/activityManage/twentyFourFun',
      name: 'activityManage_twentyFourFun',
      component: emptyRouterView,
      meta: {
        title: '24好玩活动',
        roles: ['activityManage_twentyFourFun']
      },
      redirect: '/activityManage/twentyFourFun/index',
      children: [
        makeSubPage('activityManage/twentyFourFun/index', '24好玩活动', false),
        makeSubPage('activityManage/twentyFourFun/center', '游戏中⼼banner管理', true),
        makeSubPage('activityManage/twentyFourFun/shareImg', '游戏分享图管理', true),
      ]
    },
    {
      path: '/activityManage/clamGame',
      name: 'activityManage_clamGame',
      component: emptyRouterView,
      meta: {
        title: '养蚌游戏',
        roles: ['activityManageClamGame']
      },
      redirect: '/activityManage/clamGame/index',
      children: [
        makeSubPage('activityManage/clamGame/index', '领养记录', false),
        makeSubPage('activityManage/clamGame/notice/index', '游戏公告', false),
        makeSubPage('activityManage/clamGame/clam/index', '珍珠蚌配置', false),
        makeSubPage('activityManage/clamGame/clamConfig/index', '游戏基础配置', false),
        makeSubPage('activityManage/clamGame/clamFinishPrizeConfig/index', '奖励礼品配置', false),
        makeSubPage('activityManage/clamGame/clamFinishConfig/index', '游戏完成奖励配置', false),
        makeSubPage('activityManage/clamGame/taskConfig/index', '任务配置', false),
        makeSubPage('activityManage/clamGame/food/index', '食物配置', false),
        // makeSubPage('activityManage/clamGame/clamConfig/index', '游戏完成奖励记录', false),
        makeSubPage('activityManage/clamGame/dynamic/index', '动态记录', false),
        makeSubPage('activityManage/clamGame/registration/index', '登录日志', false),
        makeSubPage('activityManage/clamGame/knapsack/index', '用户背包', false),
      ]
    },
    {
      path: '/activityManage/clockInGame',
      name: 'activityManage_clockInGame',
      component: emptyRouterView,
      meta: {
        title: '我敲蚌游戏',
        roles: ['activityManageclockInGame']
      },
      redirect: '/activityManage/clockInGame/activityList',
      children: [
        makeSubPage('activityManage/clockInGame/activityList', '活动管理', false),
        makeSubPage('activityManage/clockInGame/activityForm', '活动配置', true, { activeMenu: '/activityManage/clockInGame/activityList' }),
        makeSubPage('activityManage/clockInGame/activityRecord/index', '活动记录', false),
        makeSubPage('activityManage/clockInGame/activityRecord/userDetail', '用户活动详情', true),
        makeSubPage('activityManage/clockInGame/music/index', '音乐配置', false),
        makeSubPage('activityManage/clockInGame/statistics/index', '数据统计', true, { activeMenu: '/activityManage/clockInGame/activityList' }),
      ]
    },
    {
      path: '/activityManage/storeActivity',
      name: 'activityManage_storeActivity',
      component: emptyRouterView,
      meta: {
        title: '门店活动',
        roles: ['activityManageStoreActivity']
      },
      redirect: '/activityManage/storeActivity/index/index',
      children: [
        makeSubPage('activityManage/storeActivity/index/index', '活动配置', false),
        makeSubPage('activityManage/storeActivity/record/index', '活动记录', false),
      ]
    },
    {
      path: '/activityManage/shareLink',
      name: 'activityManage_shareLink',
      component: emptyRouterView,
      meta: {
        title: '分享链路',
        roles: ['activityManage_shareLink']
      },
      redirect: '/activityManage/shareLink/index',
      children: [
        makeSubPage('activityManage/shareLink/index', '分享链路', false),
      ]
    },
    {
      path: '/activityManage/machineAc',
      name: 'activityManage_machineAc',
      component: emptyRouterView,
      meta: {
        title: '派样机活动',
        roles: ['activityManageMachineAc']
      },
      redirect: '/activityManage/machineAc/index/index',
      children: [
        makeSubPage('activityManage/machineAc/index/index', '机器管理', false),
        makeSubPage('activityManage/machineAc/adminUser/index', '管理员', false),
        makeSubPage('activityManage/machineAc/activity/index', '活动管理', false),
        makeSubPage('activityManage/machineAc/order/index', '订单记录', false),
      ]
    },
    {
      path: '/activityManage/bhftSignin',
      name: 'activityManage_bhftSignin',
      component: emptyRouterView,
      meta: {
        title: '签到礼（25/3）',
        roles: ['activityManagebhftSignin']
      },
      redirect: '/activityManage/bhftSignin/index/index',
      children: [
        makeSubPage('activityManage/bhftSignin/activity/index', '活动管理', false),
        makeSubPage('activityManage/bhftSignin/administrator/index', '管理员维护', false),
        makeSubPage('activityManage/bhftSignin/record/index', '领取记录', false),
      ]
    },
    {
      path: '/activityManage/bhfExam',
      name: 'activityManage_bhfExam',
      component: emptyRouterView,
      meta: {
        title: 'BA考试',
        roles: ['activityManagebhfExam']
      },
      redirect: '/activityManage/bhftExam/activity/index',
      children: [
        makeSubPage('activityManage/bhftExam/activity/index', '试卷管理', false),
        makeSubPage('activityManage/bhftExam/questionsConfig/index', '试题管理', false),
        makeSubPage('activityManage/bhftExam/statistics/index', '数据统计', false),
      ]
    },
    {
      path: '/activityManage/dataExport',
      name: 'activityManage_dataExport',
      component: emptyRouterView,
      meta: {
        title: '活动数据导出',
        roles: ['activityManageExport']
      },
      redirect: '/activityManage/dataExport/activity/index',
      children: [
        makeSubPage('activityManage/dataExport/activity/index', '活动数据导出', false),
      ]
    },
    // refs ISSUE-167 类 618 转盘活动（多活动配置 + 7-8 奖品 + 权重抽取）
    {
      path: '/activityManage/lotteryAct',
      name: 'activityManage_lotteryAct',
      component: emptyRouterView,
      meta: {
        title: '转盘抽奖活动',
        roles: ['activityManageLotteryAct']
      },
      redirect: '/activityManage/lotteryAct/activity/index',
      children: [
        makeSubPage('activityManage/lotteryAct/activity/index', '活动管理', false),
        makeSubPage('activityManage/lotteryAct/record/index', '领取记录', false),
      ]
    },
    // roles 就是sys_menu的code 字段
    // name 就是具体文件里面的路由名字 routeData
  ]
}

export default activityRouter
