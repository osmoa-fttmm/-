import create from '../../../utils/create'
import store from '../../../store/index'
import subapi from '../../../api/subapi'
import moment from '../../../utils/moment.min'
const fansApi = require('../../../apimrzz/modules/fans')

//获取应用实例
const app = getApp()

moment.defineLocale('zh-cn', {
  relativeTime: {
    future: '%s后',
  },
});

/**
 * 合并短时间内多次 setData 为一次调用
 */
function installBufferedSetData(pageInstance) {
  pageInstance._pendingData = null
  pageInstance._pendingTimer = null
  pageInstance._bufferSetData = function (data) {
    if (!this._pendingData) {
      this._pendingData = {}
    }
    Object.assign(this._pendingData, data)
    if (!this._pendingTimer) {
      this._pendingTimer = setTimeout(() => {
        var d = this._pendingData
        this._pendingData = null
        this._pendingTimer = null
        if (d) this.setData(d)
      }, 200)
    }
  }
}

create.Page(store, {
  use: [
    'bottomLift',
    'isBan',          //是否封禁
    'isVip',          //是否会员
    'isLogin',        //成功获取个人信息
    'userInfo',       //个人信息
    'inviteOpenid',   //邀请人openid
    'isTapShare',
    'userIdentity'
  ],

  /**
   * 页面的初始数据
   */
  data: {
    showPage: false,
    pageTitle: '新品体验预约',
    bannerList: [],     //banner列表
    tabIdx: '1',
    lists: [],          //列表
    currpage: 1,        //列表分页
    pagesize: 10,       //列表每页数量
    allpages: 1,        //列表总页数
    isLoaded: false,    //接口请求完成
    showMore: false,    //显示底部加载提示
    noMore: false,      //没有更多
    shareTitle: '',     //分享标题
    shareImg: '',       //分享图
    sharePosterTitle: '',   //分享海报标题
    sharePosterImg: '',     //分享海报图
    logInfo: {},        //弹窗信息
    nowGiftId: '',      //当前点击新品id
    awardedList: [],    //中奖清单
    awardCurrpage: 1,   //中奖清单分页
    awardPagesize: 10,  //中奖每页数量
    awardAllpages: 1,   //中奖清单总页数
    awardLoaded: false, //中奖清单接口完成
    showDialog: false,  //显示浮层
    timers: null,       //是否核销定时器
    qrCode: '',         //核销二维码
    shareInfoType: 2,   // 2为默认后台所配置的分享配置，21为2023年3月3日百货活动的专属配置
    needChangeStore : false,
    storeId : '',
    isOwnStore : '1',
    userId:'',
    total_reservation_count: 0,   //埋点事件属性_预约总数
  
  },

  //非深注册或封禁用户不能填写
  clickPageMask() {
    if (app.showDialog('新品预约活动页')) { return }
  },

  //切换tab
  clickTab(e) {
    if (e.target.dataset.id) {
      this.setData({
        tabIdx: e.target.dataset.id,
        nowGiftId: '',
        currpage: 1,
        allpages: 1,
        lists: [],
        isLoaded: false,
        showMore: false,
        noMore: false
      })
      if (e.target.dataset.id == 1) {
        this.newOrderGoods()
      } else {
        this.getExchangeGifts()
      }
    }
  },

  //获取是否可参与预约
  newOrderButton() {
    let that = this;
    subapi.subscribe.newOrderButton({ type: 1 }).then(function (res) {
      if (res.err == 0) {
        if (!that.store.data.userInfo.storeId || res.data.list.length <= 0) {
          wx.showModal({
            content: '当前活动为专属活动，暂不满足参与条件',
            showCancel: false,
            confirmText: '知道了',
            success(res) {
              if (res.confirm) {
                wx.switchTab({
                  url: '/pages/personal/index',
                })
              }
            }
          })
        } else {
          that.getBanner();
          that.data.tabIdx == 1 ? that.newOrderGoods() : that.getExchangeGifts();
          that.prefectureShare();
          that.setData({
            showPage: true
          })
        }
      } else {
        app.myShowToast(res.msg)
      }
    })
  },

  //获取banner
  getBanner() {
    let that = this;
    subapi.games.getGameBanner({ type: 5 }).then(function (res) {
      if (res.err == 0) {
        let arr = [];
        if (res.data.list.length > 0) {
          for (let i = 0; i < res.data.list.length; i++) {
            arr.push({
              img: res.data.list[i].picture,
              url: res.data.list[i].link
            })
          }
        }
        that._bufferSetData({
          bannerList: arr
        })
      } else {
        app.myShowToast(res.msg);
      }
    })
  },

  //获取新品列表
  newOrderGoods() {
    let that = this;
    let odata = {
      currpage: that.data.currpage,
      pagesize: that.data.pagesize
    }
    subapi.subscribe.newOrderGoods(odata).then(function (res) {
      if (res.err == 0) {
        that.data.allpages = res.data.pages;
        if (res.data.list.length > 0) {
          for (let i = 0; i < res.data.list.length; i++) {
            res.data.list[i].status = moment(new Date()).valueOf() < moment(res.data.list[i].startTime).valueOf() ? 1 : (moment(new Date()).valueOf() >= moment(res.data.list[i].endTime).valueOf() ? 3 : 2);
            res.data.list[i].startTime = moment(res.data.list[i].startTime).format('YYYY-MM-DD HH:mm');
            res.data.list[i].endTime = moment(res.data.list[i].endTime).format('YYYY-MM-DD HH:mm');
            res.data.list[i].isLottery = moment(res.data.list[i].lotteryTime).valueOf() <= moment(new Date()).valueOf() ? true : false;
          }
        }
        that._bufferSetData({
          ['lists[' + (that.data.currpage - 1) + ']']: res.data.list,
          showMore: false,
          isLoaded: true
        })
      } else {
        app.myShowToast(res.msg)
      }
    })
  },

  //点击新品按钮
  clickNewProdBtn(e) {
    if (e.currentTarget.dataset.status != 2 || e.currentTarget.dataset.isreserve == 1) { return }
    app.addSubscrideStatistics(e.currentTarget.dataset.id, 1);
    if (e.currentTarget.dataset.guidejoin == 2 && this.store.data.userIdentity && this.store.data.userIdentity != 2) {
      app.myShowToast('该新品预约工作人员不可参与');
      return
    }
    if (e.currentTarget.dataset.limit == 1) {
      app.myShowToast('该新品预约您已达预约上限');
      return
    }
    if (e.currentTarget.dataset.orderintegral > e.currentTarget.dataset.userintegral) {
      app.myShowToast('珍珠币不足');
      return
    }
    app.globalData.subscribeRules = e.currentTarget.dataset.rules || '';
    wx.navigateTo({
      url: '/pages/subscribe/forms/index?id=' + e.currentTarget.dataset.id + '&name=' + e.currentTarget.dataset.name + '&isFillInAddress=' + e.currentTarget.dataset.isaddress + '&orderIntegral=' + e.currentTarget.dataset.orderintegral + '&type=1',
    })
  },

  //获取已预约记录
  getExchangeGifts() {
    let that = this;
    let odata = {};
    if (that.data.nowGiftId) {   //获取中奖清单
      odata = {
        currpage: that.data.awardCurrpage,
        pagesize: that.data.awardPagesize,
        giftId: that.data.nowGiftId,
        lotteryStatus: 2,
        type: 2
      }
    } else {
      odata = {
        currpage: that.data.currpage,
        pagesize: that.data.pagesize,
        fansId: that.store.data.userInfo.openid,
        type: 2
      }
    }
    subapi.integral.getExchangeGifts(odata).then(function (res) {
      if (res.err == 0) {
        if (that.data.nowGiftId) {
          that.data.awardAllpages = res.data.pages;
          that.setData({
            ['awardedList[' + (that.data.awardCurrpage - 1) + ']']: res.data.list.length > 0 ? res.data.list : [],
            awardLoaded: true,
            showDialog: res.data.list.length > 0 ? true : false
          })
          return
        }
        that.data.allpages = res.data.pages;
        if (res.data.list.length > 0) {
          for (let i = 0; i < res.data.list.length; i++) {
            res.data.list[i].lotteryTimeText = res.data.list[i].lotteryTime ? moment(res.data.list[i].lotteryTime, "YYYY-MM-DD HH:mm:ss").fromNow() : '';
            res.data.list[i].isCustomizedActivity = res.data.list[i].giftId == '3a5d7f245b9b46739608f4a36627d056' || res.data.list[i].giftId == '1d72628e32dc4c1d9c31dfad5b27b944' ? true : false;
          }
        }
        // 非渲染字段直接赋值
        that.data.total_reservation_count = res.data.total;
        that._bufferSetData({
          ['lists[' + (that.data.currpage - 1) + ']']: res.data.list,
          showMore: false,
          isLoaded: true
        })
        // 上报埋点数据
        that.reportData();
      } else {
        app.myShowToast(res.msg);
      }
    })
  },

  // 上报埋点数据
  reportData(){
    let that = this;

  },

  //获取更多中奖名单
  getMoreWiner() {
    if (!this.data.awardLoaded) { return };
    if (this.data.awardCurrpage < this.data.awardAllpages) {
      this.setData({
        awardLoaded: false
      })
      this.data.awardCurrpage++;
      this.getExchangeGifts()
    }
  },

  //点击某条记录
  clickItem(e) {
    if (this.data.tabIdx == 2) {
      let _pindex = e.target.dataset.pindex;
      let _index = e.target.dataset.index;
      let datas = this.data.lists[_pindex][_index];
      if (datas.goodsExpirationTime && moment(new Date()).valueOf() > moment(datas.goodsExpirationTime).valueOf()) {
        app.myShowToast('抱歉！新品体验期限已过');
        return
      }
      if (e.target.dataset.islottery == 2 && e.target.dataset.awarded != 2) {       //已开奖未中奖
        this.setData({
          awardedList: [],
          awardCurrpage: 1,
          awardAllpages: 1,
          logInfo: {
            isLottery: datas.isLottery,
            isAwarded: datas.isAwarded
          }
        })
        this.data.nowGiftId = e.target.dataset.id;
        this.getExchangeGifts();
        return
      }
      this.setData({
        logInfo: datas,
        qrCode: datas.qrCode ? 'data:image/png;base64,' + datas.qrCode.replace(/[\r\n]/g, "") : '',
        showDialog: true
      })
      if (datas.exchangeStatus == '1') {
        clearTimeout(this.data.timers);
        this.getExchangeStatus(datas.id, _pindex, _index);
      }
    }
  },

  //点击复制文本
  copyText(e) {
    app.copyText(e.currentTarget.dataset.id)
  },

  //关闭浮层
  closeDialog() {
    clearTimeout(this.data.timers);
    this.setData({
      showDialog: false
    })
  },

  //加载更多
  getMoreLog() {
    if (!this.data.isLoaded) { return };
    if (this.data.currpage >= this.data.allpages) {
      this.setData({
        showMore: true,
        noMore: true
      })
    } else {
      this.setData({
        isLoaded: false,
        showMore: true,
        noMore: false,
      })
      this.data.currpage++;
      if (this.data.tabIdx == 1) {
        this.newOrderGoods()
      } else {
        this.getExchangeGifts()
      }
    }
  },

  //获取分享配置
  prefectureShare() {
    let that = this;
    // wx.request({
    //   url: 'https://mrzzgzh.osmyxy.com/miniprogram/miniprogram.fans/test?id=' + that.store.data.userInfo.id,
    //   method: 'GET',
    //   header: {
    //     'content-type': 'application/json'
    //   },
    //   success: function (res) {
    //     if (res.data.data.data) {
    //       that.setData({
    //         shareInfoType: 21
    //       })
    //     }

    //   },
    //   fail: function (res) {
    //   },
    //   complete: function (res) {
    //     console.log(res)

    //    }

    // })
            // 传参数2是通用的
        // 参数21是额外百货的
        subapi.prefectureShare({ type: 2 }).then(function (res) {
          if (res.err == 0) {
            if (res.data.list.length > 0) {
              var item = res.data.list[0];
              that._bufferSetData({
                sharePosterTitle: item.integralExchangePosterTitle,
                sharePosterImg: item.integralExchangePosterPicture
              })
              // 非渲染字段，直接赋值避免bridge开销
              that.data.posterTypeId = item.id;
              that.data.shareTitle = item.integralExchangeShareTitle;
              that.data.shareImg = item.integralExchangerSharePicture;
            }
          } else {
            app.myShowToast(res.msg)
          }
        })

  },

  //生成海报
  creatPoster() {
    const child = this.selectComponent('#creatSharePoster');
    child.creatPoster(this.data.posterTypeId, 13);
  },

  //获取核销状态
  getExchangeStatus(id, pindex, index) {
    let that = this;
    subapi.integral.getExchangeStatus({ id: id }).then(function (res) {
      if (res.err == 0) {
        if (res.data == '1') {
          that.data.timers = setTimeout(function () {
            that.getExchangeStatus(id)
          }, 1000)
        } else if (res.data == '2') {
          clearTimeout(that.data.timers);
          that.setData({
            ['lists[' + pindex + '][' + index + '].exchangeStatus']: res.data
          })
        }
      }
    })
  },

  // 更改门店
setFanStore(){
  let that = this;
  fansApi.updateStore(that.store.data.openid, that.data.storeId).then(res => {
    if (res.code === 1) {
      that.data.isOwnStore = '1';
      if (app.showDialog('新品预约活动页')) { return }
      // 如果没有授权手机号，则展示授权页面
      subapi.personal.getLoginDetail({ openid: that.store.data.userInfo.openid }).then(function (res) {
        if (res.err == 0) {
          store.data.userInfo = res.data;
          that.newOrderButton()
        }
      })
    }
  })
},

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    let that = this;
    if (!that._bufferSetData) installBufferedSetData(that);

    that.store.data.activityId = (options && options.id) || that.store.data.activityId;
    that.store.data.inviteOpenid = (options && options.inviteOpenid) || that.store.data.inviteOpenid;

    app.checkLogin(function () {
      if (app.showDialog('新品预约活动页')) { return }
      that.data.isOwnStore = that.store.data.userInfo.csStore ? '1' : '0';
      that.data.userId = that.store.data.userInfo.id;
      let initData = {}
      if(options && options.tabIdx) {
        initData.tabIdx = options.tabIdx;
      }
      if(options && options.storeid){
        initData.needChangeStore = true;
        initData.inviteOpenid = (options && options.inviteOpenid) || that.store.data.inviteOpenid;
        initData.storeId = options.storeid;
      }
      if (Object.keys(initData).length > 0) that.setData(initData)
      if(that.data.isOwnStore == '0'){
        // 无门店
        if(that.data.needChangeStore){
          // 去执行变更门店
          that.setFanStore()
        }else{
          that.newOrderButton()
        }
      }else{
        that.newOrderButton()
      } 
    })
  },


  onHide: function () {
    this.data.timers && clearTimeout(this.data.timers)
  },

  onUnload: function () {
    this.data.timers && clearTimeout(this.data.timers)
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage: function () {
    let that = this;
    that.store.data.isTapShare = true;
    var _path = '/pages/home/index?redirectUrl=' + encodeURIComponent("/pages/subscribe/newProduct/index") + '&id=' + that.data.posterTypeId + '&inviteOpenid=' + that.store.data.openid + (that.store.data.userInfo.storeId ? '&storeId=' + that.store.data.userInfo.storeId : '');
 
    return {
      title: that.data.shareTitle,
      path: _path,
      imageUrl: that.data.shareImg || that.store.data.siteResources.shareImg
    }
  }
})