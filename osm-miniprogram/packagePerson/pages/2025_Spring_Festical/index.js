// #17: 目录名 "Festical" 为历史命名错误，正确拼写应为 "Festival"。
// 因已与资源 URL 绑定，修改成本高、影响范围大，暂不重命名。
import create from '../../../utils/create'
import store from '../../../store/index'
import mrzzapi from '../../../apimrzz/mrzzapi'
import subapi from '../../../api/subapi'
const fansApi = require('../../../apimrzz/modules/fans')
const exchangeGiftsApi = require('../../../apimrzz/modules/exchangeGifts')

const app = getApp()

create.Page(store, {
  use: [],

  /**
   * 页面的初始数据
   */
  data: {
    bgImg: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/2025-Spring-Festical/背景.png",
    subTitleImg: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/2025-Spring-Festical/小标题.png",
    titleImg: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/2025-Spring-Festical/主标题.png",
    shellImg: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/2025-Spring-Festical/贝壳.png",
    buttonBgImg: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/2025-Spring-Festical/按钮.png",
    logoImg: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/2025-Spring-Festical/logo.png",
    dialogBgImg: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/2025-Spring-Festical/弹窗背景.png",
    isScrolled: false, // 是否滚动超过阈值
    // 摇一摇相关状态
    shakeStatus: 'idle',      // idle: 初始状态, waiting: 等待摇一摇, shaking: 摇动中, success: 成功
    isShakeListening: false,  // 是否正在监听加速度
    lastShakeTime: 0,         // 上次摇动时间，用于防抖
    isShellShaking: false,    // 贝壳是否正在摇晃动画中
    showResultDialog: false,  // 是否显示结果弹窗
    resultMessage: '',        // 结果消息

    mockShakeEnabled: false,  // 是否启用模拟摇一摇（调试用，上线前改为false）

    mode: 1, // 1 正常模式 2 朋友圈模式
    mpAuthorization: '',
    loading: true,

    isGetPrize: true,
    prizeInfo: {},

    // 按钮防抖
    buttonDisabled: false,

    // 活动时间（从接口获取，以下为兜底默认值）
    actStart: '2026-02-16 20:00:00',
    actEnd: '2026-02-21 20:00:00',

    radio: '931fd2f6e3108f50fbe308b1a86b58cf',
    music_list: [],
    music_src: '',

  },

  // api
  // twentyfiveSpringFestical.isExistRecord
  // twentyfiveSpringFestical.drawPrize

  // 返回上一页
  goBack() {
    wx.navigateBack({
      delta: 1,
      fail: () => {
        wx.switchTab({
          url: '/pages/home/index',
        });
      }
    });
  },

  // 解析分享链接携带的参数（storeId、inviteOpenid）
  onLoad(options) {
    console.log("活动页 onLoad options:", options)
    if (options && options.storeId) {
      this._shareStoreId = options.storeId;
    }
    if (options && options.inviteOpenid) {
      this._inviteOpenid = options.inviteOpenid;
      // 同步到全局 store，注册页 logint 依赖此值建立邀请关系
      this.store.data.inviteOpenid = options.inviteOpenid;
    }
  },

  // 立即参与
  onJoinClick() {
    const that = this;

    if (that.data.mode == 2) {
      wx.showToast({
        title: '请点击右下角前往小程序参与',
        icon: 'none',
        duration: 2000
      })
      return;
    }

    if (that.data.shakeStatus !== 'idle') return;
    console.log("开始参与抽奖流程")
    if (that.data.buttonDisabled) {
      console.log("按钮防抖，禁止重复点击")
      return;
    }
    // 已中奖用户始终可以查看结果，不受活动时间限制
    if (that.data.isGetPrize) {
      console.log("已存在抽奖记录，直接显示结果弹窗")
      that.setData({
        showResultDialog: true
      });
      that.isExistRecord();
      return;
    }

    // #14: 活动时间前端校验（从接口获取，data 中有兜底默认值）
    const now = new Date();
    const actStart = new Date(that.data.actStart.replace(/-/g, '/'));
    const actEnd = new Date(that.data.actEnd.replace(/-/g, '/'));
    if (now < actStart) {
      wx.showToast({ title: '活动尚未开始，敬请期待', icon: 'none' });
      return;
    }
    if (now > actEnd) {
      wx.showToast({ title: '活动已结束，感谢参与', icon: 'none' });
      return;
    }
    console.log("发起抽奖请求")
    that.setData({
      buttonDisabled: true,

    })


    // 调试模式：跳过设备检测，直接进入等待摇一摇
    if (that.data.mockShakeEnabled) {
      that.setData({ shakeStatus: 'waiting' });
      that.startShakeTimeout();
      return;
    }

    // 先检查设备是否支持摇一摇
    wx.startAccelerometer({
      interval: 'game',
      success: () => {
        // 设备支持，先停止再进入等待状态
        wx.stopAccelerometer();
        that.setData({ shakeStatus: 'waiting' });
        that.startShakeListener();
        that.startShakeTimeout();
      },
      fail: (err) => {
        console.error('设备不支持加速度传感器:', err);
        // #6: 失败时重置 buttonDisabled
        that.setData({ buttonDisabled: false });
        // 设备不支持，直接跳过摇一摇，进入结果弹窗
        that.handleShakeSuccess(true);
      }
    });
  },

  // 开始监听摇一摇
  startShakeListener() {
    if (this.data.isShakeListening) return;

    const that = this;

    // 定义回调函数并保存引用
    this.accelerometerCallback = (res) => {
      if (that.data.shakeStatus !== 'waiting') return;

      const { x, y, z } = res;
      const shakeThreshold = 2.5;
      const now = Date.now();

      // 防抖：距离上次触发需间隔500ms
      if (now - that.data.lastShakeTime < 500) return;

      if (Math.abs(x) > shakeThreshold || Math.abs(y) > shakeThreshold || Math.abs(z) > shakeThreshold) {
        that.data.lastShakeTime = now;
        that.handleShakeSuccess();
      }
    };

    wx.startAccelerometer({
      interval: 'game',
      success: () => {
        that.setData({ isShakeListening: true });
        wx.onAccelerometerChange(that.accelerometerCallback);
      },
      fail: (err) => {
        console.error('加速度传感器启动失败:', err);
        wx.showToast({
          title: '设备不支持摇一摇',
          icon: 'none'
        });
        that.setData({ shakeStatus: 'idle', buttonDisabled: false });
      }
    });
  },

  // 停止监听摇一摇
  stopShakeListener() {
    if (!this.data.isShakeListening) return;

    // 先取消回调监听
    if (this.accelerometerCallback) {
      wx.offAccelerometerChange(this.accelerometerCallback);
      this.accelerometerCallback = null;
    }

    wx.stopAccelerometer({
      success: () => {
        this.setData({ isShakeListening: false });
      }
    });
  },

  // #7: 摇一摇超时机制（15秒自动退出）
  startShakeTimeout() {
    this.clearShakeTimeout();
    this._shakeTimer = setTimeout(() => {
      if (this.data.shakeStatus === 'waiting') {
        console.log('摇一摇超时，自动退出')
        this.cancelShake();
        wx.showToast({
          title: '摇一摇超时，请重新尝试',
          icon: 'none'
        });
      }
    }, 15000);
  },

  clearShakeTimeout() {
    if (this._shakeTimer) {
      clearTimeout(this._shakeTimer);
      this._shakeTimer = null;
    }
  },

  // #7: 关闭摇一摇遮罩（用户主动取消）
  cancelShake() {
    this.clearShakeTimeout();
    this.stopShakeListener();
    this.setData({
      shakeStatus: 'idle',
      buttonDisabled: false
    });
  },
  handleShakeSuccess(isSkipped = false) {
    this.clearShakeTimeout();
    this.setData({ shakeStatus: 'success' });
    this.stopShakeListener();

    // 设备振动反馈（仅真实摇一摇）
    if (!isSkipped) {
      wx.vibrateShort({ type: 'medium' });
    }

    // 触发贝壳摇晃动画
    this.setData({ isShellShaking: true });
    this.initAudio();

    // 开始执行抽奖
    this.drawPrize();

  },

  // 关闭结果弹窗并跳转兑换页
  closeResultDialog() {
    this.setData({
      showResultDialog: false,
      shakeStatus: 'idle'
    });
    this.goExchange();
  },


  goExchange() {
    wx.navigateTo({
      url: '/pages/coupon/index?tab=gift'
    });
  },

  // 再来一次
  tryAgain() {
    this.setData({
      showResultDialog: false,
      shakeStatus: 'idle'
    });
  },

  // 点击摇一摇遮罩（模拟摇一摇）
  onShakeOverlayTap() {
    if (this.data.mockShakeEnabled && this.data.shakeStatus === 'waiting') {
      this.handleShakeSuccess();
    }
  },

  // 监听页面滚动（scroll-view）
  onPageScroll(e) {
    const scrollTop = e.detail.scrollTop;
    const isScrolled = scrollTop > 50;
    if (this.data.isScrolled !== isScrolled) {
      this.setData({ isScrolled });
    }
  },

  setFanStore(store_id) {
    let that = this;
    fansApi.updateStore(that.store.data.openid, store_id).then(res => {
      if (res.code === 1) {
        // 同步更新本地用户门店，确保后续分享链接能携带 storeId
        that.store.data.userInfo.storeId = store_id;
      }
    })
  },

  // 从后端获取活动时间，覆盖 data 中的默认值
  fetchActivityTime() {
    mrzzapi.twentyfiveSpringFestical.getActivityTime({}).then(res => {
      console.log('getActivityTime res:', res)
      if (res.code == 1 && res.data && res.data.ruleTime) {
        const { start_time, end_time } = res.data.ruleTime;
        this.setData({
          actStart: start_time,
          actEnd: end_time
        });
        console.log('活动时间已更新:', start_time, '~', end_time)
      }
    }).catch(err => {
      console.error('getActivityTime 请求失败，使用默认时间:', err)
    })
  },

  isExistRecord() {
    var params = {}
    params.openid = this.store.data.userInfo.openid
    mrzzapi.twentyfiveSpringFestical.isExistRecord(params).then(res => {
      console.log("isExistRecord res:", res)
      if (res.code == 1) {
        if (res.data.exist) {
          this.setData({
            isGetPrize: true,
            prizeInfo: res.data.prize_info,
            loading: false,
            music_list: res.data.music_list
          })
          // this.initAudio();
        } else {
          this.setData({
            isGetPrize: false,
            loading: false,
            music_list: res.data.music_list
          })
        }
      } else {
        this.setData({ loading: false })
      }
    }).catch(err => {
      console.error("isExistRecord 请求失败:", err)
      this.setData({ loading: false })
      wx.showToast({
        title: '加载失败，请重试',
        icon: 'none',
      })
    })
  },

  drawPrize() {

    var params = {}
    params.openid = this.store.data.userInfo.openid

    // 手机号为空说明用户未完成注册，直接引导去注册
    const phone = this.store.data.userInfo.phone;
    if (!phone) {
      console.warn('用户未授权手机号，引导注册')
      this.setData({
        buttonDisabled: false,
        isShellShaking: false,
        shakeStatus: 'idle',
      });
      app.showDialog('2025-百货-除夕夜打卡活动');
      return;
    }
    params.phone = phone
    mrzzapi.twentyfiveSpringFestical.drawPrize(params).then(res => {
      this.setData({
        buttonDisabled: false,
      })
      console.log("抽奖结果:", res)
      if (res.code == 1) {
        console.log("抽奖成功，奖品ID:", res.data.prize_info.id)
        this.setData({
          prizeInfo: res.data.prize_info
        });
        console.log("开始发放奖品")
        this.sendGift(res.data.prize_info.id);
      } else {
        console.log("抽奖失败:", res.msg)
        // 重置贝壳动画和状态
        this._timerResetShell = setTimeout(() => {
          this.setData({
            isShellShaking: false,
            shakeStatus: 'idle',
          });
        }, 800);
        // 门店不符合条件时，引导用户去绑定门店
        if (res.msg && res.msg.indexOf('门店') > -1) {
          wx.showModal({
            title: '提示',
            content: '您尚未绑定百货专柜，请先前往个人中心绑定门店后再参与活动',
            confirmText: '去绑定',
            cancelText: '取消',
            success: (modalRes) => {
              if (modalRes.confirm) {
                wx.navigateTo({
                  url: '/pages/personal/editMyInfo'
                });
              }
            }
          });
        } else {
          wx.showToast({
            title: res.msg || "出现了点问题，请稍后再试~",
            icon: 'none',
          })
        }
      }
    }).catch(err => {
      // #4: 网络失败时恢复所有状态
      console.error("drawPrize 请求失败:", err)
      this.setData({
        buttonDisabled: false,
      });
      this._timerResetShell = setTimeout(() => {
        this.setData({
          isShellShaking: false,
          shakeStatus: 'idle',
        });
      }, 800);
      wx.showToast({
        title: "网络异常，请稍后再试~",
        icon: 'none',
      })
    })
  },


  // 初始化音频
  initAudio() {
    console.log("初始化音频播放器")
    // 先销毁旧实例，防止内存泄漏
    this.destroyAudio();
    const innerAudioContext = wx.createInnerAudioContext({
      useWebAudioImplement: true
    })
    innerAudioContext.src = "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/2025-Spring-Festical/music.mp3";
    innerAudioContext.play()
    // 保存引用以便后续销毁
    this._innerAudioContext = innerAudioContext;
  },

  // 销毁音频实例
  destroyAudio() {
    if (this._innerAudioContext) {
      this._innerAudioContext.stop();
      this._innerAudioContext.destroy();
      this._innerAudioContext = null;
    }
  },
  // #11: 移除未使用的id参数; #13: 改用exchangeGiftsApi统一调用
  sendGift(giftId) {
    let that = this;
    exchangeGiftsApi.addExchangeGifts(that.store.data.openid, giftId).then(res => {
      if (res.code === 1) {
        console.log("奖品发放成功")
        that._timerResetShell = setTimeout(() => {
          that.setData({
            isShellShaking: false,
            showResultDialog: true,
            isGetPrize: true,
          });
        }, 800);
      } else {
        that._timerResetShell = setTimeout(() => {
          that.setData({
            isShellShaking: false,
            shakeStatus: 'idle',
          });
        }, 800);
        wx.showToast({
          title: "出现了点问题，请稍后再试~",
          icon: 'none',
        })
      }
    }).catch(err => {
      console.error("sendGift 请求失败:", err)
      that._timerResetShell = setTimeout(() => {
        that.setData({
          isShellShaking: false,
          shakeStatus: 'idle',
        });
      }, 800);
      wx.showToast({
        title: "出现了点问题，请稍后再试~",
        icon: 'none',
      })
    })
  },

  onShow() {
    console.log("onShow")
    let scene = wx.getLaunchOptionsSync().scene
    console.log("当前scene:", scene)
    if (scene == 1154) {
      this.setData({
        mode: 2,
        loading: false,
      })
    } else {
      app.checkLogin(() => {
        if (app.showDialog('2025-百货-除夕夜打卡活动')) { return };
        console.log("global tiemLineObj:", app.globalData.tiemLineObj)

        // 补充从 tiemLineObj 读取 inviteOpenid（朋友圈场景 onLoad 可能拿不到）
        if (!this._inviteOpenid && app.globalData.tiemLineObj && app.globalData.tiemLineObj.inviteOpenid) {
          this._inviteOpenid = app.globalData.tiemLineObj.inviteOpenid;
          this.store.data.inviteOpenid = app.globalData.tiemLineObj.inviteOpenid;
        }

        // 检查是否有门店，优先用分享链接携带的 storeId，其次用朋友圈 tiemLineObj
        if (!this.store.data.userInfo.storeId) {
          const shareStoreId = this._shareStoreId || (app.globalData.tiemLineObj && app.globalData.tiemLineObj.storeId);
          if (shareStoreId) {
            this.setFanStore(shareStoreId);
          }
        }
        wx.showShareMenu({
          withShareTicket: true,
          menus: ['shareAppMessage', 'shareTimeline'],
        })
        // 从后端获取活动时间
        this.fetchActivityTime();
        // #8: 摇一摇流程进行中时跳过重复查询，防止状态混乱
        if (this.data.shakeStatus === 'idle') {
          this.isExistRecord();
        }
      });
    }
  },

  onHide() {
    this.stopShakeListener();
    this.destroyAudio();
    this.clearShakeTimeout();
    this._clearResetTimer();
  },

  onUnload() {
    this.stopShakeListener();
    this.destroyAudio();
    this.clearShakeTimeout();
    this._clearResetTimer();
  },

  // 清理贝壳重置定时器
  _clearResetTimer() {
    if (this._timerResetShell) {
      clearTimeout(this._timerResetShell);
      this._timerResetShell = null;
    }
  },

  onShareAppMessage() {
    let that = this;
    let _path = '/pages/home/index?redirectUrl=' + encodeURIComponent("/packagePerson/pages/2025_Spring_Festical/index") + '&inviteOpenid=' + that.store.data.openid + (that.store.data.userInfo.storeId ? '&storeId=' + that.store.data.userInfo.storeId : '');
    let _title = '绮愈春境，抢新春好礼！';
    let _imageUrl = 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/2025-Spring-Festical/wechat.png';
    return {
      title: _title,
      path: _path,
      imageUrl: _imageUrl
    }
  },

  onShareTimeline() {
    let that = this;
    let _title = '续愈春境，抢新春好礼！';
    let _imageUrl = 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/2025-Spring-Festical/timeline.png';
    return {
      title: _title,
      query: "redirectUrl=" + encodeURIComponent("/packagePerson/pages/2025_Spring_Festical/index") + "&inviteOpenid=" + that.store.data.openid + (that.store.data.userInfo.storeId ? '&storeId=' + that.store.data.userInfo.storeId : ''),
      imageUrl: _imageUrl
    }
  },
})