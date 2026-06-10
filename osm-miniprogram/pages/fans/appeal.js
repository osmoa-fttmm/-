import create from '../../utils/create'
import store from '../../store/index'
import subapi from '../../api/subapi'

//获取应用实例
const app = getApp()

create.Page(store, {
  use: [
    'screenHeight',
    'topLift',
    'bottomLift',     //底部需要提升高度
    'isBan',          //是否封禁
    'isVip',          //是否会员
    'isLogin',        //成功获取个人信息
    'userInfo',       //个人信息
    'inviteOpenid',   //邀请人openid
    'openid'
  ],

  /**
   * 页面的初始数据
   */
  data: {
    texts:'',
    subKey:true,
    pageTitle: '编辑申诉信息'
  },
  
  //输入申诉信息
  inputTxt(e){
    this.setData({
      texts: e.detail.value
    })
  },

  //发送
  clickSub(){
    let that = this;
    if(!that.data.subKey){return};
    that.data.subKey = false;
    if(!that.data.texts){
      app.myShowToast('请填写申诉信息');
    }else{
      let odata = {
        openid: that.store.data.openid,
        content: that.data.texts
      }
      wx.showLoading({
        title: '提交中',
        mask: true
      })
      subapi.personal.addAppeal(odata).then(function(res){
        if (res.err == 0) {
          wx.hideLoading();
          app.myShowToast('提交成功', 'success');
          wx.navigateBack({})
        }else{
          app.myShowToast(res.msg);
        }
        that.data.subKey = true;
      })
    }
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage: function () {

  }
})