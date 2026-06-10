import create from '../../../utils/create'
import store from '../../../store/index'

const app = getApp()

create.Page(store, {

  use: [
    'isGuide',        //是否导购
  ],

  /**
   * 页面的初始数据
   */
  data: {
    name: '',
    phone: '',
    type: '默认客户',
    city: '',
    reamrk: '',
    columns2: ['默认客户', '小客户', '普通客户', '重点客户'],
    showTypePicker: false,
    havePhone: false,
    showPage: false,     //显示页面
    isSkeleton: true,   //显示加载屏
    imgsList: [],                     //稿件图片
    isNoBtn: false,
    imgsUrlList: [],
    platform:{
      isIos:false,
    }
  },
  // 初始化
  init() {
    let that = this;
    // 显示页面
    that.setData({
      showPage: true
    });
  },

  clickShowTypePicker() {
    let that = this;
    that.setData({
      showTypePicker: true
    });
  },
  onChangeType(event) {
    let that = this;

    that.setData({
      type: event.detail.value,
      showTypePicker: false
    });
  },
  onClosePopup2() {
    let that = this;
    that.setData({
      showTypePicker: false
    });
    if (that.data.type == '') {
      that.setData({
        type: '默认客户'
      })
    }
  },
  //上传稿件图片\视频
  uploadFiles(event) {
    let that = this;
    let _type = event.currentTarget.dataset.type;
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
          const imgsUrlList = that.data.imgsUrlList;
          imgsList.push({ ...file, url: res2.data + '' });
          imgsUrlList.push({ ...file, url: res2.data});
          that.setData({ imgsList,imgsUrlList });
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
      }else{
        that.data.imgsList.splice(event.detail.index, 1)
        that.data.imgsUrlList.splice(event.detail.index, 1)
        that.setData({
          imgsList: that.data.imgsList,
          imgsUrlList: that.data.imgsUrlList
        }) 
      }
    },


  // 保存客户信息
  saveProductInfo() {
    // 提示功能未开放
    wx.showToast({
      title: '功能未开放',
      icon: 'none',
      duration: 2000
    })
    return;
    // let that = this;
    // let _storeId = that.store.data.userInfo.storeId;
    // if (that.data.havePhone) {
    //   wx.showToast({
    //     title: '该手机号已存在',
    //     icon: 'none',
    //     duration: 2000
    //   })
    //   return;
    // }
    // let typeName = '';
    // if (that.data.type == '默认客户') {
    //   typeName = '3';
    // } else if (that.data.type == '小客户') {
    //   typeName = '2';
    // } else if (that.data.type == '普通客户') {
    //   typeName = '1';
    // } else if (that.data.type == '重点客户') {
    //   typeName = '4';
    // }

    // // 判断是否有姓名
    // if (!that.data.name) {
    //   wx.showToast({
    //     title: '请输入顾客姓名',
    //     icon: 'none',
    //     duration: 2000
    //   })
    //   return;
    // }
    // // 判断是否有手机号
    // if (!that.data.phone) {
    //   wx.showToast({
    //     title: '请输入顾客手机号',
    //     icon: 'none',
    //     duration: 2000
    //   })
    //   return;
    // }
    // // 保存用户信息
    // wx.request({
    //   url: 'https://mrzz.osmyxy.com/api/cs_crm.user/userAdd',
    //   data: {
    //     name: that.data.name,
    //     phone: that.data.phone,
    //     type: typeName,
    //     city: that.data.city,
    //     reamrk: that.data.reamrk,
    //     storeid: _storeId
    //   },
    //   header: { 'content-type': 'application/json' },
    //   method: 'POST',
    //   dataType: 'json',
    //   responseType: 'text',
    //   success: (result) => {
    //     if (result.data.code == 200) {
    //       wx.showToast({
    //         title: '保存成功',
    //         icon: 'success',
    //         duration: 2000
    //       })
    //       // 返回上一页
    //       wx.navigateBack({
    //         delta: 1
    //       })
    //     } else {
    //       wx.showToast({
    //         title: '保存失败',
    //         icon: 'none',
    //         duration: 2000
    //       })
    //     }

    //   },
    //   fail: () => { },
    //   complete: () => { }
    // });
  },


  // 取消手动录入
  cancelManualInput() {
    wx.navigateBack({
      delta: 1
    })
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    let that = this;
    // 初始化
    that.init();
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
    let that = this;
    // 初始化
    that.init();
    app.checkLogin(function () {
      if (app.showDialog('开单助手新增顾客回访页')) { return };
      that.setData({
        isSkeleton: false
      })
    });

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