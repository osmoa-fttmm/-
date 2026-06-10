import create from '../../utils/create'
import store from '../../store/index'
import subapi from '../../api/subapi'
import util from '../../utils/util'
const mrzzapi = require('../../apimrzz/mrzzapi')

//获取应用实例
const app = getApp()

create.Page(store, {
  use: [
    'screenHeight',
    'topLift',
    'bottomLift',     //底部需要提升高度
    'isGuide',        //是否导购
    'isBan',          //是否封禁
    'isVip',          //是否会员
    'isLogin',        //成功获取个人信息
    'userInfo',       //个人信息
    'inviteOpenid',   //邀请人openid
    'openid',
    'siteResources'
  ],
  data: {
    phoneShow: true,
    phoneCode: '',
    phone: '',
    subKey: true,
    nicknameStr: '',
    tagId: 'ccc013fda47046a1b54273af74f7b158', //2023-06-08
    wherefrom: '未定义来源',
    showQrcode: false,        //显示弹窗
    homeDialogImg: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/0ff9def2-5522-4615-9bcc-aff898dc6ec5.png',   //弹窗图片
    homeDialogBtnImg: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/95abba09-f22f-4ba4-9069-f581b25d63dd.png',               //按钮url
    avatarUrl: '',
  },
  // 关闭弹窗
  closeHomeDialog() {
    let that = this;
    that.setData({
      showQrcode: false
    });
    wx.navigateTo({
      url: '/pages/integral/prefecture',
    })
  },

  clickHomeDialog() {
    console.log('点击弹窗');
    let that = this;
    wx.navigateTo({
      url: '/pages/integral/prefecture',
    })
  },
  //再逛逛
  cancelLogin() {
    // 返回上一页
    // wx.navigateBack({
    //   delta: 1
    // })
    let _len = getCurrentPages().length;
    if (_len > 1 && (!getCurrentPages()[_len - 2].options || !getCurrentPages()[_len - 2].options.inviteOpenid)) {
      wx.navigateBack({
        delta: 1
      })
    } else {
      wx.switchTab({
        url: '/pages/home/index',
      })
    }
  },

  onChooseAvatar(e){
    console.log(e.detail);
    let that = this;
    that.setData({
      avatarUrl: e.detail.avatarUrl
    })
  },
  //确认登陆
  clickLogin() {
    wx.getUserProfile({
      desc: '获取头像昵称',
      lang: 'zh_CN',
      success: (res) => {
        wx.setStorageSync('userInfo', res.userInfo);
        this.saveUserInfo(res.userInfo);
      },
      fail: (res) => { },
      complete: (res) => { }
    })
  },
  //生成随机多位字符串 
  randomString() {
    let that = this;
    let length = 8;
    let numbers = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', 'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z', 'a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k', 'l', 'm', 'n', 'o', 'p', 'q', 'r', 's', 't', 'u', 'v', 'w', 'x', 'y', 'z'];
    let keys = [];
    let sessionID = '';
    while (keys.length < length) {
      let randomNumber = Math.floor(Math.random() * numbers.length);
      if (keys.indexOf(randomNumber) === -1) {
        keys.push(randomNumber);
      }
    }
    for (let i = 0; i < length; i++) {
      if (i == 0 && keys[i] === 0) {
        sessionID += numbers[keys[i + 1]];
      } else {
        sessionID += numbers[keys[i]];
      }
    }
    let str = sessionID.split('').sort(function () { return 0.5 - Math.random() }).join('');
    that.setData({
      nicknameStr: '用户' + str
    })
  },

  //保存授权信息
  saveUserInfo(info) {
    let that = this;
    if (info.nickName == '微信用户') {
      info.nickName = that.data.nicknameStr ? that.data.nicknameStr : '微信用户',
        info.avatarUrl = 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles/%E9%BB%98%E8%AE%A4%E5%A4%B4%E5%83%8F.png'
    }
    let odata = {
      avatarUrl: info.avatarUrl,
      city: info.city ? info.city : '',
      country: info.country ? info.country : '',
      gender: info.gender ? info.gender : 0,
      language: info.language ? info.language : '',
      nickName: decodeURIComponent(info.nickName),
      openId: that.store.data.openid,
      province: info.province ? info.province : '',
      storeId: that.store.data.userInfo.storeId ? that.store.data.userInfo.storeId : '',
    }
    if (getApp().globalData.isFrom) {
      if (!odata.storeId) {
        odata.storeId = '155aa309618b45e9b3edb97dc4162d98';
      }
    }
    if (that.store.data.channelType) { odata.channelType = that.store.data.channelType };
    if (that.store.data.registerChannel) { odata.registerChannel = that.store.data.registerChannel };
    subapi.personal.saveInfos(odata).then(function (res) {

      if (res.err == 0) {
        that.store.data.userInfo = res.data;
        that.store.data.userInfo.nickName = decodeURIComponent(that.store.data.userInfo.nickName);
        that.store.data.fansType = 3;
        app.setUserPower(res.data);
      } else {
        app.myShowToast(res.msg);
      }
    })
  },

  //跳转
  goLink() {
    let pages = getCurrentPages();
    let currPage = (pages.length > 2 && pages[pages.length - 2].route.indexOf('index/login') != -1) ? pages[pages.length - 3] : pages[pages.length - 2];
    if (pages.length > 1) {
      wx.redirectTo({
        url: '/' + currPage.route + '?' + util.gstring.objToString(currPage.options) + '&source=login',
        fail: function () {

          wx.switchTab({
            url: '/' + currPage.route,
          })
        }

      })
    } else {
      wx.redirectTo({
        url: '/pages/home/advert',
      })
    }
  },

  //点击授权获取手机号
  getPhoneNumber(e) {
    var that = this;
    var odata = {};
    if (e.detail.iv) {
      if (that.data.phoneCode) {
        odata = {
          "encryptedData": e.detail.encryptedData,
          "iv": e.detail.iv,
          "code": that.data.phoneCode
        };
        that.getMyphone(odata);
      } else {
        wx.login({
          success: (res) => {
            odata = {
              "encryptedData": e.detail.encryptedData,
              "iv": e.detail.iv,
              "code": res.code
            };
            that.getMyphone(odata);
          }
        })
      }
    } else {
      that.clickCancle();
    }
  },

  //获取手机号
  getMyphone(odata) {
    let that = this;
    subapi.personal.getPhone(odata).then(function (res) {
      if (res.err == 0) {
        that.data.phoneCode = '';
        if (!res.data) {
          app.myShowToast('新手机号获取失败，请刷新重试或直接提交');
          return
        }
        that.setData({
          phone: res.data,
        })

        wx.showLoading({
          title: '提交中',
          mask: true
        })
        that.isGuide();
      } else {
        app.myShowToast(res.msg);
      }
    })
  },

  //根据手机号判断是否导购
  isGuide() {
    let that = this;
    let odata = {};
    if (that.store.data.inviteOpenid) { odata.invitePeople = that.store.data.inviteOpenid };
    if (that.data.phone) { odata.phone = that.data.phone };
    subapi.personal.isGuide(odata).then(function (res) {
      if (res.err == 0) {
        if (res.data) {
          that.store.data.isGuide = res.data.isGuide == '1' ? true : false;
          if (res.data.isGuide == '2') {
            that.setData({
              guideStore: res.data.name,
              storeId: res.data.id
            })
          }
        } else {
          that.store.data.isGuide = false;
        }
        that.subForm();
      } else {
        app.myShowToast(res.msg);
      }
    })
  },

  //注册粉丝
  subForm() {
    let that = this;
    if (!that.data.subKey) { return };
    that.data.subKey = false;
    let odata = {};
    odata.openid = that.store.data.openid;
    odata.phone = that.data.phone;
    if (that.store.data.inviteOpenid) { odata.invitePeople = that.store.data.inviteOpenid }
    if (that.store.data.activityId) { odata.activityId = that.store.data.activityId }
    if (that.data.guideStore) { odata.csStore = that.data.guideStore }
    odata.storeId = that.store.data.inviteStoreId || that.store.data.userInfo.storeId;
    odata.userType = 1;
    if (that.store.data.fmsource == 'taskCenter') { odata.distributionId = that.store.data.activityId }  //任务中心分享进入
    if (that.store.data.channelType) { odata.channelType = that.store.data.channelType };
    if (that.store.data.registerChannel) { odata.registerChannel = that.store.data.registerChannel };
    subapi.personal.register(odata).then(function (res) {
      if (res.err == 0) {
        that.store.data.userInfo = res.data;
        that.store.data.fansType = 4;
        app.setUserPower(res.data);
        if (that.store.data.inviteOpenid && that.store.data.activityId) {
          let odata2 = {
            activityId: res.data.activityId,
            invitedOpenid: res.data.invitePeople,
            openid: res.data.openid
          }
          if (res.data.storeId) { odata2.storeId = res.data.storeId }
          that.addSharePullNew(odata2)
        }
        wx.hideLoading();

        wx.showToast({
          title: '注册成功' + (res.data.score ? (' +' + res.data.score + '币') : ''),
          icon: 'success',
          duration: 1000,
          mask: true,
          success: function () {
            that.pointerEvent();

            setTimeout(function () {
              //  cs 门店
              if(
                that.store.data.userInfo.storeId == '0e241b5b6b5b41dca7a2c12f2676bb3e' ||
                that.store.data.userInfo.storeId == '22364e9a1d6641dcbc262be3b03fff0b' ||
                that.store.data.userInfo.storeId == '5364e169b99b4c359868419c5e92fd17' ||
                that.store.data.userInfo.storeId == '93a484d636f7432581dcb4c08a1774f7' ||
                that.store.data.userInfo.storeId == 'a8894460392c4bdca169be2d7c0fb4c7' ||
                that.store.data.userInfo.storeId == 'c00b810ab8d140c2983fd0f03dbee49f' ||
                that.store.data.userInfo.storeId == 'd25a66f1ff7f496bbfa0ab916aa24915' ||
                that.store.data.userInfo.storeId == 'de813ce87cf8411dbc48ca2c50960d73' ||
                that.store.data.userInfo.storeId == 'f564713c03404ae6b6eae34351416d7a' 
                ){
                // 打标签
                mrzzapi.fans.insertFansTag({
                  openid: that.store.data.openid,
                  user_tag_id: that.data.tagId
                }).then(res => {
                  that.setData({
                    showQrcode: true
                  })
                })
              } else {
                that.goLink();
              }
            }, 1000)
          }
        })
        app.globalData.linkParams = {};
      } else {
        app.myShowToast(res.msg);
        if (res.err == 508) {
          setTimeout(function () {
            wx.redirectTo({
              url: '/pages/home/advert',
            })
          }, 1000)
        }
      }
      that.data.subKey = true;
    })
  },

  // 新增埋点
  pointerEvent(){
    let that = this;
   

    if (that.store.data.inviteOpenid) {
      mrzzapi.fans.getUserId(that.store.data.inviteOpenid).then(result => {

      }).catch(err => {
        console.warn('getUserId error:', err)
      })

    }else{

    }

  },

  //新增分享拉新记录
  addSharePullNew(datas) {

    //  activityId: "a220a5b13d2f4535a984defb3f936a3b"
    //  invitedOpenid: "oD4jk5H6weR0LKeTLy4vOg4Y75No"
    //  openid: "oD4jk5CbQw8oD1P1sc96OAGbfwZo"
    //  storeId: "8e5972cc2ea6450ea75ce7c7117a2bb9"
    subapi.analysis.addSharePullNew(datas).then(function (res) { })
    
    // 获取当前的拉新完成记录详情
  },


  // 拉新事件埋点 - 后端上报
  // addSharePullNewEvent(activityId,openid,invitedOpenid) {
  //   let that = this;
  //   let page_source = '拉新活动';
  //   let activity_id = activityId;
  //   let invitePeople = invitedOpenid;
  //   let activity_name = ''; 
  //   let action = '拉到新人';
  //   let action_id = openid;
  //   let action_name = that.data.nicknameStr;
  //   let new_user_count = 0;
  //   let required_new_user_count = 0;
  //   let is_successful = false;
  //   let reward = '';
  //   let template_id = '';
  //   let template_name = '';
  //   // 查询拉新活动详情
  //   subapi.activitys.getActDetail({ id: activity_id }).then(function (res) {
  //     if (res.err == 0) {
  //       if (res.data) {
  //         activity_name = res.data.title;
  //         required_new_user_count = res.data.activityValue;
  //         template_id = res.data.templateId;
  //         let odata = {
  //           activityId: activity_id,
  //           invitePeople: invitePeople
  //         };
  //         subapi.activitys.getPullNewNum(odata).then(function(res){
  //           if(res.err == 0){
  //             new_user_count = res.data || 0;
  //             is_successful = res.data >= required_new_user_count ? true : false
  //           }
  //           // 获取千人千面模板名称
  //           let server_mrzz_url = 'https://mrzz.osmyxy.com';
  //           wx.request({
  //             url: server_mrzz_url + '/api/zfs.different_template/getTemplateName',
  //             data: {
  //               templateId: template_id
  //             },
  //             header: { 'content-type': 'application/json' },
  //             method: 'POST',
  //             dataType: 'json',
  //             responseType: 'text',
  //             success: (result) => {
  //               template_name = result.data.data.templateName
  //             }
  //           });
  //           // 获取活动奖励

  //         })
  //         that.getActIsComplete();
  //       }
  //     }
  //   })
  // },

  onLoad: function (options) {
    let that = this;
    that.randomString();
    if(options && options.wherefrom){
      that.setData({
        wherefrom: options.wherefrom
      })
    }
    wx.login({
      success: (res) => {
        this.data.phoneCode = res.code;
      }
    })
  },



  /**
   * 用户点击右上角分享
   */
  onShareAppMessage: function () {

  }
})
