import create from '../../../utils/create'
import store from '../../../store/index'
import mrzzapi from '../../../apimrzz/mrzzapi'

create.Page(store, {
  use: [],
  data: {
    phone: '',
    nickName: '',
    deactivateTime: '',
    applyTime: '',
    integralCleared: 0,
    exchangeCleared: 0,
    couponCancelled: 0,
    storeName: '',
    loaded: false,
  },

  onLoad() {
    this.loadInfo();
  },

  loadInfo() {
    mrzzapi.fansDeactivate.getInfo().then(res => {
      if (res.code == 1 && res.data) {
        this.setData({
          phone: res.data.phone || '',
          nickName: res.data.nickName || '',
          deactivateTime: res.data.deactivateTime || '',
          applyTime: res.data.applyTime || '',
          integralCleared: res.data.integralCleared || 0,
          exchangeCleared: res.data.exchangeCleared || 0,
          couponCancelled: res.data.couponCancelled || 0,
          storeName: res.data.storeName || '',
          loaded: true,
        });
      }
    }).catch(function() {
      this.setData({ loaded: true });
    }.bind(this));
  },
})
