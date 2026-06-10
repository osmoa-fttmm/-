import create from '../../../utils/create'
import store from '../../../store/index'
var mrzzapi = require('../../../apimrzz/mrzzapi')
import Dialog from '../../../miniprogram_npm/@vant/weapp/dialog/dialog.js'
import Toast from '../../../miniprogram_npm/@vant/weapp/toast/toast.js'

create.Page(store, {
  use: ['userInfo'],
  data: {
    step: 1,                  // 当前步骤: 1=声明, 2=验证
    phone: '',                // 脱敏手机号
    agreed: false,            // 是否勾选同意
    scrolledToBottom: false,  // 是否滚动到底部
    code: '',                 // 验证码
    countdown: 0,             // 倒计时秒数
    submitting: false,        // 提交中
    canSubmit: false,         // 是否可提交
    codeReady: false,         // 验证码是否合规(6位纯数字)
    codeSent: false,          // 是否已发送验证码
  },

  onLoad() {
    var phone = (store.data.userInfo && store.data.userInfo.phone) || ''
    if (phone.length >= 7) {
      this.setData({ phone: phone.substr(0, 3) + '****' + phone.substr(7) })
    }
  },

  // ========== Step 1: 声明 ==========

  onScrollToBottom() {
    if (!this.data.scrolledToBottom) {
      this.setData({ scrolledToBottom: true })
    }
  },

  onAgreeChange() {
    if (!this.data.scrolledToBottom) {
      Toast('请先阅读完声明内容')
      return
    }
    this.setData({ agreed: !this.data.agreed })
  },

  goNextStep() {
    if (!this.data.agreed) {
      Toast('请先勾选同意声明')
      return
    }
    this.setData({ step: 2 })
  },

  // ========== Step 2: 验证 ==========

  goPrevStep() {
    this.setData({ step: 1 })
  },

  onCodeInput(e) {
    var code = (e.detail.value || '').replace(/[^\d]/g, '')
    var ready = /^\d{6}$/.test(code)
    this.setData({
      code: code,
      codeReady: ready
    })
  },

  sendCode() {
    if (this.data.countdown > 0) return
    wx.showLoading({ title: '发送中...', mask: true })
    var that = this
    mrzzapi.fansDeactivate.sendCode().then(function(res) {
      wx.hideLoading()
      if (res.code == 1) {
        wx.showToast({ title: '验证码已发送', icon: 'success' })
        that.setData({ codeSent: true })
        that.startCountdown()
      } else {
        wx.showToast({ title: res.msg || '发送失败', icon: 'none', duration: 3000 })
      }
    }).catch(function() {
      wx.hideLoading()
      wx.showToast({ title: '网络错误，请稍后重试', icon: 'none', duration: 3000 })
    })
  },

  startCountdown() {
    var that = this
    that.setData({ countdown: 60 })
    that._timer = setInterval(function() {
      if (that.data.countdown <= 1) {
        clearInterval(that._timer)
        that.setData({ countdown: 0 })
      } else {
        that.setData({ countdown: that.data.countdown - 1 })
      }
    }, 1000)
  },

  submitApply() {
    if (!this.data.codeReady || this.data.submitting) return
    var that = this
    Dialog.confirm({
      title: '确认提交',
      message: '提交后将进入审核流程，审核通过后您的账户将被失效，积分、优惠券等数据将无法恢复，是否确认提交？',
    }).then(function() {
      that.setData({ submitting: true })
      Toast.loading({ message: '提交中...', forbidClick: true })
      mrzzapi.fansDeactivate.apply({ code: that.data.code }).then(function(res) {
        Toast.clear()
        that.setData({ submitting: false })
        if (res.code == 1) {
          Toast.success('申请已提交')
          setTimeout(function() {
            wx.redirectTo({ url: '/pages/personal/deactivate/pending' })
          }, 1500)
        } else {
          Toast(res.msg || '提交失败')
        }
      }).catch(function() {
        Toast.clear()
        that.setData({ submitting: false })
        Toast('网络错误')
      })
    }).catch(function() {})
  },

  onUnload() {
    if (this._timer) clearInterval(this._timer)
  }
})
