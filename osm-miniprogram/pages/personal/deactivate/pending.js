import create from '../../../utils/create'
import store from '../../../store/index'
const mrzzapi = require('../../../apimrzz/mrzzapi')
import Toast from '../../../miniprogram_npm/@vant/weapp/toast/toast.js'

create.Page(store, {
  use: ['userInfo'],
  data: {
    applyTime: '',
    status: 'pending',
    rejectReason: '',
  },

  onShow() {
    this.checkStatus();
  },

  checkStatus() {
    var that = this;
    mrzzapi.fansDeactivate.getStatus().then(function(res) {
      if (res.code == 1 && res.data) {
        var d = res.data;
        that.setData({
          status: d.status || 'pending',
          applyTime: d.applyTime || '',
          rejectReason: d.rejectReason || '',
        });

        if (d.status === 'approved') {
          // 已通过 → 跳转失效结果页
          store.data.isDeactivated = true;
          wx.reLaunch({ url: '/pages/personal/deactivated/index' });
        } else if (d.status === 'rejected') {
          store.data.isPendingDeactivate = false;
        }
      }
    }).catch(function() {
      Toast('查询状态失败，请检查网络');
    });
  },

  // 被拒绝后重新申请
  reApply() {
    wx.redirectTo({ url: '/pages/personal/deactivate/index' });
  },

  goBack() {
    wx.navigateBack();
  }
})
