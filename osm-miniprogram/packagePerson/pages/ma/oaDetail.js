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
    oaCode:'',
    oaInfo:'',
    active:0,
    steps: [],
    oaNode:0,
    isJ:false
  },

  onClickTab(event){
    console.log(event)
    let index = event.detail.index
    let that = this 
    that.setData({
      active:index
    }) 
  },
  getOaInfo() {
    let that = this
    let odata = {
      oa_code: that.data.oaCode
    }
    mrzzapi.fans.getOaDetail(odata).then(res => {
      if (res.code == 200) {
        let steps = []
        let item = {}
        let oaNode = 0 
        // 循环res.data.oaLogInfo.list
        for (let i = 0; i < res.data.oaLogInfo.list.length; i++) {
          if(res.data.oaLogInfo.list[i].result == '1' || res.data.oaLogInfo.list[i].result == '2'){
            oaNode = i
          }
          item = {
            text: '节点'+res.data.oaLogInfo.list[i].node,
            desc: res.data.oaLogInfo.list[i].remark,
            inactiveIcon: res.data.oaLogInfo.list[i].result == '1' ? 'success' : res.data.oaLogInfo.list[i].result == '2' ? 'cross' : 'fail',
            activeIcon: res.data.oaLogInfo.list[i].result == '1' ? 'success' : res.data.oaLogInfo.list[i].result == '2' ? 'cross' : 'fail',
          }
          steps.push(item)
        }
        let isJ = false
        if(res.data.type == '1'){
          isJ = app.isX(res.data.relationInfo.role_id,'J')
        }
        that.setData({
          oaInfo: res.data,
          steps: steps,
          oaNode:oaNode,
          isJ:isJ
        })
      }
    })
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    let that = this
    if(options && options.oacode){
      that.setData({
        oaCode:options.oacode
      })
    }else{
      // 获取流程发生错误
      wx.showToast({
        title: '获取失败',
        icon: 'none',
        image: '',
        duration: 1500,
        mask: false,
        success: ()=>{
          
          wx.navigateTo({
            url: '/packagePerson/pages/ma/index',
          })
        }
      });
    }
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
    app.checkLogin(function () {
      that.getOaInfo();
    })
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

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {

  }
})