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
    id: '',
    querytype: '',
    infoDetail: {},
    showActionSheet: false,
    actions: [],
    currentSelect: ''
  },
  // 弹出动作面板
  doAction(event) {
    let that = this
    let text = event.currentTarget.dataset.text
    let phone = event.currentTarget.dataset.phone

    // 手机号
    let actions = [
      {
        name: '查看物流',
        color: '#2d8cf0'
      },
      {
        name: '复制单号',
        color: '#19be6b'
      }
    ]
    that.setData({
      showActionSheet: true,
      currentSelect: text,
      phone: phone,
      actions: actions
    })
  },

  // 关闭动作面板
  onCloseActionSheet() {
    let that = this
    // console.log('onCloseActionSheet')
    that.setData({
      showActionSheet: false
    })
  },

  // 点击动作面板
  onSelectActionSheet(event) {
    let that = this
    let text = event.detail.name
    if(text == '查看物流'){
      let num = that.data.currentSelect;
      let phone = that.data.phone;
      wx.navigateTo({
        url: '/packagePerson/pages/poll/index?nu=' + num + '&phone=' + phone,
      })

    }else if(text == '复制单号'){
      wx.setClipboardData({
        data: that.data.currentSelect,
        success: function (res) {
          wx.showToast({
            title: '复制成功',
            icon: 'success',
            duration: 1000
          })
        }
      })
    }
  },

  // 获取详情
  getInfoDetail() {
    let that = this
    let odata = {
      id: that.data.id,
      querytype: that.data.querytype
    }
    mrzzapi.wecom.getInfoDetail(odata).then(result => {
      if (result.code == 200) {
        // console.log(odata)
        that.setData({
       
          infoDetail: result.data
        })
      }
    })
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    let that = this
    that.setData({
      id: options.id,
      querytype: options.querytype
    })
  },


  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady() {

  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {
    let that = this
    that.getInfoDetail()
  },

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide() {

  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload() {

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

})