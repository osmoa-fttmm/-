import create from '../../utils/create'
import store from '../../store/index'
import subapi from '../../api/subapi'
import mrzzapi from '../../apimrzz/mrzzapi'
const fansApi = require('../../apimrzz/modules/fans')
const moment = require('../../utils/moment.min.js');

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
    'openid',
    'siteResources'
  ],

  /**
   * 页面的初始数据
   */
  data: {
    allpages: 1,
    currpage: 1,
    pagesize: 10,
    type: '1',
    isLoaded: false,
    showMore: false,    //显示底部加载提示
    noMore: false,      //没有更多
    scrollTopNum: '',
    liveList: [],        //列表
    praiseKey: true,
    showDiv: false,
    nowTime: moment(new Date()).valueOf(),
    timers: [],
    tabIdx: '2',
    showPage: false,     //显示页面
    isSkeleton: true,   //显示骨架屏
    subKey: true,
    subKey2: true,
    minilivearr: [],
    liveDialogImg: "",
    liveDialogBtnImg: "",
    showLiveDialog: false,
    isQrIn: false,
    readyGetQrQuery: true,
    needChangeStore: false,
    inviteOpenid: '',
    storeId: '',
    mpAuthorization: '',
    isOwnStore: '1',
    userId: '',
    needGoNewproductId: 'c27dc72fd8514b829a1dcd07b929aed3',
    showWeComQr: false,     // 2023-03-28 Abel:显示企业微信二维码         from Json 20230328LiveBroadcastWeComConfig.Json
    showWeComQrImgUrl: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/7cf94be2-ddee-471c-b001-7be63e15e118.png',  // 2023-03-28 Abel:企业微信二维码图片url      from Json 20230328LiveBroadcastWeComConfig.Json
    showWeComQrText: '扫码进群，不定期送周边福利及兑换周边！（群内请勿重复进入）',    // 2023-03-28 Abel:企业微信二维码文案         from Json 20230328LiveBroadcastWeComConfig.Json
    platformPhone:{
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

  //回顶部
  goScrollTop() {
    this.setData({
      scrollTopNum: 0
    })
  },

  //切换列表
  changeTab(e) {
    if (e.target.dataset.id) {
      this.setData({
        tabIdx: e.target.dataset.id,
        isLoaded: false,
        showMore: false,
        liveList: []
      })
      this.data.currpage = 1;
      this.data.timers.forEach(function (item) {
        clearTimeout(item)
      })
      this.getLiveList()
    }
  },

  //获取指定门店/rfm列表
  getLiveList() {
    let that = this;
    if (!that.data.subKey) { return };
    that.data.subKey = false;
    let odata = {
      currpage: that.data.currpage,
      pagesize: that.data.pagesize,
      type: that.data.tabIdx
    };
    if (that.store.data.userInfo && that.store.data.userInfo.storeId) {
      odata.storeId = that.store.data.userInfo.storeId
    }
    if (that.store.data.userInfo && that.store.data.userInfo.realRfmTagId) {
      odata.rfmTagId = that.store.data.userInfo.realRfmTagId
    }
    subapi.lives.getLiveList(odata).then(function (res) {
      if (res.err == 0) {

        let arr = [];
        that.data.allpages = res.data.pages;
        if (res.data.list.length > 0) {
          for (let i = 0; i < res.data.list.length; i++) {
            arr.push({
              id: res.data.list[i].id,
              type: res.data.list[i].type,
              currpage: that.data.currpage - 1,
              src: res.data.list[i].coverImage,
              title: res.data.list[i].title,
              txt: res.data.list[i].content,
              liveLink: res.data.list[i].liveLink,
              playback: res.data.list[i].playback,
              like: res.data.list[i].praiseCount,
              views: res.data.list[i].watchCount > 10000 ? (res.data.list[i].watchCount / 10000).toFixed(1) + '万' : res.data.list[i].watchCount,
              isPraise: res.data.list[i].voteStatus == 1 ? true : false,
              orderPush: res.data.list[i].orderPush,
              orderTime: res.data.list[i].orderTime ? moment(res.data.list[i].orderTime).valueOf() : 0,
              cutTime: '',
              createAt: moment(res.data.list[i].createAt).valueOf(),
              templateId: res.data.list[i].templateId,
            })
          }
        }
        if (that.data.tabIdx == 1) {
          var arr4 = [], arr5 = [], arr6 = [];
          for (let m = 0; m < arr.length; m++) {
            if (arr[m].type == '1') {                //直播
              arr4.push(arr[m])
            } else if (arr[m].type == '3') {          //预约直播
              arr5.push(arr[m])
            } else {
              arr6.push(arr[m])
            }
          }
          arr = arr4.sort((a, b) => { return b.createAt - a.createAt }).concat(arr5.sort((c, d) => { return c.orderTime - d.orderTime })).concat(arr6.sort((e, f) => { return e.orderTime - f.orderTime }));
        }
        that.setData({
          ['liveList[' + (that.data.currpage - 1) + ']']: arr.length > 0 ? arr : [],
          isLoaded: true,
          showDiv: true,
          isSkeleton: false
        })
        if (that.data.liveList.length > 0) {
          for (let j = 0; j < that.data.liveList.length; j++) {
            for (let k = 0; k < that.data.liveList[j].length; k++) {
              if (that.data.liveList[j][k].type == 3 && that.data.liveList[j][k].orderTime && that.data.liveList[j][k].orderTime > that.data.nowTime) {
                that.cutTime(k, that.data.liveList[j][k].orderTime)
              }
            }
          }
        }
      } else {
        app.myShowToast(res.msg);
      }
      that.data.subKey = true;
    })
  },

  // 关闭企业微信二维码弹窗
  hideWeComQr() {
    let that = this;
    that.setData({
      showWeComQr: false
    })
  },

  // 打开企业微信二维码弹窗
  showWeComQr() {
    let that = this;
    // 判断用户是否已经添加到企业微信内
    if (that.store.data.userInfo && that.store.data.userInfo.isEnterpriseUser == 2) {
      that.setData({
        showWeComQr: true
      })
    }
  },

  //倒计时
  cutTime(index, liveTime) {
    let that = this;
    let _liveTime = liveTime;
    let _now = moment(new Date()).valueOf();
    let _cutTime = _liveTime - _now;
    let _d = Math.floor(_cutTime / (1000 * 60 * 60 * 24)).toString().padStart(2, '0');
    let _h = Math.floor(_cutTime / (1000 * 60 * 60) % 24).toString().padStart(2, '0');
    let _m = Math.floor(_cutTime / (1000 * 60) % 60).toString().padStart(2, '0');
    let _s = Math.floor(_cutTime / 1000 % 60).toString().padStart(2, '0');
    that.data.timers[index] = setTimeout(function () {
      if (_cutTime <= 1000) {
        clearTimeout(that.data.timers[index]);
        that.setData({
          nowTime: _now + 1000
        })
      } else {
        that.cutTime(index, liveTime);
      }
    }, 1000)
    that.setData({
      nowTime: _now,
      ['liveList[' + (that.data.currpage - 1) + '][' + index + '].cutTime']: _d + " 天 " + _h + " 时 " + _m + " 分 " + _s + " 秒",
    })
  },

  //点赞
  clickLike(e) {
    let that = this;
    let odata = {};
    if (app.showDialog('直播导航页')) { return };
    if (!that.data.praiseKey) { return };
    odata.userId = that.store.data.openid;
    odata.recordId = e.currentTarget.dataset.id;
    odata.status = e.currentTarget.dataset.like ? 2 : 1;
    odata.type = 2;
    that.data.praiseKey = false;
    subapi.home.setLike(odata).then(function (res) {
      if (res.err == 0) {
        app.myShowToast(e.currentTarget.dataset.like ? '已取消点赞' : '已点赞', 'success');
        let _page = e.currentTarget.dataset.page;
        let _idx = e.currentTarget.dataset.idx;
        if (e.currentTarget.dataset.like) {
          that.setData({
            ['liveList[' + _page + '][' + _idx + '].isPraise']: false,
            ['liveList[' + _page + '][' + _idx + '].like']: that.data.liveList[_page][_idx].like - 1
          })
        } else {
          that.setData({
            ['liveList[' + _page + '][' + _idx + '].isPraise']: true,
            ['liveList[' + _page + '][' + _idx + '].like']: that.data.liveList[_page][_idx].like + 1
          })
        }
      } else {
        app.myShowToast(res.msg);
      }
      that.data.praiseKey = true;
    })
  },

  //预约直播
  orderLive(liveId, page, index) {
    let that = this;
    let _tmplIds = ['3P_hXd5yILQy9JejdXOe142HJ0sFCPZCIXPYOHnYXiM'];
    wx.requestSubscribeMessage({
      tmplIds: _tmplIds,
      complete() {
        subapi.lives.addOrderMessage({
          openid: that.store.data.openid,
          liveId: liveId
        }).then(function () {
          that.setData({
            ['liveList[' + page + '][' + index + '].orderPush']: 2
          })
          app.myShowToast('预约成功', 'success');
          // if (liveId == '0472cec20ad3462eae847790459e0052') {
          //   wx.navigateTo({
          //     url: '/pages/subscribe/newProduct/index',
          //   })
          // }
          if (liveId == '55991b7e1b0348e4b43aef9988110633') {
            that.showWeComQr()
          }
        })
      }
    })
  },

  // 上报埋点事件
  reportEvent(title, id, templateId, action) {

    let that = this;
    let _templateid = templateId;
    mrzzapi.template.getTemplateName({ templateId: _templateid }).catch(function() {})
  },

  //跳转
  goLink(e) {
    let that = this;
    if (app.showDialog('直播导航页')) { return };
    if (e.currentTarget.dataset.type == 3) {
      if (e.currentTarget.dataset.time - that.data.nowTime > 5 * 60 * 1000) {
        if (e.currentTarget.dataset.order == 2) {
          app.myShowToast('您已成功预约该直播~');
          that.reportEvent(e.currentTarget.dataset.title, e.currentTarget.dataset.id, e.currentTarget.dataset.templateid, '预约直播');
          if (e.currentTarget.dataset.id == '55991b7e1b0348e4b43aef9988110633') {
            that.showWeComQr()
          }
          // 跳转盲盒抽奖预约 2023年5月25日
          // if (e.currentTarget.dataset.id == '0472cec20ad3462eae847790459e0052') {
          //   wx.navigateTo({
          //     url: '/pages/subscribe/newProduct/index',
          //   })
          // }

        } else {
          that.orderLive(e.currentTarget.dataset.id, e.currentTarget.dataset.page, e.currentTarget.dataset.idx);
        }
        return false
      }
      if (e.currentTarget.dataset.time - that.data.nowTime > 0 && e.currentTarget.dataset.time - that.data.nowTime <= 5 * 60 * 1000) {
        that.reportEvent(e.currentTarget.dataset.title, e.currentTarget.dataset.id, e.currentTarget.dataset.templateid, '等待直播开始');
        app.myShowToast('直播马上开始啦~');
        return false
      }
    }
    if (e.currentTarget.dataset.link) {
      that.reportEvent(e.currentTarget.dataset.title, e.currentTarget.dataset.id, e.currentTarget.dataset.templateid, '进入直播间');
      //记录观看数
      subapi.lives.getLiveDetail({ id: e.currentTarget.dataset.id }).then(function (res) {
        if (res.err == 0) {

        } else {
          app.myShowToast(res.msg);
        }
      })
      let _link = e.currentTarget.dataset.link;
      if (/^(sph)/.test(_link)) {
        wx.openChannelsLive({
          finderUserName: _link
        })
      } else if (/^(plugin-private)/.test(_link)) {
        let pos = _link.indexOf("=");
        let roomId = _link.substring(pos + 1);

        wx.navigateTo({
          url: `plugin-private://wx2b03c6e691cd7370/pages/live-player-plugin?room_id=${roomId}`,
          success: function (res) {

            wx.request({
              url: 'https://zfs.osmyxy.com/osm-api-data/api/v1/bp/addBp',
              method: 'POST',
              data: {
                openid: that.store.data.openid,
                platform: "wx-mini-liveBroadcast",
                type: _link
              },
              header: {
                'content-type': 'application/json'
              }
            })
          }
        })
      } else {
        wx.navigateToMiniProgram({
          appId: that.store.data.siteResources.livingAppid,
          path: '/' + _link,
          envVersion: 'release',
          success(res) { }
        })
      }
    } else {
      app.myShowToast('直播尚未开始，请耐心等候');
    }
  },

  //加载更多
  getMore() {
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
      this.getLiveList();
    }
  },

  // 关闭弹窗 2022-5-21 张志伟
  closeHomeDialog() {
    this.setData({
      showLiveDialog: false
    })
  },

  // 更改门店
  setFanStore() {
    let that = this;
    fansApi.updateStore(that.store.data.openid, that.data.storeId).then(res => {
      if (res.code === 1) {
        that.setData({
          isOwnStore: '1'
        })
        that.getLiveList()
      }
    })
  },

  // 查询服务器来源配置
  getServerConfig() {
    let that = this;
    wx.request({
      url: 'https://zfs.osmyxy.com/official/20230328LiveBroadcastWeComConfig.json',
      data: {},
      header: { 'content-type': 'application/json' },
      method: 'GET',
      dataType: 'json',
      responseType: 'text',
      success: (result) => {
        that.setData({
          needChangeStore: result.data.config.needChangeStore,
          inviteOpenid: result.data.config.inviteOpenid,
          storeId: result.data.config.storeId,
          showWeComQr: result.data.config.showWeComQr,
          showWeComQrImgUrl: result.data.config.showWeComQrImgUrl,
          showWeComQrText: result.data.config.showWeComQrText
        })
      },
      fail: () => { },
      complete: () => {

      }
    });
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    let that = this;
    // 初始化
    that.init();
    // Has parameters.But alaways has the options(like {} will be passed)?? i don't know why
    if (options) {
      let isFrom = options.isFrom ? options.isFrom : getApp().globalData.isFrom;
      // 防御外部链接 storeId 携带不可见字符（\r \n 空白）污染下游写入
      const cleanOptionStoreId = options.storeId
        ? String(options.storeId).replace(/[\r\n\s]/g, '')
        : options.storeId;
      //  Process differently based on different parameters
      switch (isFrom) {
        case 'GZHBH':
          // Department store channel live broadcast
          that.setData({
            needChangeStore: true,
            inviteOpenid: options.inviteOpenid,
            storeId: cleanOptionStoreId
          })
          break;
        case 'WB':
          // Weibo channel live broadcast
          that.setData({
            needChangeStore: true,
            inviteOpenid: options.inviteOpenid,
            storeId: cleanOptionStoreId
          })
          break;
        case '20230303BH':
          // Department store channel live broadcast 
          that.setData({
            needChangeStore: true,
            inviteOpenid: 'oD4jk5CbQw8oD1P1sc96OAGbfwZo',
            storeId: 'fe9996f615814e8d80955aa758ba8b06'
          })
          break;
        // CS渠道20230715直播 门店 乐陵滨海恒发购物中心
        case 'CS001':
          // Department store channel live broadcast 
          that.setData({
            needChangeStore: true,
            inviteOpenid: 'oD4jk5CbQw8oD1P1sc96OAGbfwZo',
            storeId: '29520ca813144bf6b523fc213e86e5ff'
          })
        break;
        // CS渠道20230715直播 门店 乐陵奥林购物中心
        case 'CS002':
          // Department store channel live broadcast 
          that.setData({
            needChangeStore: true,
            inviteOpenid: 'oD4jk5CbQw8oD1P1sc96OAGbfwZo',
            storeId: 'ffdb7054c31d491bbba19f997263ec3b'
          })
        break;
        // CS渠道20230715直播 门店 陵城区信业商厦
        case 'CS003':
          // Department store channel live broadcast 
          that.setData({
            needChangeStore: true,
            inviteOpenid: 'oD4jk5CbQw8oD1P1sc96OAGbfwZo',
            storeId: '38bb8a4ee7ce44c6b56b869d68ea547c'
          })
        break;
        // CS渠道20230715直播 门店 陵城区家庭号购物中心
        case 'CS004':
          // Department store channel live broadcast 
          that.setData({
            needChangeStore: true,
            inviteOpenid: 'oD4jk5CbQw8oD1P1sc96OAGbfwZo',
            storeId: 'c3e4febeabc447b5910278b03232feb6'
          })
        break;
        // CS渠道20230715直播 门店 武城盐百购物中心
        case 'CS005':
          // Department store channel live broadcast 
          that.setData({
            needChangeStore: true,
            inviteOpenid: 'oD4jk5CbQw8oD1P1sc96OAGbfwZo',
            storeId: '5c86ee576e91440a8ac059c22c347dbc'
          })
        break;
        // CS渠道20230715直播 门店 夏津家庭号购物中心
        case 'CS006':
          // Department store channel live broadcast 
          that.setData({
            needChangeStore: true,
            inviteOpenid: 'oD4jk5CbQw8oD1P1sc96OAGbfwZo',
            storeId: '92d21e39e63d4a1eb268b425da893b2b'
          })
        break;
        // CS渠道20230715直播 门店 平原成和商厦
        case 'CS007':
          // Department store channel live broadcast 
          that.setData({
            needChangeStore: true,
            inviteOpenid: 'oD4jk5CbQw8oD1P1sc96OAGbfwZo',
            storeId: 'dac5a784c6364cf28f2b206b3d264560'
          })
        break;
        // CS渠道20230715直播 门店 禹城东方大厦
        case 'CS008':
          // Department store channel live broadcast 
          that.setData({
            needChangeStore: true,
            inviteOpenid: 'oD4jk5CbQw8oD1P1sc96OAGbfwZo',
            storeId: 'df7fc6bb79394ac59b995ab63bd110e6'
          })
        break;
        // CS渠道20230715直播 门店 禹城新时代
        case 'CS009':
          // Department store channel live broadcast 
          that.setData({
            needChangeStore: true,
            inviteOpenid: 'oD4jk5CbQw8oD1P1sc96OAGbfwZo',
            storeId: 'c1e1de1da669408b8d6b69b9d9bdc2b3'
          })
        break;
        // CS渠道20230715直播 门店 庆云供销商厦
        case 'CS010':
          // Department store channel live broadcast 
          that.setData({
            needChangeStore: true,
            inviteOpenid: 'oD4jk5CbQw8oD1P1sc96OAGbfwZo',
            storeId: '8f3e1295ad104b649e3aec6bebd09eb5'
          })
        break;
        // CS渠道20230715直播 门店 宁津盐百购物中心
        case 'CS011':
          // Department store channel live broadcast 
          that.setData({
            needChangeStore: true,
            inviteOpenid: 'oD4jk5CbQw8oD1P1sc96OAGbfwZo',
            storeId: 'e48ffa72de1f4858bd4b48c839552285'
          })
        break;
        // CS渠道20230715直播 门店 临邑信业商厦
        case 'CS012':
          // Department store channel live broadcast 
          that.setData({
            needChangeStore: true,
            inviteOpenid: 'oD4jk5CbQw8oD1P1sc96OAGbfwZo',
            storeId: 'cf329e7cd8f3463c9df2ed547a923268'
          })
        break;
        // CS渠道20230715直播 门店 平原家庭号购物中心
        case 'CS013':
          // Department store channel live broadcast 
          that.setData({
            needChangeStore: true,
            inviteOpenid: 'oD4jk5CbQw8oD1P1sc96OAGbfwZo',
            storeId: '8e91afe2b80049f896c271d50bf55a3f'
          })
        break;
        case '20230328RJL':
          // 2023-03-28 Abel:Spokesperson fans channel live broadcast
          that.getServerConfig()
          break;
        default:
          break;
      }
      if (options.source == 'login') {
        wx.switchTab({
          url: '/pages/liveBroadcast/index?isFrom=20230328RJL',
          success: (result) => {
            that.setFanStore();
          }
        })
      }
    }
    let isIos = that.store.data.isIos;
    that.setData({
      platformPhone: {
        isIos: isIos
      }
    })
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow: function () {
    let that = this;
    // 初始化
    that.init();
    // 当前页面
    let pages = getCurrentPages();
    let currPage = pages[pages.length];
    that.setData({
      isLoaded: false,
      showMore: false,
      currpage: 1,
      allpages: 1,
      liveList: [],        //列表
      nowTime: moment(new Date()).valueOf()
    })
    app.checkLogin(function () {
      // if (app.showDialog('直播导航页')) { return };
      if (that.store.data.userInfo) {
        that.setData({
          isOwnStore: that.store.data.userInfo.csStore ? '1' : '0',
          userId: that.store.data.userInfo.id
        })
        if (that.data.isOwnStore == '0') {
          // 无门店
          if (that.data.needChangeStore) {
            // 去执行变更门店
            that.setFanStore()
          } else {
            that.getLiveList()
          }
        } else {
          that.getLiveList()
        }
      }
    })
  },

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide: function () {
    this.data.timers.forEach(function (item) {
      clearTimeout(item)
    })
  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload: function () {
    this.data.timers.forEach(function (item) {
      clearTimeout(item)
    })
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage: function () {

  }
})