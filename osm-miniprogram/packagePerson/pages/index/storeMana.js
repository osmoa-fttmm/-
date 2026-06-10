import create from '../../../utils/create'
import store from '../../../store/index'
import mrzzapi from '../../../apimrzz/mrzzapi'
// ISSUE-066: 绑定状态单一源（label/colorClass/helpText 合并 WXS + JS 的重复映射）
import bindStatus from '../../utils/bindStatus'
const app = getApp()

// ISSUE-066: 导购头像兜底占位图，与 components/store-popup 保持一致
// 取值逻辑：wecomAvatar(即 fansInfo.headimgurl，后端已把 wecom_user.avatar 填入) > fansAvatar > 默认占位
const DEFAULT_AVATAR = 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/avatars/%E4%B8%AD%E6%80%A7_1.png'

/**
 * 导购头像取值（ISSUE-066，与 pages/home/maps 门店弹窗 store-popup 保持一致）
 * 后端 NearbyStore.getStoreDetail 已把 wecom_user.avatar 填入 fansInfo.headimgurl
 * 所以这里优先读 fansInfo.headimgurl（= wecom avatar > fans avatar），最后兜底默认图
 */
function resolveClerkAvatar(clerk) {
  if (!clerk) return DEFAULT_AVATAR
  var fansUrl = clerk.fansInfo && clerk.fansInfo.headimgurl
  if (fansUrl) return fansUrl
  if (clerk.avatar) return clerk.avatar
  return DEFAULT_AVATAR
}

create.Page(store, {

  use: [
    'isVip',
    'isGuide',
  ],

  data: {
    isSkeleton: true,
    pageReady: false,
    storeInfo: null,
    clerkList: [],
    clerkCount: 0,
    // 上报纠错弹窗
    showReportDialog: false,
    reportDesc: '',
    // 上传中状态
    uploading: false,
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {},

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady() {
    var that = this
    app.checkLogin(function () {
      if (app.showDialog('门店管理工具')) { return }
      that.getStoreDetail()
    })
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {
    // 首次加载由 onReady 发起（含 checkLogin），后续返回页面时才刷新
    if (this._hasLoaded) {
      this.getStoreDetail()
    }
  },

  // ==================== 数据加载 ====================

  /**
   * 获取门店详情（使用 nearbyStore API）
   */
  getStoreDetail() {
    var that = this
    var storeId = that.store.data.userInfo.storeId
    if (!storeId) {
      wx.showToast({ title: '门店信息不存在', icon: 'none' })
      wx.navigateBack({ delta: 1 })
      return
    }

    mrzzapi.nearbyStore.getStoreDetail({ storeId: storeId }).then(function (res) {
      if (res.code == 200 && res.data) {
        var storeData = res.data
        var clerks = storeData.clerkList || []

        // snake_case -> camelCase：把后端 bind_status 映射为 bindStatus 供 WXS 使用
        // 后端字段缺失时保留 undefined，由 WXS 兜底为"未知"灰色 tag
        // ISSUE-066: 同步输出 item.avatar，与 pages/home/maps 门店弹窗取值一致
        clerks = clerks.map(function (item) {
          item.bindStatus = item.bind_status || item.bindStatus || ''
          item.avatar = resolveClerkAvatar(item)
          return item
        })

        that._hasLoaded = true
        that.setData({
          storeInfo: storeData,
          clerkList: clerks,
          clerkCount: clerks.length,
          isSkeleton: false,
        })
        setTimeout(function () { that.setData({ pageReady: true }) }, 80)
      } else {
        wx.showToast({ title: '门店信息获取失败', icon: 'none', duration: 2000 })
        wx.navigateBack({ delta: 1 })
      }
    }).catch(function () {
      wx.showToast({ title: '网络异常，请重试', icon: 'none', duration: 2000 })
      that.setData({ isSkeleton: false })
    })
  },

  // ==================== 门头照 ====================

  /**
   * 点击更换门头照
   */
  onChangeHeadImage() {
    var that = this
    if (that.data.uploading) return

    wx.chooseMedia({
      count: 1,
      mediaType: ['image'],
      sourceType: ['album', 'camera'],
      success: function (res) {
        var tempFilePath = res.tempFiles[0].tempFilePath
        that.setData({ uploading: true })

        // 使用 app.uploadMyFile 上传到 OSS，获取远程 URL
        app.uploadMyFile(tempFilePath, 'image').then(function (uploadRes) {
          var data = {}
          try { data = JSON.parse(uploadRes.data) } catch (e) { data = uploadRes.data }

          if (data.err == 0 && data.data) {
            var imageUrl = data.data
            // 调用 updateStoreExtras 更新门头照
            mrzzapi.nearbyStore.updateStoreExtras({
              storeId: that.data.storeInfo.id,
              headimage: imageUrl,
            }).then(function (updateRes) {
              that.setData({ uploading: false })
              if (updateRes.code == 200) {
                that.setData({ 'storeInfo.headimage': imageUrl })
                wx.showToast({ title: '门头照已更新', icon: 'success' })
              } else {
                wx.showToast({ title: updateRes.msg || '更新失败', icon: 'none' })
              }
            }).catch(function () {
              that.setData({ uploading: false })
              wx.showToast({ title: '更新失败，请重试', icon: 'none' })
            })
          } else {
            that.setData({ uploading: false })
            wx.showToast({ title: '图片上传失败', icon: 'none' })
          }
        }).catch(function () {
          that.setData({ uploading: false })
          wx.showToast({ title: '图片上传失败', icon: 'none' })
        })
      },
    })
  },

  // ==================== 地图与导航 ====================

  /**
   * 打开地图导航
   */
  goMap() {
    var info = this.data.storeInfo
    if (!info || !info.lat || !info.lng) {
      wx.showToast({ title: '暂无位置信息', icon: 'none' })
      return
    }
    app.onRoutePlan({
      name: info.name,
      lat: info.lat,
      lng: info.lng,
      address: info.address,
    })
  },

  // ==================== 位置纠错上报 ====================

  /**
   * 打开上报纠错弹窗
   */
  onReportLocation() {
    this.setData({
      showReportDialog: true,
      reportDesc: '',
    })
  },

  /**
   * 上报描述输入
   */
  onReportInput(e) {
    this.setData({ reportDesc: e.detail.value })
  },

  /**
   * 确认上报位置纠错
   */
  onConfirmReport() {
    var that = this
    var desc = (that.data.reportDesc || '').trim()

    if (!desc) {
      wx.showToast({ title: '请描述位置问题', icon: 'none' })
      return
    }

    wx.getLocation({
      type: 'gcj02',
      isHighAccuracy: true,
      highAccuracyExpireTime: 4000,
      success: function (loc) {
        that._submitReport(desc, loc.latitude, loc.longitude)
      },
      fail: function () {
        // 引导用户开启定位权限
        wx.showModal({
          title: '需要位置权限',
          content: '位置纠错需要获取您的当前位置，请在设置中开启位置权限',
          confirmText: '去设置',
          success: function (modalRes) {
            if (modalRes.confirm) {
              wx.openSetting({
                success: function (settingRes) {
                  if (settingRes.authSetting['scope.userLocation']) {
                    // 用户刚开启权限，重新获取定位
                    wx.getLocation({
                      type: 'gcj02',
                      isHighAccuracy: true,
                      highAccuracyExpireTime: 4000,
                      success: function (loc) {
                        that._submitReport(desc, loc.latitude, loc.longitude)
                      },
                      fail: function () {
                        wx.showToast({ title: '获取位置失败', icon: 'none' })
                      },
                    })
                  }
                },
              })
            }
          },
        })
      },
    })
  },

  /**
   * 提交位置纠错（内部方法）
   */
  _submitReport(desc, lat, lng) {
    var that = this
    var openid = wx.getStorageSync('openid') || ''
    var userInfo = that.store.data.userInfo || {}

    mrzzapi.nearbyStore.reportLocation({
      storeId: that.data.storeInfo.id,
      storeName: that.data.storeInfo.name,
      reportType: 'location',
      description: desc,
      reportBy: openid,
      reportByName: userInfo.name || userInfo.nickName || '',
      lat: lat,
      lng: lng,
    }).then(function (res) {
      if (res.code == 200) {
        that.setData({ showReportDialog: false })
        wx.showToast({ title: '上报成功，感谢反馈', icon: 'success' })
      } else {
        wx.showToast({ title: res.msg || '上报失败', icon: 'none' })
      }
    }).catch(function () {
      wx.showToast({ title: '网络异常，请重试', icon: 'none' })
    })
  },

  /**
   * 取消上报
   */
  onCancelReport() {
    this.setData({ showReportDialog: false })
  },

  // ==================== 工具方法 ====================

  /**
   * 手机号脱敏: 138****8000
   */
  maskPhone: function (phone) {
    if (!phone || phone.length < 7) return phone || ''
    return phone.substring(0, 3) + '****' + phone.substring(phone.length - 4)
  },

  /**
   * 导购拨打电话
   */
  onCallClerk(e) {
    var phone = e.currentTarget.dataset.phone
    if (phone) {
      wx.makePhoneCall({ phoneNumber: phone })
    }
  },

  /**
   * 点击绑定状态 tag 弹出说明（ISSUE-065 / ISSUE-066）
   * 空 / 未知 bind_status 时降级不弹窗，避免白屏
   * helpText 来自 utils/bindStatus.js 单一源
   */
  onBindTagTap(e) {
    var status = e.currentTarget.dataset.status
    if (!status) return
    var content = bindStatus.helpText(status)
    if (!content) return
    wx.showModal({
      title: '状态说明',
      content: content,
      showCancel: false,
      confirmText: '知道了',
    })
  },

  /**
   * 导购头像加载失败兜底（ISSUE-066）
   */
  onClerkAvatarError(e) {
    var idx = e.currentTarget.dataset.index
    if (idx === undefined || idx === null) return
    var key = 'clerkList[' + idx + '].avatar'
    this.setData({ [key]: DEFAULT_AVATAR })
  },

  onHide() {},
  onUnload() {},
  onPullDownRefresh() {},
  onReachBottom() {},
  onShareAppMessage() {},
})
