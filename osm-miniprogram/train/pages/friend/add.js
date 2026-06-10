import create from '../../../utils/create'
import store from '../../../store/index'
import subapi from '../../../api/subapi'
import Dialog from '@vant/weapp/dialog/dialog';
import mrzzapi from '../../../apimrzz/mrzzapi'
const mrzzApiPub = require('../../../apimrzz/apiPub')

import { duration } from '../../../utils/moment.min';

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
    'openid',
    'xcxVersion'
  ],

  /**
   * 页面的初始数据
   */
  data: {
    imgsList: [],                     //稿件图片
    title: '',                        //稿件标题
    content: '',                      //稿件正文
    videos: [],                       //稿件视频
    myTags: [],                       //选择的标签
    mypros: [],                       //分享产品
    subKey: true,
    pageTitle: '我的投稿',
    isNoBtn: false,
    flag: false,
    activityid: '',            //排行榜活动id
    topicId: '',               //话题id
    contributeTitle: '稿件标题',
    contributeTitlePlaceholder: '填写稿件标题',
    contributeTopImgTitle: '稿件图片',
    contributeTopImgTitleSmall: '（第一张图片即为封面，最多上传9张）',
    contributeContentImgTitle: '稿件正文',
    contributeContentImgTitleSmall: '添加正文发布心得，最多可写1000字',
    isfromCustom: false,
    diglogMessage: '',
    diglogLink: '',
    mpAuthorization: '',
    tagId: '',
    giftId: '43f63ac80a264f21b6ef310a4a0843fb',
    page_source: '首页悬浮框-发稿',         //埋点事件属性_页面来源
    action_type: '提交',                 //埋点事件属性_操作
    manuscript_title: '',                //埋点事件属性_稿件标题
    number_images: 1,                    //埋点事件属性_图片数量
    has_video: false,                    //埋点事件属性_是否有视频
    content_tags: [],                    //埋点事件属性_内容标签
    shared_products: [],                 //埋点事件属性_分享产品
    isHeic: false,                       //是否是heic格式图片
    baseHeicUrl: '',                     //heic原始图片地址
    newHeicUrl: '',                       //heic转换后的图片地址
    newHeicTmpUrl: '',                   //heic转换后的图片临时地址
    phone: '',                           //手机号
  },

  // 上传图片前
  beforeReadImage(event) {
    let that = this;

    // 拿到上传的图片类型
    // detail.file[0].thumb
    let thumb = event.detail.file[0].thumb;
    // 获取thumb的文件后缀
    let thumbType = thumb.split('.')[1];
    if (thumbType == 'heic') {

      app.uploadMyFile(event.detail.file[0].url, thumbType).then(function (res) {
        let res2 = JSON.parse(res.data);
        if (res2.err == 0) {

          that.setData({
            isHeic: true,
            baseHeicUrl: res2.data
          })
          // 转成jpg后，再上传
          let odata = {
            heicImageUrl: res2.data
          }
          mrzzApiPub.getAjax('post', 'api/heic/heicChangeToJpg', odata).then(result1 => {
            // 下载文件到本地
            wx.downloadFile({
              url: result1.data,
              success: (result) => {
                that.setData({
                  newHeicUrl: result1.data,
                  newHeicTmpUrl: result.tempFilePath
                })
                const { callback } = event.detail;
                callback(true)
              }
            });
          }).catch(() => {
            app.myShowToast('图片上传失败');
          });
        }
      })
    } else {
      const { callback } = event.detail;
      callback(true)
    }

  },

  //上传稿件图片\视频
  uploadFiles(event) {
    let that = this;

    let _type = event.currentTarget.dataset.type;
    if (that.data.isHeic) {
      _type = 'heic';
    }
    const { file } = event.detail;
    let idx = 0;
    that.setUpload(_type, file, idx);
  },


  setUpload(type, file, idx) {
    let that = this;
    wx.showLoading({
      title: '上传中',
      mask: true
    })
    let _path = type == 'video' ? file.url : file[idx].url;
    if (type == 'heic') {
      _path = that.data.newHeicTmpUrl;
      type = 'img'
    }
    app.uploadMyFile(_path, type).then(function (res) {
      let res2 = JSON.parse(res.data);
      // let res2 = res.data;
      if (res2.err == 0) {
        if (type == 'video') {
          const videos = that.data.videos;
          videos.push({ ...file, url: res2.data });
          that.setData({ videos });
          wx.hideLoading();
        } else {
          const imgsList = that.data.imgsList;
          imgsList.push({ ...file, url: res2.data + '' });
          that.setData({ imgsList });
          if (idx < file.length - 1) {
            idx++;
            that.setUpload(type, file, idx);
          } else {
            wx.hideLoading();
          }
        }
      } else if (res2.err == 87014) {
        app.myShowToast('内容含有违法违规内容');
      } else {
        app.myShowToast(res2.msg);
      }
    })
  },


  //删除图片、视频
  deleteFiles(event) {
    let that = this;
    let _type = event.currentTarget.dataset.type;
    if (_type == 'video') {
      that.data.videos.splice(event.detail.index, 1)
      that.setData({
        videos: that.data.videos
      })
    } else {
      that.data.imgsList.splice(event.detail.index, 1)
      that.setData({
        imgsList: that.data.imgsList
      })
    }
  },


  //填写正文
  inputContent(e) {
    this.setData({
      content: e.detail.value
    })
  },


  //提交
  clickSubmit() {
    let that = this;
    // 如果subKey为false，则无法提交，避免多次提交
    if (!that.data.subKey) { return }
    if (this.data.imgsList.length > 0 || this.data.content) {

      let odata = {};
      let _imgs = [];
      for (let j = 0; j < that.data.imgsList.length; j++) {
        _imgs.push(that.data.imgsList[j].url.split('?x-oss-process')[0])
      }
      odata.phone = that.data.phone;
      odata.cover_pictures = _imgs.join(',');
      odata.content = that.data.content;
      that.data.subKey = false;
      wx.showLoading({
        title: '提交中',
        mask: true
      })

      mrzzapi.train.addFriendShare(odata).then(function (res) {
        if (res.code == 200) {
          wx.hideLoading();
          that.data.subKey = true;

            // 前往分类列表页面
            wx.navigateTo({
              url: '/train/pages/friend/index?isfrom=add',
            })
    
  
        }
      })
    } else {
      // 提示请至少上传图片或者填写动态
      app.myShowToast('请至少上传图片或者填写动态');
      return;
    }




  },


  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    let that = this;
    app.checkLogin(function () {
      that.setData({
        imgsList: [],
        content: '',
        isNoBtn: false,
        phone: that.store.data.userInfo.phone
      })

    })

  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady: function () {

  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow: function () {
  },

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide: function () {

  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload: function () {

  },

  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh: function () {

  },

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom: function () {

  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage: function () {

  }
})