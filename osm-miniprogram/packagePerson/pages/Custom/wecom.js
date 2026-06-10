import create from '../../../utils/create'
import store from '../../../store/index'
import mrzzapi from '../../../apimrzz/mrzzapi'

const app = getApp()

create.Page(store, {

  use: [
    'isWxWork'
  ],


  /**
   * 页面的初始数据
   */
  data: {
    entry: '',
    externalUserid: '',
    // userid: '',
    title: '消费者详情',
    fansInfo: {},
    tagList: [],
    miniProgramInfo: {}, // 小程序信息
    active: 0,
    miniProgramActive: 0,
    bingkunActive: 0,
    showList: [],
    showListTotal: 0,
    baseImageUrl: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles/b383f51c-7d09-473a-b8e8-222da7edfa06.png',
    page: 1,
    limit: 50,
    lastpage: true,
    total: 0,
    totalPage: 1,
    showPage: false,     //显示页面
    isSkeleton: true,   //显示加载屏
    isShowMiniProgram: true,
    isShowBingkun: true,
    showActionSheet: false,
    currentSelect: '',
    actions:[],  // 操作列表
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

  // 弹出动作面板
  doAction(event) {
    let that = this
    let text = event.currentTarget.dataset.text
    let type = event.currentTarget.dataset.type
    if(type == 'phone'){
      // 手机号
      let actions = [
        {
          name: '拨打电话',
          color: '#2d8cf0'
        },
        {
          name: '复制号码',
          color: '#19be6b'
        }
      ]
      that.setData({
        showActionSheet: true,
        currentSelect: text,
        actions: actions
      })
    }else if(type == 'openid'){
      // openid
      let actions = [
        {
          name: '复制openid',
          color: '#19be6b'
        }
      ]
      that.setData({
        showActionSheet: true,
        currentSelect: text,
        actions: actions
      })
    
    }else if(type == 'memberid'){
      // 会员号
      let actions = [
        {
          name: '复制会员号',
          color: '#19be6b'
        }
      ]
      that.setData({
        showActionSheet: true,
        currentSelect: text,
        actions: actions
      })
    }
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
    // console.log(text)
    if(text == '拨打电话'){
      wx.makePhoneCall({
        phoneNumber: that.data.currentSelect
      })
    }else if(text == '复制号码' || text == '复制openid' || text == '复制会员号'){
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

  // ①企业微信登录
  wecomLogin() {
    let that = this
    // 获取登录凭证
    wx.qy.login({
      suiteId: '', //非必填，第三方应用的suiteid，自建应用不填。若第三方小程序绑定多个第三方应用时，建议填上该字段
      success: function (res) {
        if (res.code) {
          let odata = {
            code: res.code
          }
          mrzzapi.wecom.code2Session(odata).then(result => {
            if (result.code == 200) {
              wx.qy.checkSession({
                success: function (res) {
                  that.setData({
                    userid: result.data.userid
                  })
                  // 获取当前进入小程序的入口
                  that.getContext()
                  // 测试 发布之前要切回
                  // that.getExternalInfo('wmGHMydgAAQV08zURNHyGkMcHbJwHNzg')
                },
                fail: function (res) {
                  // console.log('session_key 已经失效，需要重新执行登录流程')
                  this.wecomLogin();
                }
              })
            }
          })
        }
      },
      fail: function (res) {
        that.backIndex('请从企业微信端进入')
      }
    });
  },

  // ②获取当前进入小程序的入口
  getContext() {
    // console.log('getContext fuction start')
    let that = this
    wx.qy.getContext({
      success(res) {
        console.log('getContext',res)
        if(res.entry == 'single_chat_tools' || res.entry == 'contact_profile' || res.entry == 'normal') {
          that.getCurExternalContact()
        }else{
          that.backIndex('入口错误，请从聊天窗口底部菜单点击进入')
        }
      },
      fail(res) {
        that.backIndex('请从聊天窗口底部菜单点击进入')
      }
    })
  },

  // ③获取当前外部联系人userid
  getCurExternalContact() {
    let that = this
    wx.qy.getCurExternalContact({
      success(res) {
        that.setData({
          externalUserid: res.userId
        })
        that.getExternalInfo(res.userId)
      },
    })
  },

  // ④获取外部联系人信息详情
  getExternalInfo(externalUserid) {
    let that = this

    let odata = {
      externalId: externalUserid
    }
    mrzzapi.wecom.getFansInfo(odata).then(result => {
      if (result.code == 200) {
        let tagList = [];
        let isShowMiniProgram = false
        let isShowBingkun = false
        if (result.data.isHaveFansInfo) {
          tagList.push('小程序用户')
          that.getRecord(result.data.miniProgramInfo.openid)
          isShowMiniProgram = false
        }
        if (result.data.isHaveBingkunInfo) {
          tagList.push('百货专柜会员')
          isShowBingkun = false
        }
        tagList.push('已加企微')
        that.setData({
          fansInfo: result.data,
          tagList: tagList,
          miniProgramInfo: result.data.miniProgramInfo,
          isSkeleton: false,
          isShowMiniProgram: isShowMiniProgram,
          isShowBingkun: isShowBingkun
        })
      }
    })
  },

  // 返回首页
  backIndex(text) {
    // 提示请从企业微信端进入
    wx.showModal({
      title: '提示',
      content: text,
      showCancel: false,
      success(res) {
        if (res.confirm) {
          wx.switchTab({
            url: '/pages/home/index',
          });
        }
      }
    })
  },

  // 改变平台
  onChangeActive(event) {
    let that = this
    that.setData({
      active: event.detail.index
    })
    that.getRecord(that.data.miniProgramInfo.openid)
  },

  // onChangeMiniProgramActive
  onChangeMiniProgramActive(event) {
    let that = this
    that.setData({
      miniProgramActive: event.detail.index
    })
    that.getRecord(that.data.miniProgramInfo.openid)
  },

  // onChangeBingkunActive
  onChangeBingkunActive(event) {
    let that = this
    that.setData({
      bingkunActive: event.detail.index
    })
    that.getRecord(that.data.fansInfo.bingkunInfo.memberCode)
  },

  // 获取记录详情
  getRecord(openid) {
    let that = this
    let active = that.data.active
    let nowActive = 0
    let nowType = 0
    let id = openid
    if (active == 0) {
      // 小程序
      nowActive = 1
      nowType = that.data.miniProgramActive
    } else {
      // 百货
      nowActive = 2
      nowType = that.data.bingkunActive
      id = that.data.fansInfo.bingkunInfo.memberCode
    }
    let odata = {
      id: id,
      active: nowActive,
      type: nowType,
      limit: that.data.limit,
      page: that.data.page
    }
    mrzzapi.wecom.getRecord(odata).then(result => {
      if (result.code == 200) {
        that.setData({
          showList: result.data.list,
          showListTotal: result.data.total
        })
      }
    })
  },

  // 前往详情
  goDetail(event) {
    let that = this
    let querytype = event.currentTarget.dataset.querytype
    let id = event.currentTarget.dataset.id
    // 跳转到详情页
    wx.navigateTo({
      url: '/packagePerson/pages/Custom/detail?id=' + id + '&querytype=' + querytype,
    })
  },
  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    let that = this    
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
    let that = this
    // 显示界面
    that.init()
    that.wecomLogin()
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
    let that = this;
    let imageUrl = 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/df336395-664e-401f-b5cc-da64a8534f4b.jpg?';

    var _path = ('/packagePerson/pages/Custom/wecom');
    // console.log(imageUrl)
    return {
      title: that.data.title,
      path: _path,
      imageUrl: imageUrl
    }
  }
})