import create from '../../../utils/create'
import store from '../../../store/index'
const mrzzApiPub = require('../../../apimrzz/apiPub')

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
  // 检查手机号是否已存在
  checkPhone(e) {
    let that = this;
    let phone = e.detail.value;
    if (phone.length > 0) {
      // 获取输入的手机号对应的用户姓名
      mrzzApiPub.getAjax('get', 'api/cs_crm.user/getDiyuserByPhone/phone/' + phone, {
        phone: phone
      }).then(result => {
        if (result.code == 200) {
          if (result.data.currentCount > 0) {
            that.setData({
              havePhone: true,
            });
          }else{
            that.setData({
              havePhone: false,
            });
          }
        }
      }).catch(() => { });
    }
  },

  // 保存客户信息
  saveProductInfo() {
    let that = this;
    let _storeId = that.store.data.userInfo.storeId;
    if(that.data.havePhone){
      wx.showToast({
        title: '该手机号已存在',
        icon: 'none',
        duration: 2000
      })
      return;
    }
    let typeName = '';
    if (that.data.type == '默认客户') {
      typeName = '3';
    } else if (that.data.type == '小客户') {
      typeName = '2';
    } else if (that.data.type == '普通客户') {
      typeName = '1';
    } else if (that.data.type == '重点客户') {
      typeName = '4';
    }

    // 判断是否有姓名
    if (!that.data.name) {
      wx.showToast({
        title: '请输入顾客姓名',
        icon: 'none',
        duration: 2000
      })
      return;
    }
    // 判断是否有手机号
    if (!that.data.phone) {
      wx.showToast({
        title: '请输入顾客手机号',
        icon: 'none',
        duration: 2000
      })
      return;
    }
    // 保存用户信息
    mrzzApiPub.getAjax('post', 'api/cs_crm.user/userAdd', {
      name: that.data.name,
      phone: that.data.phone,
      type: typeName,
      city: that.data.city,
      reamrk: that.data.reamrk,
      storeid: _storeId
    }).then(result => {
      if (result.code == 200) {
        wx.showToast({
          title: '保存成功',
          icon: 'success',
          duration: 2000
        })
        let trackData = {
          phone:that.data.phone,
          content:'注册成为欧诗漫中小百货会员'
        }
        app.trackTimeLine(trackData);
        // 返回上一页
        wx.navigateBack({
          delta: 1
        })
      } else {
        wx.showToast({
          title: '保存失败',
          icon: 'none',
          duration: 2000
        })
      }
    }).catch(() => { });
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
        let isIos = that.store.data.isIos;
        that.setData({
          platform: {
            isIos: isIos
          }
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
        let that = this;
        // 初始化
        that.init();
        app.checkLogin(function () {
          if (app.showDialog('开单助手新增顾客页')) { return };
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