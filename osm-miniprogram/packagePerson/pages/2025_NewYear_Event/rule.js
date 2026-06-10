import create from '../../../utils/create'
import store from '../../../store/index'
import mrzzapi from '../../../apimrzz/mrzzapi'

const app = getApp()

create.Page(store, {
  use: [],

  /**
   * 页面的初始数据
   */
  data: {
    loading: true,
    dataGetSuccess: false,
  },

  onShow() {
    app.checkLogin(() => {
      if (app.showDialog('2025-百货-新年打卡活动')) { return };
      this.ruleConfig();
    });
  },

  ruleConfig() {
    mrzzapi.twentyfiveNewyearEvent.ruleConfig({}).then(res => {
      if (res.code == 200) {
        this.setData({
          iconList: res.data.iconList,
          ruleContent: res.data.ruleContent,
          dataGetSuccess: true,
          loading: false,
        })
      } else {
        this.setData({
          dataGetSuccess: false,
          loading: false,
        })
      }
    }).catch(() => {
      this.setData({
        dataGetSuccess: false,
        loading: false,
      })
    })
  },

})