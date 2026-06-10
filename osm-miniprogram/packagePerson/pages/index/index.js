import create from '../../../utils/create'
import store from '../../../store/index'
import mrzzapi from '../../../apimrzz/mrzzapi'
import subapi from '../../../api/subapi'

const app = getApp()

// 菜单项常量 — 单一定义，消除三处重复
const BASE_ELEMENTS = [
  { title: '门店配置', name: '管理门店', path: '/packagePerson/pages/index/storeMana', color: 'cyan', icon: 'shopfill' },
  { title: '预约记录', name: '到店清单', path: '/pages/fans/exchangeLog', color: 'blue', icon: 'calendar' },
  { title: '核销扫码', name: '核销物料', path: 'scanCode', color: 'purple', icon: 'scan' },
  { title: '门店会员', name: '门店顾客', path: 'storeMember', color: 'mauve', icon: 'friendfill' },
  { title: '会员查询', name: '快速搜索', path: 'memberSearch', color: 'green', icon: 'searchlist' },
]
const ITEM_DIYCRM = { title: '开单助手', name: '录入订单', path: '/packagePerson/pages/CS/nav', color: 'brown', icon: 'tagfill' }
const ITEM_ACTIVITY_SHARE = { title: '拉新二维码', name: '消费者扫码', path: '/packagePerson/pages/CS/activityShare', color: 'orange', icon: 'icloading' }
const ITEM_EXAM = { title: '知识答题', name: '美容顾问参与', path: '/saleAct/pages/bhfbatest/star', color: 'cyan', icon: 'calendar' }
const ITEM_LEADERBOARD = { title: '员工龙虎榜', name: '员工风采', path: '/packagePerson/pages/staffLeaderboard/index', color: 'red', icon: 'rankfill' }

create.Page(store, {

  use: [
    'isVip',          //是否会员
    'isGuide',        //是否导购
    'screenHeight',
    'topLift',
    'bottomLift',
  ],
  data: {
    isSkeleton: true,
    pageReady: false,
    isShareLoading: false,
    elements: [].concat(BASE_ELEMENTS, [ITEM_ACTIVITY_SHARE, ITEM_LEADERBOARD]),
    _isBaihuo: false,
    _hasDiycrm: false,
    showShare: false,
    options: [
      // { name: '微信', icon: 'wechat' },
      { name: '门店二维码', icon: 'qrcode' },
      // { name: '朋友圈', icon: 'wechat-moments' },
      // {
      //   name: '门店链接',
      //   icon: 'link',
      //   description: '消费者点此链接绑定门店',
      // },
      // {
      //   name: '门店海报',
      //   icon: 'poster',
      //   description: '在门店管理中设置',
      // }

    ],
    storeIdInfo: {},
    storeQrcode: '',
    showQrcode: false,
    qaUrl: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/e6077134-70c2-4952-8200-9d15650bfb6d.png',
    popupType: 1, // 1 门店二维码  2 嘉伦小百科
    // 会员查询相关
    showMemberSearch: false,
    searchKeyword: '',
    searchLoading: false,
    // 同步相关
    syncStatus: 'idle',  // idle / running / completed / failed
    syncTaskId: null,
    syncProgress: 0,
    syncTotalMembers: 0,
    syncProcessedCount: 0,
    syncSuccessCount: 0,
    syncFailCount: 0,
    syncCurrentMember: '',
    syncErrorMessage: '',
    lastSyncTime: '',
    // 企微二维码相关
    wecomStatus: null,
    wecomGenerating: false,
  },
  // options: [
  //   { name: '微信', icon: 'wechat' },
  //   { name: '门店二维码', icon: 'qrcode' },
  //   { name: '朋友圈', icon: 'wechat-moments' },
  //   {
  //     name: '门店链接',
  //     icon: 'link',
  //     description: '消费者点此链接绑定门店',
  //   },
  //   {
  //     name: '门店海报',
  //     icon: 'poster',
  //     description: '在门店管理中设置',
  //   }

  // ],
  // 页面加载时检查同步状态
  checkSyncStatus() {
    let that = this;
    let storeId = that.data.storeIdInfo && that.data.storeIdInfo.contentStore ? that.data.storeIdInfo.contentStore.id : null;
    if (!storeId) return;

    mrzzapi.syncTask.getSyncProgress({ store_id: storeId }).then(res => {
      if (res.code == 200 && res.data) {
        let task = res.data;
        if (task.status === 'running') {
          that.setData({
            syncStatus: 'running',
            syncTaskId: task.task_id,
            syncTotalMembers: task.total_members,
            syncProcessedCount: task.processed_count,
            syncSuccessCount: task.success_count,
            syncFailCount: task.fail_count,
            syncProgress: task.progress_percent || 0,
            syncCurrentMember: task.last_processed_member || ''
          })
          that.startPolling();
        } else if (task.status === 'failed') {
          that.setData({
            syncStatus: 'failed',
            syncTaskId: task.task_id,
            syncTotalMembers: task.total_members,
            syncProcessedCount: task.processed_count,
            syncSuccessCount: task.success_count,
            syncFailCount: task.fail_count,
            syncErrorMessage: task.error_message || '同步过程中发生错误'
          })
        }
      }
    })

    // 获取最后同步时间
    mrzzapi.syncTask.getLastSync({ store_id: storeId }).then(res => {
      if (res.code == 200 && res.data && res.data.last_sync_time) {
        that.setData({
          lastSyncTime: res.data.last_sync_time
        })
      }
    })
  },

  // 检查企微二维码状态
  checkWecomStatus() {
    var that = this
    var openid = that.store.data.openid
    if (!openid) return
    mrzzapi.wecom.getMyQrCodeStatus({ openid: openid }).then(function(res) {
      if (res.code == 200 && res.data) {
        that.setData({ wecomStatus: res.data })
      }
    })
  },

  // 生成企微「联系我」二维码
  onGenerateWecomQr() {
    var that = this
    if (that.data.wecomGenerating) return
    var openid = that.store.data.openid
    if (!openid) return
    that.setData({ wecomGenerating: true })
    mrzzapi.wecom.generateMyContactWayQrCode({ openid: openid }).then(function(res) {
      that.setData({ wecomGenerating: false })
      if (res.code == 200 && res.data) {
        wx.showToast({ title: '生成成功', icon: 'success' })
        that.setData({
          wecomStatus: {
            status: 'ready',
            oauth_done: true,
            has_qr_code: true,
            qr_code: res.data.qr_code
          }
        })
      } else {
        wx.showToast({ title: res.msg || '生成失败，请联系管理员', icon: 'none', duration: 3000 })
      }
    }).catch(function() {
      that.setData({ wecomGenerating: false })
      wx.showToast({ title: '生成失败，请联系管理员', icon: 'none', duration: 3000 })
    })
  },

  // 查看企微二维码
  onViewWecomQr() {
    var url = this.data.wecomStatus && this.data.wecomStatus.qr_code
    if (url) {
      wx.previewImage({ current: url, urls: [url] })
    }
  },

  // 开始同步
  onStartSync() {
    let that = this;
    let storeId = that.data.storeIdInfo && that.data.storeIdInfo.contentStore ? that.data.storeIdInfo.contentStore.id : null;
    if (!storeId) return;

    wx.showModal({
      title: '会员数据同步',
      content: '将同步该门店所有会员的信息、消费记录、积分和优惠券数据，过程可能需要几分钟，确定开始？',
      confirmText: '开始同步',
      confirmColor: '#3d7eff',
      success: (res) => {
        if (res.confirm) {
          mrzzapi.syncTask.startSync({ store_id: storeId }).then(res => {
            if (res.code == 200) {
              that.setData({
                syncStatus: 'running',
                syncTaskId: res.data.task_id,
                syncTotalMembers: res.data.total_members,
                syncProcessedCount: 0,
                syncSuccessCount: 0,
                syncFailCount: 0,
                syncProgress: 0,
                syncCurrentMember: ''
              })
              that.startPolling();
            } else {
              wx.showToast({
                title: res.msg || '启动同步失败',
                icon: 'none'
              })
            }
          })
        }
      }
    })
  },

  // 开始轮询
  startPolling() {
    let that = this;
    that.stopPolling();
    that._syncPollingTimer = setInterval(function () {
      that.pollProgress();
    }, 3000);
  },

  // 停止轮询
  stopPolling() {
    let that = this;
    if (that._syncPollingTimer) {
      clearInterval(that._syncPollingTimer);
      that._syncPollingTimer = null;
    }
  },

  // 轮询进度
  pollProgress() {
    let that = this;
    let storeId = that.data.storeIdInfo && that.data.storeIdInfo.contentStore ? that.data.storeIdInfo.contentStore.id : null;
    if (!storeId) return;

    mrzzapi.syncTask.getSyncProgress({ store_id: storeId }).then(res => {
      if (res.code == 200 && res.data) {
        let task = res.data;

        if (task.status === 'running') {
          that.setData({
            syncTotalMembers: task.total_members,
            syncProcessedCount: task.processed_count,
            syncSuccessCount: task.success_count,
            syncFailCount: task.fail_count,
            syncProgress: task.progress_percent || 0,
            syncCurrentMember: task.last_processed_member || ''
          })
        } else if (task.status === 'completed') {
          that.stopPolling();
          that.setData({
            syncStatus: 'completed',
            syncProcessedCount: task.processed_count,
            syncSuccessCount: task.success_count,
            syncFailCount: task.fail_count,
            syncProgress: 100
          })
          // 5秒后回到空闲态
          setTimeout(function () {
            that.setData({ syncStatus: 'idle' });
            that.checkSyncStatus();
          }, 5000)
        } else if (task.status === 'failed' || task.status === 'cancelled') {
          that.stopPolling();
          that.setData({
            syncStatus: 'failed',
            syncProcessedCount: task.processed_count,
            syncSuccessCount: task.success_count,
            syncFailCount: task.fail_count,
            syncErrorMessage: task.error_message || '同步过程中发生错误'
          })
        }
      }
    })
  },

  // 取消同步
  onCancelSync() {
    let that = this;
    wx.showModal({
      title: '取消同步',
      content: '确定取消当前同步任务？已同步的数据不会丢失，可以稍后继续。',
      confirmText: '确定取消',
      confirmColor: '#ef4444',
      success: (res) => {
        if (res.confirm) {
          let storeId = that.data.storeIdInfo && that.data.storeIdInfo.contentStore ? that.data.storeIdInfo.contentStore.id : null;
          mrzzapi.syncTask.cancelSync({
            store_id: storeId,
            task_id: that.data.syncTaskId
          }).then(res => {
            if (res.code == 200) {
              that.stopPolling();
              that.setData({
                syncStatus: 'failed',
                syncErrorMessage: '同步已取消'
              })
            }
          })
        }
      }
    })
  },

  // 恢复同步
  onResumeSync() {
    let that = this;
    let storeId = that.data.storeIdInfo && that.data.storeIdInfo.contentStore ? that.data.storeIdInfo.contentStore.id : null;
    mrzzapi.syncTask.resumeSync({
      store_id: storeId,
      task_id: that.data.syncTaskId
    }).then(res => {
      if (res.code == 200) {
        that.setData({
          syncStatus: 'running',
          syncErrorMessage: ''
        })
        that.startPolling();
      } else {
        wx.showToast({
          title: res.msg || '恢复同步失败',
          icon: 'none'
        })
      }
    })
  },

  // 前往二级页
  goNav(e) {
    let that = this;
    let _link = e.currentTarget.dataset.link;
    if (_link == 'scanCode') {
      that.scanCode();
    } else if (_link == 'storeMember') {
      wx.navigateTo({
        url: '/packagePerson/pages/index/customerList',
      });
    } else if (_link == 'memberSearch') {
      that.setData({ showMemberSearch: true, searchKeyword: '' });
    } else if (_link == 'customerServiceChat') {
      that.showCustomerServiceChat();
    } else if (_link == 'qApage') {
      that.creatQrScene();
      that.setData({
        showShare: false,
        showQrcode: true,
        popupType: 2
      })
    }
    else {
      wx.navigateTo({
        url: _link,
        fail() {
          wx.switchTab({
            url: _link,
          })
        }
      })
    }

  },

  // 查看定位
  goMap() {
    let that = this;
    let storeInfo = {};
    storeInfo.name = that.data.storeIdInfo.contentStore.name;
    storeInfo.lat = that.data.storeIdInfo.contentStore.lat;
    storeInfo.lng = that.data.storeIdInfo.contentStore.lng;
    app.onRoutePlan(storeInfo);
  },

  goBack() {
    var pages = getCurrentPages()
    if (pages.length > 1) {
      wx.navigateBack({ delta: 1 })
    } else {
      wx.switchTab({ url: '/pages/personal/index' })
    }
  },

  goStoreMana() {
    wx.navigateTo({ url: '/packagePerson/pages/index/storeMana' })
  },

  // 打开企业微信客服
  showCustomerServiceChat() {
    let that = this;
    wx.openCustomerServiceChat({
      extInfo: { url: 'https://work.weixin.qq.com/kfid/kfcef9c120ca04ca8b6' },
      corpId: 'wwc0567604d533d582',
      showMessageCard: true,
      sendMessageTitle: '账户信息',
      sendMessagePath: 'packagePerson/pages/Custom/userInfo?nickName=' + that.store.data.userInfo.nickName + '&phone=' + that.store.data.userInfo.phone + '&id=' + that.store.data.userInfo.id + '&memberCode=' + that.store.data.userInfo.memberCode,
      sendMessageImg: 'https://mmbiz.qpic.cn/mmbiz_jpg/QMbMDviasJAcLpxLQ55srVoiawtF7fZZb9AeMn9gZuFJFAH54Vpwle3lJbIZx3ViarbcFNs9hIVG4icD4CNHD6evvg/0',
      success(res) { },
      fail(res) { },
      complete(res) { },
    })
  },
  // 会员查询 — 关闭弹窗
  onCloseMemberSearch() {
    this.setData({ showMemberSearch: false })
  },

  // 会员查询 — 输入
  onSearchInput(e) {
    this.setData({ searchKeyword: e.detail || '' })
  },

  // 会员查询 — 搜索
  onSearchMember() {
    let that = this
    let keyword = (that.data.searchKeyword || '').trim()
    if (!keyword) {
      wx.showToast({ title: '请输入手机号或会员卡号', icon: 'none' })
      return
    }
    if (that.data.searchLoading) return
    that.setData({ searchLoading: true })
    mrzzapi.storeConsumer.searchMember({
      keyword: keyword
    }).then(res => {
      that.setData({ searchLoading: false })
      if (res.code == 1 && res.data) {
        // 找到会员，跳转详情（from=search 标记全国查询入口，不限门店）
        that.setData({ showMemberSearch: false })
        wx.navigateTo({
          url: '/packagePerson/pages/index/customerDetail?member_code=' + res.data.member_code + '&from=search'
        })
      } else {
        wx.showToast({
          title: res.msg || '未找到匹配的会员',
          icon: 'none',
          duration: 2500
        })
      }
    }).catch(() => {
      that.setData({ searchLoading: false })
      wx.showToast({ title: '查询失败，请检查网络', icon: 'none' })
    })
  },

  //导购核销扫码
  scanCode() {
    wx.scanCode({
      onlyFromCamera: true,
      success(res) {
        if (res.result) {
          wx.navigateTo({
            url: '/pages/integral/verification?id=' + res.result.split(',')[0] + '&type=' + res.result.split(',')[1],
          })
        } else {
          app.myShowToast('扫码失败');
        }
      }
    })
  },

  // 选择分享方式
  onSelectShareType(event) {
    let that = this;
    if (event.detail.name == '门店二维码') {
      if (!that.data.storeQrcode) {
        wx.showToast({ title: '暂无门店码，请联系管理员生成', icon: 'none' })
        return
      }
      that.setData({
        showShare: false,
        showQrcode: true,
        popupType: 1
      })
    }
  },

  // 关闭二维码弹窗
  onCloseQrcodePopup() {
    let that = this;
    that.setData({
      showQrcode: false
    })
  },

  // 关闭门店分享弹窗
  onCloseShare() {
    let that = this;
    that.setData({ showShare: false });
  },

  // 显示门店分享弹窗
  shareStore() {
    let that = this;
    that.setData({
      isShareLoading: true,
      showShare: true
    })
    setTimeout(function() { that.setData({ isShareLoading: false }) }, 400)
  },
  // 根据当前状态构建菜单列表
  _buildElements() {
    let list = [].concat(BASE_ELEMENTS)
    if (this.data._hasDiycrm) {
      list.push(ITEM_DIYCRM)
    }
    list.push(ITEM_ACTIVITY_SHARE)
    if (this.data._isBaihuo) {
      list.push(ITEM_EXAM)
    }
    list.push(ITEM_LEADERBOARD)
    return list
  },

  // 获取用户所在门店信息
  getStoreInfo() {
    let that = this;
    if (!that.store.data.userInfo || !that.store.data.userInfo.storeId) return;
    let odata = {
      id: that.store.data.userInfo.storeId
    }
    mrzzapi.fans.getStoreInfoByid(odata).then(res => {
      if (res.code == 200) {
        // 重置状态标记，避免残留上次结果
        that.data._isBaihuo = (res.data.storeSort.sort_name == '百货渠道')
        that.data._hasDiycrm = false

        that.setData({
          storeIdInfo: res.data,
          storeQrcode: res.data.qrCode && res.data.qrCode.qr_code ? 'data:image/png;base64,' + res.data.qrCode.qr_code.replace(/[\r\n]/g, "") : '',
          elements: that._buildElements(),
          isSkeleton: false
        })
        setTimeout(function() { that.setData({ pageReady: true }) }, 80)

        that.isHavingDiycrm();
        that.checkSyncStatus();
        that.checkWecomStatus();

      } else {
        // 提示门店信息获取失败
        wx.showToast({
          title: '门店信息获取失败',
          icon: 'none',
          duration: 2000
        })
        // 并返回上一页或者首页
        wx.navigateBack({
          delta: 1
        })

      }
    })
  },

  // 是否存在开单助手权限
  isHavingDiycrm() {
    let that = this;
    let odata = {
      storeId: that.store.data.userInfo.storeId
    }
    mrzzapi.crm.isExist(odata).then(res => {
      if (res.code == 200 && res.data) {
        that.data._hasDiycrm = true
        that.setData({
          elements: that._buildElements()
        })
      }
    })
  },

  //生成scene短码
  creatQrScene() {
    let that = this;
    let odata = {
      openid: that.store.data.openid,
      recordId: that.store.data.userInfo.storeId,
      storeId: that.store.data.userInfo.storeId,
      type: 17
    };
    subapi.home.creatQrScene(odata).then(function (res) {
      if (res.err == 0) {
        if (res.data) {
          that.getQrcode(res.data.id);
        }
      } else {
        app.myShowToast(res.msg);
      }
    })
  },

  //获取二维码
  getQrcode(scene) {
    let that = this;
    let odata = {
      path: 'packagePerson/pages/QA/QApage',
      scene: scene
    };
    subapi.home.createQrCode(odata).then(function (res) {
      let qr = res.data ? ('data:image/png;base64,' + res.data) : that.store.data.siteResources.qrcode;
      that.setData({
        qaUrl: qr
      })
    })
  },
  /**
    * 生命周期函数--监听页面加载
    */
  onLoad(options) {

  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady() {
    let that = this;
    app.checkLogin(function () {
      if (app.showDialog('门店管理工具')) { return };
      that.getStoreInfo();

    });
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {
    let that = this;
    if (!that.data.storeIdInfo.contentStore) {
      that.setData({ isSkeleton: true, pageReady: false })
    }
    that.getStoreInfo();
  },

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide() {
    this.stopPolling();
  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload() {
    this.stopPolling();
  },

  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh() {

  },

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom() {

  },

  onShareAppMessage() {

  },

})