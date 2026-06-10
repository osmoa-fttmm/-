import create from '../../utils/create'
import store from '../../store/index'
import subapi from '../../api/subapi'
import mrzzapi from '../../apimrzz/mrzzapi'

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
    id: '',
    pageTitle: '更换头像',
    // 预设头像相关
    allAvatars: [],
    selectedAvatar: null,
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    if(options && options.id){
      this.data.id = options.id;
    }
    this.loadPresetAvatars();
  },

  /**
   * 加载预设头像列表
   */
  loadPresetAvatars: function() {
    var that = this;
    mrzzapi.presetAvatar.getList().then(function(res) {
      if (res.code == 1 && res.data) {
        // 合并所有分类为一个数组
        var all = [];
        if (res.data.female) all = all.concat(res.data.female);
        if (res.data.male) all = all.concat(res.data.male);
        if (res.data.neutral) all = all.concat(res.data.neutral);
        that.setData({ allAvatars: all });
      }
    }).catch(function() {});
  },

  /**
   * 选择预设头像
   */
  selectPreset: function(e) {
    var avatar = e.currentTarget.dataset.avatar;
    // 首次选中预设头像时，把用户当前头像追加到末尾（方便选回来）
    if (!this._originalAppended) {
      var currentUrl = (store.data.userInfo && store.data.userInfo.headimgurl) || '';
      if (currentUrl) {
        var all = this.data.allAvatars;
        var isPreset = all.some(function(a) { return a.url === currentUrl; });
        if (!isPreset) {
          all = all.concat([{ id: 'current', url: currentUrl, name: '我的头像' }]);
          this.setData({ allAvatars: all });
        }
      }
      this._originalAppended = true;
    }
    this.setData({ selectedAvatar: avatar });
  },

  /**
   * 确认使用预设头像
   */
  confirmPreset: function() {
    var that = this;
    if (!that.data.selectedAvatar) {
      app.myShowToast('请先选择一个头像');
      return;
    }
    that.updatePhoto(that.data.selectedAvatar.url);
  },

  chooseImg(e){
    let that = this;
    wx.chooseImage({
      count: 1,
      sourceType: e.currentTarget.dataset.type == 1 ? ['camera'] : ['album'],
      success: function(res) {
        wx.showLoading({ title: '上传中', mask: true })
        app.uploadMyFile(res.tempFilePaths[0]).then(function(res){
          let res2 = JSON.parse(res.data);
          if(res2.err == 0){
            that.updatePhoto(res2.data);
          } else if(res2.err == 87014){
            wx.hideLoading();
            app.myShowToast('内容含有违法违规内容');
          } else {
            wx.hideLoading();
            app.myShowToast(res2.msg);
          }
        }).catch(function() {
          wx.hideLoading();
          app.myShowToast('上传失败，请重试');
        });
      },
    })
  },

  updatePhoto(url){
    let that = this;
    let odata={
      id: that.data.id,
      headimgurl: url.replace(/\\/g,'/')
    }
    wx.showLoading({
      title: '上传中',
      mask: true
    })
    subapi.personal.updatePhoto(odata).then(function(res){
      if (res.err == 0) {
        wx.hideLoading();

        app.myShowToast('更新成功' + (res.data.score ? (' +' + res.data.score + '币') : ''), 'success');
        that.store.data.userInfo.headimgurl = res.data.headimgurl;
        that.setData({ selectedAvatar: null });
      }else{
        app.myShowToast(res.msg);
      }
    })
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage: function () {

  }
})
