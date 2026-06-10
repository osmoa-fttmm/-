import Layout from '@/layout'
import emptyRouterView from '@/layout/emptyRouterView'
import {
  makeSubPage
} from '../tool'

const trainRouter = {
  path: '/train',
  name: 'train',
  component: Layout,
  meta: {
    title: '培训通',
    icon: 'room',
    breadcrumb: true,
    roles: ['train']
  },
  redirect: 'noRedirect',
  children: [
    {
      path: '/train/announcementConfig',
      name: 'train_announcementConfig',
      component: emptyRouterView,
      meta: {
        title: '公告发布',
        roles: ['announcementConfig']
      },
      redirect: '/train/announcementConfig/index',
      children: [
        makeSubPage('train/announcementConfig/index', '公告发布', false),
      ]
    },
    {
      path: '/train/questionsConfig',
      name: 'train_questionsConfig',
      component: emptyRouterView,
      meta: {
        title: '试题管理',
        roles: ['questionsConfig']
      },
      redirect: '/train/questionsConfig/index',
      children: [
        makeSubPage('train/questionsLabelConfig/index', '试题标签管理', false),
        makeSubPage('train/questionsConfig/index', '试题管理', false),
      ]
    },
    {
      path: '/train/examsConfig',
      name: 'train_examsConfig',
      component: emptyRouterView,
      meta: {
        title: '考试管理',
        roles: ['examsConfig']
      },
      redirect: '/train/examsConfig/index',
      children: [

        makeSubPage('train/examsConfig/index', '试卷管理', false),
        makeSubPage('train/examsActivityConfig/index', '限时考试活动配置', false),
        makeSubPage('train/examsReocrdConfig/index', '用户考试记录', false),
        makeSubPage('train/mistakeConfig/index', '用户错题本记录', false),
      ]
    },
    {
      path: '/train/multimediaConfig',
      name: 'train_multimediaConfig',
      component: emptyRouterView,
      meta: {
        title: '多媒体资源管理',
        roles: ['multimediaConfig']
      },
      redirect: '/train/multimediaConfig/index',
      children: [
        makeSubPage('train/multimediaConfig/index', '多媒体资源配置', false),
      ]
    },
    {
      path: '/train/downloadConfig',
      name: 'train_downloadConfig',
      component: emptyRouterView,
      meta: {
        title: '下载资源管理',
        roles: ['downloadConfig']
      },
      redirect: '/train/downloadConfig/index',
      children: [
        makeSubPage('train/downloadConfig/index', '下载资源配置', false),

      ]
    },
    {
      path: '/train/lecturerConfig',
      name: 'train_lecturerConfig',
      component: emptyRouterView,
      meta: {
        title: '讲师管理',
        roles: ['lecturerConfig']
      },
      redirect: '/train/lecturerConfig/index',
      children: [
        makeSubPage('train/lecturerConfig/index', '讲师配置', false),
      ]
    },
    {
      path: '/train/certificateConfig',
      name: 'train_certificateConfig',
      component: emptyRouterView,
      meta: {
        title: '完课证书管理',
        roles: ['certificateConfig']
      },
      redirect: '/train/certificateConfig/index',
      children: [
        makeSubPage('train/certificateConfig/index', '完课证书配置', false),
        makeSubPage('train/certificateRecordConfig/index', '发放记录', false),
      ]
    },
    {
      path: '/train/incentiveTemplateConfig',
      name: 'train_incentiveTemplateConfig',
      component: emptyRouterView,
      meta: {
        title: '激励模板管理',
        roles: ['incentiveTemplateConfig']
      },
      redirect: '/train/incentiveTemplateConfig/index',
      children: [
        makeSubPage('train/incentiveTemplateConfig/index', '激励模板配置', false),
      ]
    },
    {
      path: '/train/courseClassificationConfig',
      name: 'train_courseClassificationConfig',
      component: emptyRouterView,
      meta: {
        title: '课程拓展管理',
        roles: ['courseClassificationConfig']
      },
      redirect: '/train/courseClassificationConfig/index',
      children: [
        makeSubPage('train/courseClassificationConfig/index', '课程分类配置', false),
        // makeSubPage('train/courseConfig/index', '课程管理', false),
        makeSubPage('train/coursePath/index', '课程路线配置', false),
        makeSubPage('train/popularCourseConfig/index', '受欢迎课程配置', false),
      ]
    },

    {
      path: '/train/courseConfig',
      name: 'train_courseConfig',
      component: emptyRouterView,
      meta: {
        title: '课程管理',
        roles: ['courseConfig']
      },
      redirect: '/train/courseConfig/index',
      children: [
        makeSubPage('train/courseConfig/index', '课程配置', false),
        makeSubPage('train/courseRecordConfig/index', '用户学习记录', false),
      ]
    },
    {
      path: '/train/userTitleConfig',
      name: 'train_userTitleConfig',
      component: emptyRouterView,
      meta: {
        title: '头衔管理',
        roles: ['userTitleConfig']
      },
      redirect: '/train/userTitleConfig/index',
      children: [
        makeSubPage('train/userTitleConfig/index', '头衔配置', false),
        makeSubPage('train/userTitleRecordConfig/index', '发放记录', false),
      ]
    },
    {
      path: '/train/clockInConfig',
      name: 'train_clockInConfig',
      component: emptyRouterView,
      meta: {
        title: '打卡活动管理',
        roles: ['clockInConfig']
      },
      redirect: '/train/clockInConfig/index',
      children: [
        makeSubPage('train/clockInConfig/index', '活动配置', false),
        makeSubPage('train/clockInRecordConfig/index', '记录管理', false),
      ]
    },
    {
      path: '/train/trainSignInConfig',
      name: 'train_trainSignInConfig',
      component: emptyRouterView,
      meta: {
        title: '签到管理',
        roles: ['trainSignInConfig']
      },
      redirect: '/train/trainSignInConfig/index',
      children: [
        makeSubPage('train/trainSignInConfig/index', '签到活动配置', false),
        makeSubPage('train/trainFeedbackConfig/index', '评估问卷模板配置', false),
        makeSubPage('train/trainSignInRecordConfig/index', '活动签到记录', false),
        makeSubPage('train/everydaySignInConfig/index', '日常签到记录', false),
      ]
    },
    {
      path: '/train/trainFriendShareRecordConfig',
      name: 'train_trainFriendShareRecordConfig',
      component: emptyRouterView,
      meta: {
        title: '朋友圈动态',
        roles: ['trainFriendShareRecordConfig']
      },
      redirect: '/train/trainFriendShareRecordConfig/index',
      children: [
        makeSubPage('train/trainFriendShareRecordConfig/index', '朋友圈动态', false),
      ]
    },
  ]
}

export default trainRouter
