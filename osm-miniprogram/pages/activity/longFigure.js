// pages/activity/longFigure.js
import create from '../../utils/create'
import store from '../../store/index'

//获取应用实例
const app = getApp()

create.Page(store, {
  use: [
    'screenWidth',
    'screenHeight',
    'topLift',
    'bottomLift',     //底部需要提升高度
    'isBan',          //是否封禁
    'isVip',          //是否会员
    'isLogin',        //成功获取个人信息
    'userInfo',       //个人信息
    'inviteOpenid',   //邀请人openid
    'openid',
    'deviceModel',     //设备型号
    'isTapShare'
  ],

  /**
   * 页面的初始数据
   */
  data: {
    _link : ''
  },

  goNavLink(e){

    let that = this;
    let _type;
    let _id;

    _type = e.currentTarget.dataset.type;
    _id = e.currentTarget.dataset.id;

    wx.request({
      url: 'https://mrzzgzh.osmyxy.com/NZYoSKrvyl.php/wechat.Sustar/getDetail', 
      method:'POST',
      data: {
        'id' : _id
      },
      header:{
        'content-type': 'application/json' 
      },
      success (res) {

        // getDatail
        that.setData({
          _link : res.data[0].link
        })

        // Jump way
        if(_type == 'inside'){

          // Mini program inside jump
          wx.navigateTo({
            url: that.data._link,
            fail(){
              wx.switchTab({
                url: that.data._link,
              })
            }
          })
        }else{

          // wx-wj outside jump
          let pos = that.data._link.indexOf("/s2/");
          // 获取后面整个问卷地址
          let strTotal = that.data._link.substring(pos+4);
          let pos1 = strTotal.indexOf("/");
          // 获取问卷Sid
          let strSid = strTotal.substring(0,pos1);
          // 获取问卷Hash
          let strHash = strTotal.substring(pos1+1);
          strHash = strHash.replace('/','');
          let _jumpLink = 'pages/survey/index?sid=' + strSid + '&hash=' + strHash + '&openid=' + that.store.data.openid;
          // 全屏打开小程序
          wx.navigateToMiniProgram({
            appId: 'wxebadf544ddae62cb',
            path: _jumpLink,
            envVersion: 'release',  
            success(res) {
              // 打开成功
            }
          })
        }
      }
    })
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {

    // 禁止右上角分享按钮
    wx.hideShareMenu({
      menus: ['shareAppMessage', 'shareTimeline']
    });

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
  // onShareAppMessage : function (res) {
  //   if(res.from == 'button'){
  //     console.log(res.target);
  //   }
  //   let _title = "15天连续打卡赢正装";
  //   return {
  //     // 'title' : decodeURI(_title), 
  //     // 'path' : '/pages/activity/longFigure',
  //     'imageUrl' : 'https://mrzzgzh.osmyxy.com/uploads/20220905/fafeb5a6117af0b7d297cf3accceeb0f.jpg',
  //     success: function(res) {},
  //     fail: function() {}
  //   }
  // }
})