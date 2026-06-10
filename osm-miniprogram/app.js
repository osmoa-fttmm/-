import create from '/utils/create.js'
import store from '/store/index.js'
import subapi from '/api/subapi'
import mrzzapi from '/apimrzz/mrzzapi'
const exchangeGiftsApi = require('./apimrzz/modules/exchangeGifts')
const fansStoreAlignApi = require('./apimrzz/modules/fansStoreAlign')
const mrzzApiPub = require('./apimrzz/apiPub')
import { config } from 'config.js'

// 正式版本禁用 console 输出，避免日志泄露和性能开销
if (__wxConfig.envVersion === 'release') {
  const noop = function () {}
  console.log = noop
  console.info = noop
  console.debug = noop
  console.warn = noop
}
const moment = require('/utils/moment.min.js');
import Dialog from '/miniprogram_npm/@vant/weapp/dialog/dialog.js';
import Toast from '/miniprogram_npm/@vant/weapp/toast/toast.js';
import util from '/utils/util.js'

App({
  // 全局数据
  globalData: {
    tabIndex: 0,
    nowRecord: {},
    linkParams: {},
    receivingMessage: {},         //填写的地址信息
    subscribeRules: '',           //预约规则
    goGameKey: true,              //跳转24好玩开关
    isFrom: '',                   //是否从直播外链分享进入
    isOutpage: false,             //是否在核销界面跳出
    tiemLineObj: {},              //朋友圈分享数据
    ColorList: [{
      title: '嫣红',
      name: 'red',
      color: '#e54d42'
    },
    {
      title: '桔橙',
      name: 'orange',
      color: '#f37b1d'
    },
    {
      title: '明黄',
      name: 'yellow',
      color: '#fbbd08'
    },
    {
      title: '橄榄',
      name: 'olive',
      color: '#8dc63f'
    },
    {
      title: '森绿',
      name: 'green',
      color: '#39b54a'
    },
    {
      title: '天青',
      name: 'cyan',
      color: '#1cbbb4'
    },
    {
      title: '海蓝',
      name: 'blue',
      color: '#0081ff'
    },
    {
      title: '姹紫',
      name: 'purple',
      color: '#6739b6'
    },
    {
      title: '木槿',
      name: 'mauve',
      color: '#9c26b0'
    },
    {
      title: '桃粉',
      name: 'pink',
      color: '#e03997'
    },
    {
      title: '棕褐',
      name: 'brown',
      color: '#a5673f'
    },
    {
      title: '玄灰',
      name: 'grey',
      color: '#8799a3'
    },
    {
      title: '草灰',
      name: 'gray',
      color: '#aaaaaa'
    },
    {
      title: '墨黑',
      name: 'black',
      color: '#333333'
    },
    {
      title: '雅白',
      name: 'white',
      color: '#ffffff'
    },
    ]
  },

  // 全局只执行一次
  onLaunch: function (options) {

    // 全局未捕获 Promise 拒绝监听 — 防止网络错误/API 异常静默失败
    wx.onUnhandledRejection(function (res) {
      console.error('[Unhandled Rejection]', res.reason)
    })

    // 获取设备信息（仅调用一次，缓存到 store）
    this._initDeviceInfo();

    // 场景值
    if (options.scene) {
      store.data.scene = options.scene;
    }

    // 更新小程序版本
    if (options.scene == 1154 || options.scene == 1155) {
      this.globalData.tiemLineObj = options.query
      if (options.scene == 1155) {
        this.updateApp();
      }
    } else {
      this.updateApp();
    }

    // 获取一些基本静态配置json数据
    this.getSiteDatas();

    // 判断当前小程序运行体验环境
    if (typeof __wxConfig == "object") {
      store.data.xcxVersion = __wxConfig.envVersion;
    }

    // 启动时预取隐私条款，缓存到本地（ISSUE-074：用户隐私页 stale-while-revalidate）
    this._prefetchPrivacy();
  },

  // 启动预取隐私条款并缓存（ISSUE-074）
  _prefetchPrivacy: function () {
    try {
      subapi.home.getPrivacy({}).then(function (res) {
        if (res.err == 0 && res.data && res.data.list && res.data.list.length > 0) {
          var raw = res.data.list[0].privacy || ''
          var html = raw.replace(/\<p>/gi, '<p class="p-txt">')
          wx.setStorageSync('osm_privacy_content', {
            content: html,
            updatedAt: Date.now()
          })
        }
      }).catch(function () {})
    } catch (e) {}
  },

  // 初始化设备信息（合并原 getDeviceSize + 企微环境检测，只调用一次 getWindowInfo/getDeviceInfo）
  _initDeviceInfo: function () {
    try {
      const windowInfo = wx.getWindowInfo()
      const deviceInfo = wx.getDeviceInfo()
      const { screenWidth, screenHeight, safeArea, statusBarHeight } = windowInfo
      const { bottom } = safeArea
      const model = deviceInfo.model || ''
      const brand = deviceInfo.brand || ''
      store.data.topLift = statusBarHeight || 0
      store.data.screenWidth = screenWidth
      store.data.screenHeight = screenHeight
      store.data.systemInfo = { ...windowInfo, ...deviceInfo }
      store.data.isIos = model.indexOf('iPhone') != -1
      store.data.bottomLift = store.data.isIos ? screenHeight - bottom : 0
      var _reg = new RegExp("^(" + brand + ")\\s*");
      store.data.deviceModel = brand + ' ' + model.replace(_reg, '')
      // 企业微信环境检测：environment 或 wx.qy 存在即为企微
      if (deviceInfo.environment == 'wxwork' || (typeof wx.qy !== 'undefined')) {
        store.data.isWxWork = true;
      }
    } catch (e) {
      console.error('_initDeviceInfo failed:', e)
      store.data.bottomLift = 0
    }
  },

  //更新小程序版本
  updateApp: function () {
    // wx.getUpdateManager() 基础库 1.9.90 开始支持，低版本需做兼容处理。
    // 获取全局唯一的版本更新管理器，用于管理小程序更新。关于小程序的更新机制
    // https://developers.weixin.qq.com/miniprogram/dev/api/base/update/wx.getUpdateManager.html
    const updateManager = wx.getUpdateManager()
    updateManager.onUpdateReady(function () {
      wx.showModal({
        title: '更新提示',
        content: '新版本已经准备好，是否重启应用？',
        success: function (res) {
          if (res.confirm) {
            // 新的版本已经下载好，调用 applyUpdate 应用新版本并重启
            updateManager.applyUpdate()
          }
        }
      })
    })
  },

  // 获取一些基本静态配置json数据
  getSiteDatas() {
    // 加Math.random() * 10000是为了解决缓存问题,确保每次都是最新的
    wx.request({
      url: config.datasUrl + 'configData.json?v=' + Math.random() * 10000,
      enableHttp2: true,
      dataType: 'json',
      header: {
        'content-type': 'application/x-www-form-urlencoded'
      },
      // 静态全局配置
      success: function (res) {
        store.data.siteResources = res.data;
      }
    })
  },

  // 生命周期函数--监听小程序显示
  onShow: function (options) {
    let that = this;

    // 登录
    that.login();

    // 检查登录，判断login是否执行完毕
    that.checkLogin(function () {
      // 记录 inviteStoreId 用于埋点/分享回流
      if (options.query.storeId) {
        store.data.inviteStoreId = options.query.storeId;
      }
      // [2026-05-02] 门店校正：POS belong_counter_code 实体店 → URL storeId 实体店 → fallback 800fd...
      // 替代旧"URL 携带 storeId 且本身无门店时直接 updateFans"分支，
      // 后端按优先级链决策，仅在 fans.store_id 空 / 当前门店 is_offline=2 时介入
      that.alignFansStore(store.data.openid, options.query.storeId || '');
      // 获取头部logo
      that.getLogo();
      // 获取分享图
      that.getShareImage();
    });

    // 如果非小程序会员，隐藏分享按钮（仅注册一次，防止 onShow 重复添加监听器）
    if (!this._routeShareHandler) {
      this._routeShareHandler = function () {
        if (!store.data.isVip) {
          wx.hideShareMenu()
        } else {
          wx.showShareMenu({
            withShareTicket: true
          })
        }
      }
      wx.onAppRoute(this._routeShareHandler)
    }

    // 活动临时代码（私域，后续需要规划成后台功能）
    // 腾讯问卷半屏打开返回处理
    if (options.referrerInfo && options.referrerInfo.appId == 'wxebadf544ddae62cb' && options.scene == 1038) {
      if (options.referrerInfo.extraData && options.referrerInfo.extraData.status && options.query && options.query.id) {
        if (options.referrerInfo.extraData.status == 'answered' && options.query.id == '304d310f8aae4621a1f0610c270c7e6a') {
          // 回答问卷发放奖励
          that.sendGift('4ca71a7e84e64cb28e8eb66a4b8ca584');
        }
      }
    }
  },

  //登录
  login() {
    let that = this;
    subapi.login({}).then(function (res) {
      if (res.err == 0) {
        // 登录成功
        that.sceneLog(res.data.openid);
        // 测试的时候此处可进行openid赋值，但是在提审时，要将此处注释掉
        // res.data.openid = 'oD4jk5Lf0ln-HGoGeml9LpJBQ0ds';
        store.data.openid = res.data.openid;
        store.data.unionid = res.data.unionid;
        store.data.fansType = res.data.fansType;

        // 获取详情信息
        subapi.personal.getLoginDetail({ openid: res.data.openid }).then(function (res) {
          if (res.err == 0) {
            res.data.signature = res.data.signature ? that.signBranch(res.data.signature, 20) : '';
            store.data.userInfo = res.data;
            store.data.registerTime = moment(res.data.createAt).format('YYYY-MM');
            // 更新封禁、会员状态
            that.setUserPower(res.data);
            // 已失效账户：登录后立即拦截到失效页
            if (res.data.accountStatus == '3') {
              wx.reLaunch({ url: '/pages/personal/deactivated/index' });
              return;
            }
            // 检查是否有待审核的失效申请
            if (res.data.accountStatus != '3') {
              mrzzApiPub.getAjax('get', 'api/fans_deactivate/status', { openid: store.data.openid })
                .then(function(res) {
                  if (res.code == 1 && res.data && res.data.hasApply && res.data.status == 'pending') {
                    store.data.isPendingDeactivate = true;
                  } else {
                    store.data.isPendingDeactivate = false;
                  }
                }).catch(function() {});
            }
            that.getUserOtherInfo(res.data.openid);
          }
          store.data.isLogin = true;
          // 企业微信环境：静默获取企业微信身份和手机号
          if (store.data.isWxWork) {
            that.syncWxWorkUserInfo();
          }
          // 设置全局分享行为
          that.myShare();
        })
      } else {
        that.myShowToast(res.msg)
      }
    })
  },

  /**
   * 企业微信环境：用 wx.qy.login 获取 code，发给后端同步手机号等信息
   * 完全静默，不需要用户操作
   */
  syncWxWorkUserInfo() {
    // 如果页面已标记要自行管理 wx.qy.login（如企微聊天工具栏场景），跳过避免 session 冲突
    if (this.globalData._skipWecomSync) return;
    if (typeof wx.qy === 'undefined' || typeof wx.qy.login !== 'function') return;
    var that = this
    wx.qy.login({
      success: function (res) {
        if (res.code) {
          var mrzzapi = require('./apimrzz/mrzzapi.js');
          mrzzapi.wecom.code2Session({ code: res.code }).then(function (result) {
            if (result.code == 200) {
              console.log('[WxWork] 企业微信身份同步成功:', result.data);
              that.globalData._wecomSessionReady = true;
            }
          }).catch(function () {});
        }
      },
      fail: function () {
        console.log('[WxWork] wx.qy.login 调用失败');
      }
    });
  },

  // 场景值上报（同一 scene 只上报一次）
  // 1154 场景值不上报
  sceneLog(openid) {
    let scene = store.data.scene
    if (this._lastSceneLogged === scene) return
    this._lastSceneLogged = scene
    let odata = { openid: openid, scene: scene }
    mrzzApiPub.getAjax('post', 'api/log.login_scene_log/addLog', odata).catch(() => {});
  },

  //用户封禁、身份等信息
  setUserPower(datas) {
    store.data.isBan = datas.accountStatus == '2' ? true : false;
    store.data.isVip = datas.phone ? true : false;
    store.data.userIdentity = datas.shoppingGuide;
    store.data.isGuide = datas.shoppingGuide == '1' ? true : false;
    store.data.isDeactivated = datas.accountStatus == '3' ? true : false;
  },

  /* ================================================================
   *  POS（秉坤）会员 —— 全局工具方法
   *  统一走 PHP 后端代理 pos.proxy，token 由后端自动管理
   * ================================================================ */

  /** 检查手机号是否已注册 POS 会员，返回 { isMember, memberCode, data } */
  checkPOSMember(phone) {
    return new Promise((resolve) => {
      if (!phone) { resolve({ isMember: false, memberCode: '', data: null }); return }
      subapi.offlineMember({ mobile: phone }).then(res => {
        if (res.err === 0 && res.data && res.data.memberCode) {
          resolve({ isMember: true, memberCode: res.data.memberCode, data: res.data })
        } else {
          resolve({ isMember: false, memberCode: '', data: null })
        }
      }).catch(() => {
        resolve({ isMember: false, memberCode: '', data: null })
      })
    })
  },

  /**
   * 静默注册 POS 会员（无感，失败不影响主流程）
   * 通过 PHP 后端 pos.proxy/memberRegister 代理，token 由后端自动管理
   * @param {Object} opts - { name, gender, mobilePhone, birthYear, birthDay, nickName }
   * @returns {Promise<{ success, memberCode, msg }>}
   */
  async silentRegisterPOS(opts = {}) {
    const phone = opts.mobilePhone || store.data.userInfo.phone
    if (!phone) return { success: false, memberCode: '', msg: '无手机号' }

    try {
      // 先查是否已注册
      const check = await this.checkPOSMember(phone)
      if (check.isMember) {
        return { success: true, memberCode: check.memberCode, msg: '已是会员' }
      }

      const now = new Date()
      const pad = n => String(n).padStart(2, '0')
      const joinDate = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`

      // 从 store.data.userInfo 智能补全缺省字段
      const ui = store.data.userInfo || {}
      let autoGender = opts.gender || '0'
      if (autoGender === '0' && (ui.sex == 1 || ui.sex == 2)) {
        autoGender = String(ui.sex)
      }
      let autoBirthYear = opts.birthYear || ''
      let autoBirthDay = opts.birthDay || ''
      if ((!autoBirthYear || !autoBirthDay) && ui.birthday) {
        const bParts = String(ui.birthday).split(/[-/T]/)
        if (bParts.length >= 3) {
          if (!autoBirthYear) autoBirthYear = bParts[0]
          if (!autoBirthDay) autoBirthDay = bParts[1].padStart(2, '0') + bParts[2].substring(0, 2).padStart(2, '0')
        }
      }

      // [ISSUE-110] 派生 organizationId + 开卡门店三件套（POS 后台开卡门店/省市区列依赖）
      // 优先级：opts → userInfo.storeId/inviteStoreId → 兜底 WECHAT_DEFAULT(200611/29963609965/美如珍珠线上店)
      // R7 真调验证：仅传 organizationId 时 POS 不派生 openCardCounter*，必须显式传三件套
      let organizationId = opts.organizationId || ''
      let openCardCounterCode = ''
      let openCardCounterName = ''
      if (!organizationId) {
        const sid = (ui && ui.storeId) || store.data.inviteStoreId || ''
        if (sid) {
          try {
            const r = await mrzzapi.posProxy.resolveOrgIdByStoreId({ id: sid })
            if (r && r.code === 200 && r.data && r.data.offline_org_id) {
              organizationId = String(r.data.offline_org_id)
              openCardCounterCode = String(r.data.counter_code || '')
              openCardCounterName = String(r.data.name || '')
            }
          } catch (e) {
            console.warn('resolveOrgIdByStoreId error:', e)
          }
        }
      }
      // [ISSUE-110] WECHAT_DEFAULT = 200611/29963609965/美如珍珠线上店
      // 业务语义：承接线上流量的容器，客户实际到店消费后 POS 会自动改写归属/开卡门店
      if (!organizationId) {
        organizationId = '29963609965'
        openCardCounterCode = '200611'
        openCardCounterName = '美如珍珠线上店'
      }

      // 走 PHP 代理注册，token 由后端自动管理
      const res = await mrzzapi.posProxy.memberRegister({
        name: opts.name || opts.nickName || (ui.nickName ? decodeURIComponent(ui.nickName) : ''),
        gender: autoGender,
        mobilePhone: phone,
        birthYear: autoBirthYear,
        birthDay: autoBirthDay,
        joinDate,
        channelCode: 'PPMiniProgram',
        learnChannelCode: 'FRIEND_RECOMMENDATION',
        recommenderMemberCode: '',
        recommendMobilePhone: '',
        openId: store.data.openid || '',
        unionId: store.data.userInfo.unionId || '',
        appId: 'wx64ea00b2682cff9f',
        weChatNickName: store.data.userInfo.nickName || '',
        callerSource: 'ChiefClouds',
        counterCodeBelonging: '',
        organizationId,
        // [ISSUE-110 R7] 开卡门店三件套（用户决策"开卡=归属"，新注册会员立即在 POS 后台显示开卡门店）
        openCardCounterId: organizationId,
        openCardCounterCode,
        openCardCounterName,
      })

      console.log('silentRegisterPOS response:', JSON.stringify(res).substring(0, 300))

      // PHP 代理返回 { err: 0, data: { returnCode, returnContent, returnMsg } }
      // 注册接口保留 returnCode 以便前端判断 CECO003/CECO004 等业务码
      if (res && res.err == 0 && res.data) {
        const d = res.data
        if (d.returnCode === '0') {
          const memberCode = d.returnContent ? d.returnContent.memberCode : ''
          return { success: true, memberCode, msg: '注册成功' }
        } else if (d.returnCode === 'CECO003' || d.returnCode === 'CECO004') {
          // 已存在视为成功
          const memberCode = (d.returnContent && d.returnContent.memberCode) || ''
          return { success: true, memberCode, msg: '已是会员' }
        } else {
          const errMsg = d.returnMsg || 'POS注册失败'
          console.warn('silentRegisterPOS business error:', errMsg)
          return { success: false, memberCode: '', msg: errMsg }
        }
      } else {
        const errMsg = (res && res.msg) || 'POS注册失败'
        console.warn('silentRegisterPOS error:', errMsg)
        return { success: false, memberCode: '', msg: errMsg }
      }
    } catch (err) {
      console.warn('silentRegisterPOS error:', err)
      return { success: false, memberCode: '', msg: err.message || '注册异常' }
    }
  },

  /**
   * [2026-05-02] 门店校正
   * POS belong_counter_code 实体店 → URL storeId 实体店 → fallback 美如珍珠线上店
   * - 已绑实体 → 后端 changed=false，本地不动
   * - 命中改写 → 把后端返回的 fans 五件套 merge 进 store.data.userInfo
   * 异常静默吞掉，不影响登录主流程
   */
  alignFansStore(openid, urlStoreId) {
    let that = this;
    if (!openid) return;
    fansStoreAlignApi.run({ openid: openid, urlStoreId: urlStoreId || '' })
      .then(function (res) {
        if (res && res.code === 1 && res.data && res.data.changed && res.data.fans) {
          const f = res.data.fans;
          const ui = store.data.userInfo || {};
          // 仅覆盖门店相关五件套 + phone（其他业务字段保留）
          store.data.userInfo = Object.assign({}, ui, {
            storeId: f.storeId || '',
            storeProvince: f.storeProvince || '',
            storeCity: f.storeCity || '',
            storeArea: f.storeArea || '',
            csStore: f.csStore || '',
          });
          console.log('[fansStoreAlign] changed source=' + res.data.source +
            ' from=' + res.data.fromStoreId + ' to=' + res.data.toStoreId);
        }
      })
      .catch(function (err) {
        console.warn('[fansStoreAlign] error:', err && err.msg || err);
      });
  },

  // 获取用户其他信息
  getUserOtherInfo(openid) {
    mrzzapi.fans.getUserOtherInfo(openid).then(res => {
      let earn_credit = res.earn_credit ? res.earn_credit : 0;
      let spend_credit = res.spend_credit ? res.spend_credit : 0;
      let posts = res.posts ? res.posts : 0;
      let favorites = res.favorites ? res.favorites : 0;
      let followers = res.followers ? res.followers : 0;
      let fans = res.fans ? res.fans : 0;
      // 存入storage
      wx.setStorage({
        key: 'userOtherInfo',
        data: {
          earn_credit: earn_credit,
          spend_credit: spend_credit,
          posts: posts,
          favorites: favorites,
          followers: followers,
          fans: fans
        },
      })
    }).catch(err => {
      console.error('[getUserOtherInfo失败]', err)
    })
  },

  // 全局分享
  myShare: function () {
    let that = this;
    that.setShare();
    // 监听小程序页面栈的变化,重新设置分享（仅注册一次）
    if (!this._routeMyShareHandler) {
      this._routeMyShareHandler = function () {
        that.setShare()
      }
      wx.onAppRoute(this._routeMyShareHandler)
    }
  },

  // 设置全局分享
  setShare() {
    var pages = getCurrentPages(),
      view = pages[pages.length - 1],
      data;
    if (
      view &&
      view.onShareAppMessage &&
      view.route.indexOf('gatherLike') == -1 &&
      view.route.indexOf('leaderBoard') == -1 &&
      view.route.indexOf('lottery') == -1 &&
      view.route.indexOf('pullNew') == -1 &&
      view.route.indexOf('questionnaire') == -1 &&
      view.route.indexOf('signin') == -1 &&
      view.route.indexOf('home/detail') == -1 &&
      view.route.indexOf('bargain/detail') == -1 &&
      view.route.indexOf('bargain/index') == -1 &&
      view.route.indexOf('collage/index') == -1 &&
      view.route.indexOf('collage/collageStart') == -1 &&
      view.route.indexOf('collage/joins') == -1 &&
      view.route.indexOf('blindBox/index') == -1 &&
      view.route.indexOf('/games/') == -1 &&
      view.route.indexOf('taskCenter/index') == -1 &&
      view.route.indexOf('promotion/index') == -1 &&
      view.route.indexOf('integral/prefecture') == -1 &&
      view.route.indexOf('subscribe/newProduct/index') == -1 &&
      view.route.indexOf('subscribe/nurse/index') == -1 &&
      view.route.indexOf('weblink/index') == -1 &&
      view.route.indexOf('home/themeHub/index') == -1 &&
      view.route.indexOf('packagePerson/pages/index/retention') == -1 &&
      view.route.indexOf('packagePerson/pages/Custom/wecom') == -1 &&
      view.route.indexOf('packagePerson/pages/activity/top') == -1 &&
      view.route.indexOf('packagePerson/pages/muyu/card') == -1 &&
      view.route.indexOf('game/pages/game/index') == -1 &&
      view.route.indexOf('packagePerson/pages/muyu/index') &&
      view.route.indexOf('skinTest/pages/skinTest/index') &&
      view.route.indexOf('packagePerson/pages/ai/picturn') &&
      view.route.indexOf('packagePerson/pages/qixi/index') &&
      view.route.indexOf('packagePerson/pages/qixi/data') &&
      view.route.indexOf('packagePerson/pages/transfer/gift') &&
      view.route.indexOf('packagePerson/pages/transfer/index') &&
      view.route.indexOf('packagePerson/pages/midautumnfestival/index') &&
      view.route.indexOf('packagePerson/pages/pfglonye/re') == -1 &&
      view.route.indexOf('saleAct/pages/bhfto/infoput') == -1 &&
      view.route.indexOf('saleAct/pages/bhftsignin/acmain') == -1 &&
      view.route.indexOf('saleAct/pages/bhff/index') == -1 &&
      view.route.indexOf('saleAct/pages/bhfqa/index') == -1 &&
      view.route.indexOf('saleAct/pages/bhfmother/index') == -1 &&
      view.route.indexOf('saleAct/pages/bhsl/index') == -1 &&
      view.route.indexOf('saleAct/pages/bhsl/punchcard') == -1 &&
      view.route.indexOf('packagePerson/pages/activity/tfExhcange') == -1 &&
      view.route.indexOf('packagePerson/pages/2025_NewYear_Event/index') == -1 &&
      view.route.indexOf('packagePerson/pages/2025_Spring_Festical/index') == -1 &&
      view.route.indexOf('packagePerson/pages/2026_03_Share/index') == -1
    ) {
      data = view.data;
      if (!data.isOverShare) {
        data.isOverShare = true;
        view.onShareAppMessage = function () {
          if (view.route.indexOf('prod/proDetail') != -1 || view.route.indexOf('brand/detail') != -1 || view.route.indexOf('bargain/helper') != -1) {
            store.data.isTapShare = true
          }
          return {
            title: '即刻加入欧诗漫',
            imageUrl: store.data.siteResources.shareImg,
            path: '/pages/home/index?redirectUrl=' + encodeURIComponent("/pages/index/index") + '&inviteOpenid=' + store.data.openid + (store.data.userInfo.storeId ? '&storeId=' + store.data.userInfo.storeId : '')    //分享页面地址
          };
        }
      }
    }
  },

  // 判断是否登录完成
  // 通过回调函数判断是否拿到个人信息，如果没有拿到，就一直循环
  checkLogin: function (cb) {
    if (store.data.isLogin) {
      cb();
    } else {
      let timers = setInterval(function () {
        if (store.data.isLogin) {
          clearInterval(timers);
          cb();
        }
      }, 20)
    }
  },

  //获取头部logo
  getLogo() {
    subapi.home.getHeadImg({}).then(function (res) {
      if (res.err == 0 && res.data.list.length > 0) {
        store.data.logo = res.data.list[0].logoUrl + ''
      }
    })
  },

  // 获取分享图
  // 覆盖小程序的默认分享图
  getShareImage() {
    subapi.getShareImg({}).then(function (res) {
      if (res.err == 0 && res.data.list.length > 0) {
        store.data.siteResources.shareImg = res.data.list[0].shareImage + '?'
      }
    })
  },

  // 发放奖励（积分商城礼物兑换）
  sendGift(giftId, openid) {
    const uid = openid || store.data.openid
    return exchangeGiftsApi.addExchangeGifts(uid, giftId).then(res => {
      if (res.code === 1) {
        return res
      } else {
        app.myShowToast(res.msg || '领取失败')
        return Promise.reject(res)
      }
    }).catch(err => {
      if (!err.msg) app.myShowToast('网络异常，请稍后再试')
      return Promise.reject(err)
    })
  },

  /**
   * 共用方法
   * 1.腾讯地图路线规划
   * 2.行为上报（部分完成）
   * 3.提示注册/封禁弹窗，限制某些功能需要注册手机号或者非封禁用户才能使用
   * 4.中奖和兑换订阅信息
   * 5.小程序判断是否对相册授权
   * 6.转发记录、生成海报记录
   * 7.上传文件
   * 8.获取用户手机号
   * 9.获取用户信息
   * 10.校验相册授权
   * 11.保存图片到相册
   * 12.统计活动参与人数
   * 13.新增活动访问记录
   * 14.新增活动分享记录
   * 15.新增浏览时长，手机型号记录
   * 16.千人千面判断权限
   * 17.不满足千人千面条件，弹窗提示
   * 18.砍价/拼团完成/结束提示（用于非即时可见活动）
   * 19.砍价、拼团发起判断绑定门店
   * 20.记录分享进入
   * 21.操作按钮是否加禁点蒙层
   * 22.跳转24好玩（24好玩已下架）
   * 23.获取24好玩token（24好玩已下架）
   * 24.开屏广告、banner、热门内容、首页弹窗等 链接跳转判断
   * 25.活动开始结束时间判断
   * 26.接口错误提示
   * 27.复制文本
   * 28.预约统计
   * 29.检查企微群组条件
   * 30.获取企微落地页数据
   * 31.获取企微落地页数据
   * 32.更新fans表的百货会员信息 (可优化)
   * 33.打标签 (可优化)
   * 34.获取个性化模板名称
   * 35.是否为百货会员 (可优化)
   * 36.删除标签 (可优化)
   * 37.查询黑珍珠会员近6个月是否有购买记录 (可优化)
   * 38.返回上一页或者回到首页
   * 39.培训通课程list格式化
   * 40.页面跳转
   * 41.发放积分商城礼品
   */

  //导航（调起原生地图）
  onRoutePlan(storeInfo) {
    wx.openLocation({
      latitude: parseFloat(storeInfo.lat),
      longitude: parseFloat(storeInfo.lng),
      name: storeInfo.name || '',
      address: storeInfo.address || '',
      scale: 16
    });
  },

  // 行为上报（部分完成）
  trackTimeLine(data) {
    wx.request({
      url: 'https://api.osmyxy.com/v1/log.timeline/uploadData',
      data: data,
      header: { 'content-type': 'application/json' },
      method: 'POST',
      enableHttp2: true,
      dataType: 'json',
      responseType: 'text',
      success: (result) => {
      }
    });
  },

  // 提示注册/封禁弹窗，限制某些功能需要注册手机号或者非封禁用户才能使用
  showDialog(wherefrom) {
    if (!store.data.isVip) {
      if (store.data.inviteOpenid) {
        let url = '/pages/index/logint' + (store.data.inviteOpenid ? '?inviteOpenid=' + store.data.inviteOpenid : '') + (wherefrom ? '&wherefrom=' + wherefrom : '未定义来源');
        wx.navigateTo({
          url: url
        });
      } else {
        let url = '/pages/index/logint' + (wherefrom ? '?wherefrom=' + wherefrom : '未定义来源');
        wx.navigateTo({
          url: url
        });
      }
      return true
    } else if (store.data.isBan) {
      Dialog.confirm({
        title: '封禁说明',
        message: '对不起，您的账户因为违反我们的使\n用条款，因此账户被封禁',
        confirmButtonText: '我知道了',
        cancelButtonText: '立即申诉',
      }).then(() => {

      }).catch(() => {
        subapi.personal.getAppealStatus({ openid: store.data.openid }).then(function (res) {
          if (res.err == 0) {
            if (res.data > 0) {
              this.myShowToast('您的申诉正在处理中，请耐心等待处理完成')
            } else {
              wx.navigateTo({
                url: '/pages/fans/appeal',
              })
            }
          } else {
            this.myShowToast(res.msg)
          }
        })
      });
      return true
    } else if (store.data.isDeactivated) {
      wx.reLaunch({
        url: '/pages/personal/deactivated/index'
      });
      return true;
    }
  },

  // 中奖和兑换订阅信息
  sendProdDYMessage(cb, type) {
    //type: 1 礼品兑换   2 中实物奖
    let that = this;
    let _id = (type == 2) ? 'z6cNaHhRxaH2q6hSHviM99IByz4xcThiso-KA6CXNjE' : 'J27pII_b6gq2voRrT9lGfRRQdkn88lRHMfH2t0CczjQ';
    let _tmplIds = [_id, '-b7OxlQ04nPj0VCvknVhDBe0wTFvEbXzz-p_VIPWht0', 'pu6f4HGtjUhhgADZumf0j0hmb-KTm4GgKzJmYvR4Fm4']
    wx.requestSubscribeMessage({
      tmplIds: _tmplIds,
      success(res) {
        if (res[_tmplIds[0]] == 'accept') {
          that.myShowToast('订阅成功', 'success');
          if (type == 2 && cb) {
            cb();
          }
        }
        if (type == 1 && cb) { cb() }
      },
      complete() {
        if (type == 1 && cb) { cb() }
      }
    })
  },

  // 小程序判断是否对相册授权
  checksetting() {
    wx.getSetting({
      success(res) {
        if (res.authSetting['scope.writePhotosAlbum'] == undefined) {
          //没有进行过相册授权
          store.data.settingBtnshow = false
        }
        if (res.authSetting['scope.writePhotosAlbum']) {
          //允许相册授权
          store.data.settingBtnshow = false
        }
        if (res.authSetting['scope.writePhotosAlbum'] == false) {
          //拒绝相册的授权
          store.data.settingBtnshow = true
        }
      }
    })
  },

  // 转发记录、生成海报记录
  addForward(datas, cb) {
    let that = this;
    subapi.home.addForward(datas).then(function (res) {
      if (res.err == 0) {
        if (res.data.type == '2') {      //生成海报记录成功
          if (cb) { cb(res) }
        } else {                        //转发记录成功

        }
      } else {
        that.myShowToast(res.msg)
      }
    })
  },

  // 上传文件
  uploadMyFile: function (fpath, type) {
    let _api = (type && type == 'video') ? config.serverUrl + 'core/sys/upload' : config.serverUrl + 'core/sys/uploadSafetyCheck'
    var _doUpload = function (isRetry) {
      return new Promise((resolve, reject) => {
        wx.uploadFile({
          url: _api,
          filePath: fpath,
          name: 'file',
          formData: {},
          header: { Authorization: 'Bearer ' + subapi.getToken() },
          success(res) {
            var needRetry = false
            if (res.statusCode == 401) {
              needRetry = true
            } else {
              try {
                var data = JSON.parse(res.data)
                if (data.err == -1) needRetry = true
              } catch (e) { }
            }
            if (needRetry && !isRetry) {
              subapi.login().then(function () {
                _doUpload(true).then(resolve).catch(reject)
              }).catch(reject)
            } else {
              resolve(res)
            }
          },
          fail(err) {
            reject(err)
          },
        });
      })
    }
    return _doUpload(false)
  },

  // 个人签名分行
  signBranch: function (oldTxt, lineLength) {
    if (oldTxt) {
      if (oldTxt.length > lineLength) {
        if (/^[,||，||。||.||\！||\!||\?||\？||、||；]/.test(oldTxt.slice(lineLength))) {
          return oldTxt.slice(0, lineLength) + '\n' + oldTxt.slice(lineLength + 1)
        } else {
          return oldTxt.slice(0, lineLength) + '\n' + oldTxt.slice(lineLength)
        }
      } else {
        return oldTxt
      }
    }
  },

  // 检验相册授权
  saveImgs: function (imgsrc) {
    let that = this;
    wx.showActionSheet({
      itemList: ['保存图片'],
      success(res0) {
        wx.getSetting({
          success: (res) => {
            if (!res.authSetting['scope.writePhotosAlbum']) {
              wx.authorize({
                scope: 'scope.writePhotosAlbum',
                success: () => {
                  // 同意授权
                  that.saveImgInner(imgsrc);
                },
                fail: () => {
                  wx.showModal({
                    title: '保存失败',
                    content: '请开启访问手机相册权限',
                    success() {
                      wx.openSetting()
                    }
                  })
                }
              })
            } else {
              // 已经授权了
              that.saveImgInner(imgsrc);
            }
          }
        })
      }
    })
  },

  // 保存图片到相册
  saveImgInner(imgsrc) {
    let that = this;
    wx.showLoading({
      title: '图片保存中',
      mask: true
    })
    wx.getImageInfo({
      src: imgsrc,
      success: (res) => {
        let path = res.path;
        wx.saveImageToPhotosAlbum({
          filePath: path,
          success: () => {
            wx.hideLoading();
            that.myShowToast('已保存到相册', 'success');
          },
          fail: () => {

          }
        })
      },
      fail: (e) => {
  

      }
    })
  },

  // 统计活动参与人数
  addActJoinNum(activityId, openid, callback) {
    let that = this;
    let odata = {
      activityId: activityId,
      openid: openid
    };
    subapi.activitys.addActJoinNum(odata).then(function (res) {
      if (res.err == 0) {
        if (callback) {
          callback();
        }
      } else {
        that.myShowToast(res.msg)
      }
    })
  },

  // 新增访问记录
  addActVisit(activityId, openid) {
    if (!activityId || !openid) { return };
    let odata = {
      activityId: activityId,
      openid: openid
    };
    subapi.activitys.addActVisit(odata).then(function (res) {
      if (res.err == 0) {

      } else {

      }
    })
  },

  // 新增活动转发记录
  addActivityForward(activityId, openid) {
    if (!activityId || !openid) { return };
    let odata = {
      activityId: activityId,
      openid: openid
    };
    subapi.analysis.addActivityForward(odata).then(function (res) {
      if (res.err == 0) {

      } else {

      }
    })
  },

  // 新增浏览时长，手机型号记录
  addDurationForward(contentId, openid, duration, type) {
    if (!contentId || !openid) { return };
    if (store.data.isTapShare) {
      setTimeout(function () { store.data.isTapShare = false }, 200)
      return
    }
    let odata = {
      contentId: contentId,
      openid: openid,
      duration: duration,
      phoneModel: store.data.deviceModel,
      type: type
    };
    subapi.analysis.addDurationForward(odata).then(function (res) {
      if (res.err == 0) {

      } else {

      }
    })
  },

  // 千人前面条件判断   actType：1 活动  2 游戏  3 话题   lookType：1 可看页面不能参与  2 不可看页面
  checkJoinAct(datas, lookType, actType) {
    // 1. 定义用户标签数组
    let userTags = [];
    // 2. 定义活动标签数组
    let actTags = datas.userTagIds ? datas.userTagIds.split(',') : [];

    // 3. 如果有用户标签，将用户标签存入用户标签数组
    if (store.data.userInfo.fansTagList && store.data.userInfo.fansTagList.length > 0) {
      store.data.userInfo.fansTagList.forEach(item => {
        userTags.push(item.userTagId)
      });
    }
    // 4. 判断是否满足条件（只要有一个不满足，就无法参加）
    if (
      // 4.1 如果门店类型为1，且存在门店限制，且当前门店不包含用户所属店铺，返回true
      (datas.storeType == 1 && datas.storeIds && !datas.storeIds.split(',').includes(store.data.userInfo.storeId)) ||
      // 4.2 如果角色类型为1，且存在角色限制，该活动的角色不是用户所属角色，返回true
      (datas.roleLimit == 1 && datas.roleRange && !datas.roleRange.split(',').includes(store.data.userInfo.shoppingGuide)) ||
      // 4.3 如果是1用户标签活动，且用户没有用户标签，或者该活动有用户标签，但是用户标签不满足条件，返回true
      (datas.userTagType == 1 && (userTags.length <= 0 || (actTags.length > 0 &&
        (datas.labelMakeUp == 2 && !userTags.some(function (item) { return actTags.includes(item) })) ||
        (datas.labelMakeUp == 1 && ((userTags.length < actTags.length) || !actTags.every(function (item) { return userTags.includes(item) })))))
      )
    ) {
      // 4.4 如果是2查看活动，且不满足条件，调用noJoinDialog函数
      if (lookType == 2) {
        this.noJoinDialog(actType)
      } else {
        // 4.5 如果是1参与活动，且不满足条件，隐藏分享菜单
        wx.hideShareMenu();
      }
      return true
    } else {

    }
    return false
  },

  // 不可参与弹窗   custom：是否重写页面弹窗  callback: 重写弹窗
  noJoinDialog(type, custom, callback) {
    let flag = custom || false;
    wx.hideShareMenu();
    if (flag && callback) { callback(); return }
    let _text = type == 2 ? '游戏' : (type == 3 ? '话题' : '活动');
    let _url = (!store.data.isWxChat && store.data.isJumpWxChat) ? '/pages/companyWx/index/index' : (type == 2 ? '/pages/games/index' : (type == 3 ? '/pages/home/themePlaza/index' : '/pages/activity/index'));
    wx.showModal({
      content: '当前' + _text + '为专属' + _text + '，暂不满足参与条件',
      showCancel: false,
      confirmText: '知道了',
      success(res) {
        if (res.confirm) {
          wx.redirectTo({
            url: _url,
            fail() {
              wx.switchTab({
                url: _url,
              })
            }
          })
        }
      }
    })
  },

  // 砍价/拼团完成/结束提示
  showActStopMsg(msg, gopath, type) {
    if (msg.length > 6) {
      Toast({
        message: msg,
        mask: true,
        forbidClick: true
      })
    } else {
      if (type && type == 1) {
        Toast({
          type: 'success',
          message: msg,
          mask: true,
          forbidClick: true
        })
      } else {
        Toast({
          type: 'fail',
          message: msg,
          mask: true,
          forbidClick: true
        })
      }
    }
    setTimeout(function () {
      wx.redirectTo({
        url: gopath || '/pages/activity/index',
        fail: function () {
          wx.switchTab({
            url: gopath || '/pages/activity/index',
          })
        }
      })
    }, 1500)
  },

  // 砍价、拼团发起判断绑定门店
  actBinStore() {
    if (!store.data.userInfo.csStore) {
      Dialog.confirm({
        title: '',
        message: '您还未绑定门店，为了保证顺利领取奖品，请先绑定线下门店',
        confirmButtonText: '去绑定',
        cancelButtonText: '暂不绑定',
      }).then(() => {
        wx.navigateTo({
          url: '/pages/fans/stores?fromType=2',
        })
      }).catch(() => {

      })
      return true
    }
  },

  // 记录分享进入
  addShareClick(datas) {
    var pages = getCurrentPages();
    if (pages[pages.length - 1].options.source == 'login') { return }
    let odata = datas || {};
    odata.fansType = store.data.fansType == 1 ? (moment(new Date()).valueOf() - moment(store.data.userInfo.createAt.replace('T', ' ')).valueOf() > 3 * 1000 ? 2 : 1) : store.data.fansType;
    odata.openid = store.data.openid;
    subapi.analysis.addShareClick(odata).then(function (res) { })
  },

  // 操作按钮是否加禁点蒙层
  showIconMask(datas) {
    let userTags = [];
    let actTags = datas.userTagIds ? datas.userTagIds.split(',') : [];
    if (store.data.userInfo.fansTagList && store.data.userInfo.fansTagList.length > 0) {
      store.data.userInfo.fansTagList.forEach(item => {
        userTags.push(item.userTagId)
      });
    }
    if (
      !store.data.isVip || store.data.isBan || datas.isCustomerBase == '2' ||
      (store.data.userIdentity && store.data.userIdentity != '2' && datas.guidePartake == '2') ||
      (datas.storeType == 1 && datas.storeIds && !datas.storeIds.split(',').includes(store.data.userInfo.storeId)) ||
      (datas.roleLimit == 1 && datas.roleRange && !datas.roleRange.split(',').includes(store.data.userInfo.shoppingGuide)) ||
      (datas.userTagType == 1 && (userTags.length <= 0 || (actTags.length > 0 &&
        (datas.labelMakeUp == 2 && !userTags.some(function (item) { return actTags.includes(item) })) ||
        (datas.labelMakeUp == 1 && ((userTags.length < actTags.length) || !actTags.every(function (item) { return userTags.includes(item) })))))
      )
    ) {
      wx.hideShareMenu();
      return true
    }
  },

  // 跳转24好玩
  gotoGame(gameurl, gameId, actId) {
    let that = this;
    if (!that.globalData.goGameKey) { return }
    that.globalData.goGameKey = false;
    subapi.games.getGameDetail({ id: actId }).then(function (res) {
      if (res.err == 0) {
        if (that.checkJoinAct(res.data, 2, 1) || that.checkTime(res.data)) { return };
        that.checkCustomer(res.data, 2, function (res2) {
          if (res2) {
            that.getGameToken(gameurl, gameId)
          } else {
            that.noJoinDialog(2)
          }
        })
      } else if (res.err == '602') {
        that.getWxChatDetail(actId, 2, function (back) {
          if (back == 1) {
            store.data.isWxChat = false;
            store.data.isJumpWxChat = true;
          }
          that.noJoinDialog(2)
        })
      } else {
        that.noJoinDialog(2)
      }
      that.globalData.goGameKey = true
    })
  },

  // 获取24好玩token
  getGameToken(gameurl, gameId) {
    let that = this;
    subapi.games.getGameToken({
      nickName: store.data.userInfo.nickName,
      headImgUrl: store.data.userInfo.headimgurl,
      gameId: gameId,
      uid: store.data.userInfo.openid
    }).then(function (res) {
      if (res.err == 0) {
        let _link = gameurl + 'token=' + res.data.token + '&timestamp=' + res.data.timestamp + '&nickname=' + res.data.encoderNickName + '&headimgurl=' + res.data.encoderHeadImgUrl + '&uid=' + res.data.uid;
        wx.navigateTo({
          url: '/pages/weblink/index?link=' + encodeURIComponent(_link),
        })
      } else {
        that.myShowToast(res.msg)
      }
    })
  },

  // 开屏广告、banner、热门内容、首页弹窗等 链接跳转判断
  goCustomLink(link) {
    let that = this;
    if (that.showDialog('弹窗')) { return }
    if (link.indexOf('minihaowan.com') != -1) {          //24好玩
      that.gotoGame(link, link.split('?')[0].split('game_id/')[1], util.gstring.makeVarsObj(link).activityFunId)
    } else if (link.indexOf('room/main') != -1) {              //直播、回放
      wx.navigateToMiniProgram({
        appId: store.data.siteResources.livingAppid,
        path: /^\//.test(link) ? link : '/' + link,
        envVersion: 'release',
        success(res) { }
      })
    } else if (/^sph/i.test(link)) {                            //视频号
      wx.openChannelsLive({
        finderUserName: link
      })
    } else if (/pages\//.test(link)) {                        //小程序页面
      let _link = /^\//.test(link) ? link : '/' + link;
      if (getCurrentPages()[getCurrentPages().length - 1].route.indexOf('home/advert') != -1) {
        wx.redirectTo({
          url: _link,
          fail() {
            wx.switchTab({
              url: _link,
            })
          }
        })
        return
      }
      wx.navigateTo({
        url: _link,
        fail() {
          wx.switchTab({
            url: _link,
          })
        }
      })
    } else {
      return
    }
  },

  // 活动开始结束时间判断
  checkTime(datas) {
    if (datas.timeType == 1 || !datas.startTime || !datas.endTime) { return };
    let flag = false;
    let nowTime = moment(new Date()).valueOf();
    let _startMsg = datas.interceptTextNotStart || '活动还没正式开始呢，请等活动开始了再来查看吧！';
    let _endMsg = datas.interceptTextEnd || '活动结束了呢，请查看其他活动吧！';
    let _offlineMsg = datas.interceptTextOffline || '活动下线了呢，请查看其他活动吧！';
    if (datas.activityStatus && datas.activityStatus == 2) {                              //已下线
      Toast({ message: _offlineMsg, forbidClick: true });
      flag = true;
    } else {
      if (datas.startTime && nowTime < moment(datas.startTime).valueOf()) {                //未开始
        Toast({ message: _startMsg, forbidClick: true });
        flag = true;
      } else if (datas.endTime && nowTime >= moment(datas.endTime).valueOf()) {              //已结束
        Toast({ message: _endMsg, forbidClick: true });
        flag = true;
      } else {                                                                             //进行中
        flag = false;
      }
    }
    if (flag) {
      setTimeout(() => {
        if (getCurrentPages().length <= 1) {
          wx.switchTab({
            url: '/pages/activity/index',
          })
        } else {
          wx.navigateBack({
            delta: 0,
          })
        }
      }, 2000)
      return true
    } else {
      return false
    }
  },

  // 接口错误提示
  myShowToast(msg, icon, callback) {
    setTimeout(function () {
      wx.showToast({
        title: msg,
        icon: icon || 'none',
        mask: true,
        duration: 2000
      })
      if (callback) {
        setTimeout(function () {
          callback();
        }, 2000)
      }
    }, 300)
  },

  // 点击复制文本
  copyText(text) {
    wx.setClipboardData({
      data: text,
      success: function (res) {

      }
    })
  },

  // 预约统计
  addSubscrideStatistics(goodsId, type) {   //类型【1新品-立即申请，2新品-提交表单，3护理-立即申请，4护理-提交表单】
    let odata = {
      openid: store.data.userInfo.openid,
      goodsId: goodsId,
      type: type
    }
    subapi.subscribe.addSubscrideStatistics(odata).then(function (res) {
      if (res.err == 0) {

      } else {

      }
    })
  },

  // 检查企微群组条件
  checkCustomer(datas, type, callback) {   //datas: 活动详情数据   type: 默认-活动  2-游戏  3-话题
    let that = this;
    store.data.isJumpWxChat = datas.isJumpWechatQrCode == 1 ? true : false;
    if (datas.customerBaseId) {
      subapi.checkCustomer({
        customerBaseId: datas.customerBaseId,
        unionId: store.data.unionid
      }).then(function (res) {
        if (res.err == 0) {
          store.data.isWxChat = res.data;
          if (callback) { callback(res.data) };
          if (!res.data) {
            that.getWxChatDetail(datas.id, type)
          }
        } else {
          that.myShowToast(res.msg)
        }
      })
    } else {
      store.data.isWxChat = true;
      store.data.isJumpWxChat = false;
      if (callback) { callback(true) }
    }
  },

  // 获取企微落地页数据
  getWxChatDetail(id, type, callback) {  //id: 活动/游戏/话题id   type: 默认-活动  2-游戏  3-话题
    if (type == 2) {
      subapi.getGameWxChat({ id: id }).then(function (res) {
        if (res.err == 0) {
          store.data.Wechatpages = res.data.enterpriseWechatQrCode || {};
          if (callback) { callback(res.data.isJumpWechatQrCode) }
        }
      })
    } else if (type == 3) {
      subapi.getTopicWxChat({ id: id }).then(function (res) {
        if (res.err == 0) {
          store.data.Wechatpages = res.data.enterpriseWechatQrCode || {};
          if (callback) { callback(res.data.isJumpWechatQrCode) }
        }
      })
    } else {
      subapi.getActWxChat({ id: id }).then(function (res) {
        if (res.err == 0) {
          store.data.Wechatpages = res.data.enterpriseWechatQrCode || {};
          if (callback) { callback(res.data.isJumpWechatQrCode) }
        }
      })
    }
  },

  // 获取个性化模板名称
  getTemplate(templateId) {
    let that = this;

  },

  // 是否为百货会员
  isBaihuoMember(phone) {
    let that = this;
    mrzzapi.bingkun.getCustomerInfoByPhoneExist(phone).then(res => {
      if (res.data) {
        mrzzapi.bingkun.getCustomerInfoByPhone(phone).then(res => {
          let is_offline_data = '1';
          let member_code = res.data.data.returnContent.memberCode;
          let offline_member_name = res.data.data.returnContent.name;
          let offline_join_date = res.data.data.returnContent.joinDateStr;
          let offline_level_name = res.data.data.returnContent.levelName;
          let offline_current_point = res.data.data.returnContent.totalPoint;
          let offline_store_name = res.data.data.returnContent.belongCounterName;
          let offline_store_id = res.data.data.returnContent.belongCounterCode;
          let odata = {
            openid: store.data.userInfo.openid,
            is_offline_data: is_offline_data,
            member_code: member_code,
            offline_member_name: offline_member_name,
            offline_join_date: offline_join_date,
            offline_level_name: offline_level_name,
            offline_current_point: offline_current_point,
            offline_store_name: offline_store_name,
            offline_store_id: offline_store_id
          }

          // 更新fans表的百货会员信息
          that.updateFansBaihuoMemberInfo(odata)
          // 打会员等级标签
          if (offline_level_name == '黑珍珠会员') {
            that.addTag('66852e2ba5f940049b90ef6cc2c9b491');
            // 查询其近6个月是否有购买记录，如果有，打有标签，如果没有，删除有标签，打无标签
            that.checkBuyRecord(member_code)
          } else if (offline_level_name == '金珍珠会员') {
            that.addTag('e2eaadb6b9f443eeb596502de45ae462')
          } else if (offline_level_name == '珍珠会员') {
            that.addTag('a84e78f8dc004f51b1944b5541f757b7')
            that.deleteTag('c03a12ab7fe942c7a7755009185cedd4')
          } else if (offline_level_name == '蚌壳会员') {
            that.addTag('2fd5578f2ae94e9ba8a62e81b9d855f2')
            that.deleteTag('c03a12ab7fe942c7a7755009185cedd4')
          } else if (offline_level_name == '注册会员') {
            that.addTag('4e09de58807d4be3a46f6c2c40183f7e')
            that.deleteTag('c03a12ab7fe942c7a7755009185cedd4')
          } else {
            that.addTag('5bdaf35c49e04c9994dc4950f89beafe')
            that.deleteTag('c03a12ab7fe942c7a7755009185cedd4')
          }
        }).catch(err => {
          console.error('[百货会员信息查询失败]', err)
        })
      }
    }).catch(err => {
      console.error('[百货会员存在性检查失败]', err)
    })
  },

  // 更新fans表的百货会员信息
  updateFansBaihuoMemberInfo(odata) {
    mrzzapi.fans.updateUserBaihuoInfo(odata).then(res => {
      // 更新成功，无需额外处理
    }).catch(err => {
      console.error('[更新百货会员信息失败]', err)
    })
  },

  // 打标签
  addTag(user_tag_id) {
    mrzzapi.fans.insertFansTag({
      user_tag_id: user_tag_id,
      openid: store.data.userInfo.openid
    }).then(res => {
      // 打标签成功，无需额外处理
    }).catch(err => {
      console.error('[打标签失败]', err)
    })
  },

  // 删除标签
  deleteTag(user_tag_id) {
    mrzzapi.fans.deleteFansTag({
      user_tag_id: user_tag_id,
      openid: store.data.userInfo.openid
    }).then(res => {
      // 删除标签成功，无需额外处理
    }).catch(err => {
      console.error('[删除标签失败]', err)
    })
  },

  // 查询黑珍珠会员近6个月是否有购买记录
  checkBuyRecord(member_code) {
    let that = this;
    mrzzapi.bingkun.getSaleListByMembercodeExist(member_code).then(res => {
      if (res.data) {
        that.addTag('c03a12ab7fe942c7a7755009185cedd4')
      } else {
        that.deleteTag('c03a12ab7fe942c7a7755009185cedd4')
        that.addTag('d4e9d020c9a4415ab65faa57eb6c57a6')
      }
    }).catch(err => {
      console.error('[查询购买记录失败]', err)
    })
  },

  // 返回上一页或者回到首页
  backToPage(text) {
    wx.showToast({
      title: text,
      icon: 'error',
      duration: 2000,
      success: () => {
        setTimeout(() => {
          wx.navigateBack({
            delta: 1,
            fail: () => {
              wx.switchTab({
                url: '/pages/home/index',
              });
            }
          });
        }, 2000);
      }
    });
  },

  // formatCourlist
  formatCourlist(courseList) {
    let formatCourseList = [];
    courseList.forEach(element => {
      // 处理激励
      let trainIncentiveTemplatesLen = 0;
      if (element.trainIncentiveTemplates != null) {
        trainIncentiveTemplatesLen = element.trainIncentiveTemplates.length;
      }
      let pointNumber = 0
      if (trainIncentiveTemplatesLen > 0) {
        let trainIncentiveTemplates = element.trainIncentiveTemplates;
        trainIncentiveTemplates.forEach(item => {
          // 如果激励为积分激励
          if (item.type == '1') {
            pointNumber = item.integralNo + pointNumber;
          }
        })
      }
      // 1 未学习
      let statusMode = 1;
      if (element.studyStatus == '1' || element.study_history.study_status == '1') {
        // 2学习中
        statusMode = 2;
      }
      // 3 已完课
      if (element.studyStatus == '2' || element.study_history.study_status == '2') {
        if (element.examStudyStatus == '3' || element.study_history.exam_status == '3') {
          // 已考试
          statusMode = 4;
        } else {
          // 未考试
          statusMode = 3;
        }
      }

      // 如果id已存在，则不添加
      let lecturerName = element.lecturerName || element.trainLecturer.name;
      formatCourseList.push({
        id: element.id,
        title: element.title,
        coverImage: element.coverImage,
        courseStudyStatus: element.courseStudyStatus ? element.courseStudyStatus : false,
        learning: element.learning == null ? false : true,
        reqNeedLearnTime: element.reqNeedLearnTime || element.reqNeed,
        statusMode: statusMode,
        lecturerName: lecturerName,
        pointNumber: pointNumber,
      });
    });
    let finalCourseList = [];
    // 去重
    formatCourseList.forEach(item => {
      let flag = true;
      finalCourseList.forEach(ele => {
        if (ele.id == item.id) {
          flag = false;
        }
      })
      if (flag) {
        finalCourseList.push(item);
      }
    })
    return finalCourseList
  },

  // 页面跳转
  goPage(url) {
    wx.navigateTo({
      url: url,
      fail: () => {
        wx.switchTab({
          url: url,
        });
      }
    });
  },

  // sendGift 已合并到上方统一定义，此处不再重复

  // isX
  isX(text, x) {
    if (text.indexOf(x) != -1) {
      return true
    }
    return false
  },

  // unReady
  unReady() {
    wx.showToast({
      title: '敬请期待',
      icon: 'none',
      duration: 2000
    })
    return
  },
})