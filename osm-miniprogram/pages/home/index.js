import create from '../../utils/create'
import store from '../../store/index'
import subapi from '../../api/subapi'
import util from '../../utils/util'
import mrzzapi from '../../apimrzz/mrzzapi'
import { mapContributionList } from '../../utils/dataTransform'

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
    'siteResources',
    'settingBtnshow',
    'unReadNum'
  ],
  data: {
    // [perf] 未在 WXML 中绑定的字段全部移出 data，改为 onLoad 中 this.xxx 赋值
    // 未绑定字段: pagesize, subKey, subKey2, interestKey, hasRedirect, isNavigator,
    //   saveKey, excludeIds, excludeIdsNums, refreshed, topicCurrpage, topicAllpages,
    //   topicLoaded, topicShowMore, topicNoMore, homeDialogLink, defaultHeadImg,
    //   platform, showTG, integral, iconCoins
    type: 3,

    loadNoteDone: false, //是否加载完成
    isBhUnSend: false,       //是否百货渠道用户未发送优惠券
    BhisSendNum: 0,          //百货渠道用户已发送优惠券数量
    bannerList: [],       //banner列表
    tabs: [               //tab项
      { id: 3, name: '品牌资讯' },
      { id: 2, name: '官方话题' },
      { id: 1, name: '品牌活动' }
    ],
    hotBannerList: [],        //品牌活动热门banner列表
    hotBannerLoaded: false,   //热门banner是否加载完成
    topicList: [],            //品牌活动话题列表(2D数组)
    tabFix: false,        //tab栏吸顶
    active: 0,            //tab选中项
    searchTxt: '',        //搜索关键字
    dataList: [],         //瀑布流数据
    isLoaded: false,        //加载完毕
    showMore: false,        //显示底部加载提示
    noMore: false,          //没有更多
    typeChange: false,      //是否切换tab分类
    triggered: false,       //下拉刷新触发
    isMinH: false,          //瀑布流容器最小高度
    partUpdate: false,      //瀑布流点赞状态局部更新
    scrollTopNum: '',
    isSkeleton: true,   //显示骨架屏
    pageReady: false,
    showPage: false,              //显示页面
    isBaComplete: false,          //显示ba基础奖励浮层
    baBaseCompleteInfo: {         //BA完成基础奖励数据
      baPullOrder: 0,
      baPullIntegral: 0,
      baWriteoffOrder: 0,
      baWriteoffIntegral: 0,
      baActShareOrder: 0,
      baActShareIntegral: 0,
    },
    hideWechatPoster: true,       //隐藏企业二维码海报
    unReadNum: 0,              //未读消息数量
    showBackTop: false,     //显示返回顶部按钮
    statusBarHeight: 0,      //状态栏高度，用于适配刘海屏
    pinnedTopic: null,        //置顶话题数据
    pinnedTabIdx: 1,          //置顶话题排序：1=最热 2=最新
    pinnedTopicInfos: {},     //置顶话题详情（title, topicIntro, recordCount, userCount）
    // ISSUE-104：置顶话题规则（PRD v1.4.1 §8.2.2）
    pinnedTopicRule: {
      maxPostsPerUser: 0,
      userRemainingPosts: null,
      topicStatus: '1'
    },
    pinnedCanPublish: true,   //置顶话题"发笔记"按钮亮/灰（§8.0.3 决策树）

    // ===== 视觉升级: 新增字段 =====
    isSign: false,             //是否已签到

    // ===== Lucide SVG Icons (WXML 绑定) =====
    iconSearch: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9IiNBRUFFQjIiIHN0cm9rZS13aWR0aD0iMS41IiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxjaXJjbGUgY3g9IjExIiBjeT0iMTEiIHI9IjgiLz48cGF0aCBkPSJtMjEgMjEtNC4zNS00LjM1Ii8+PC9zdmc+',
    iconCalendarCheck: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9IiNDNEEwOEEiIHN0cm9rZS13aWR0aD0iMS41IiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik04IDJ2NCIvPjxwYXRoIGQ9Ik0xNiAydjQiLz48cmVjdCB3aWR0aD0iMTgiIGhlaWdodD0iMTgiIHg9IjMiIHk9IjQiIHJ4PSIyIi8+PHBhdGggZD0iTTMgMTBoMTgiLz48cGF0aCBkPSJtOSAxNiAyIDIgNC00Ii8+PC9zdmc+',
  },

  // ===== 视觉升级: 获取是否已签到 =====
  getBeSignIn() {
    var that = this;
    subapi.integral.getBeSignIn({ openid: that.store.data.openid }).then(function (res) {
      if (res.err == 0) {
        that.setData({
          isSign: !!res.data
        })
      }
    }).catch(function () {})
  },

  // ===== 视觉升级: 跳转签到 =====
  goSign() {
    if (app.showDialog('首页签到')) { return };
    var rule = this.store.data.signRule;
    if (!rule || !rule.id) {
      wx.showToast({ title: '签到规则加载中', icon: 'none' });
      return;
    }
    wx.navigateTo({
      url: '/pages/integral/signin?pageSource=WD&id=' + rule.id,
    })
  },

  // ===== 视觉升级: 跳转积分明细 =====
  goIntegralDetail() {
    if (app.showDialog('积分明细')) { return };
    wx.navigateTo({
      url: '/pages/integral/index',
    })
  },

  // ===== 视觉升级: 获取签到规则 =====
  getsignRule() {
    var that = this;
    subapi.integral.getsignRule({}).then(function (res) {
      if (res.err == 0) {
        if (res.data.list.length > 0) {
          that.store.data.signRule = res.data.list[0]
        }
      }
    }).catch(function () {})
  },

  getBaihuoFTZActivity() {
    let that = this;
    if (that.store.data.userInfo.phone != '' && that.store.data.userInfo.phone != null && that.store.data.userInfo.phone != undefined) {
      // 存在手机号
      let odata = {
        phone: that.store.data.userInfo.phone,
      }
      mrzzapi.home.getBaihuoFTZActivity(odata).then(res => {
        if (res.code == 200) {
          if (res.msg == '目标人群') {
            let nums = res.data.nums;
            let reads = res.data.reads;
            if (nums == 0) {
              // 目标人群补发券
              that.setData({
                isBhUnSend: false,
                BhisSendNum: 3
              })
            } else {
              if (nums == reads) {
                // 啥也不做，已经阅读过了
              } else {
                // 展示弹窗
                that.setData({
                  isBhUnSend: false,
                  BhisSendNum: nums
                })
              }
            }
          }
        }
      })
    }
  },
  setReadExchangeGifts() {
    let that = this;
    let odata = {
      openid: store.data.openid
    }
    mrzzapi.home.setReadExchangeGifts(odata).then(res => {
      if (res.code == 200) {
        // console.log('设置已读成功')
      }
    })
  },
  goExchangeList() {
    let _link = '/pages/coupon/index?tab=gift';
    this.setData({
      isBhUnSend: false
    })
    // 更新read状态
    this.setReadExchangeGifts();
    wx.navigateTo({
      url: _link,
      fail() {
        wx.switchTab({
          url: _link,
        })
      }
    })
  },
  goMyCollection() {
    if (app.showDialog('稿件详情页')) { return };
    let _link = '/pages/personal/myCollection';
    wx.navigateTo({
      url: _link,
      fail() {
        wx.switchTab({
          url: _link,
        })
      }
    })
  },
  goMyFans() {
    if (app.showDialog('稿件详情页')) { return };
    let _link = '/pages/personal/myFans';
    wx.navigateTo({
      url: _link,
      fail() {
        wx.switchTab({
          url: _link,
        })
      }
    })
  },
  goMyFollow() {
    if (app.showDialog('稿件详情页')) { return };
    let _link = '/pages/personal/myFollow';
    wx.navigateTo({
      url: _link,
      fail() {
        wx.switchTab({
          url: _link,
        })
      }
    })
  },
  goBrand() {
    let _link = '/pages/brand/index';
    wx.navigateTo({
      url: _link,
      fail() {
        wx.switchTab({
          url: _link,
        })
      }
    })
  },
  goUserInfo() {
    // console.log('前往个人资料')
    if (app.showDialog('社区互动页')) { return };
    wx.navigateTo({
      url: '/pages/personal/editMyInfo',
    })
  },
  goMyContribute() {
    if (app.showDialog('稿件详情页')) { return };
    let _link = '/pages/personal/myContribute';
    wx.navigateTo({
      url: _link,
      fail() {
        wx.switchTab({
          url: _link,
        })
      }
    })
  },
  goTaskHall() {
    if (app.showDialog('稿件详情页')) { return };
    let _link = '/pages/home/themePlaza/index';
    wx.navigateTo({
      url: _link,
      fail() {
        wx.switchTab({
          url: _link,
        })
      }
    })
  },
  getUserOtherInfo() {
    if (this.userOtherInfo && Object.keys(this.userOtherInfo).length > 0) return
    let data = wx.getStorageSync('userOtherInfo')
    if (data) this.userOtherInfo = data
  },
  goScrollTop() {
    this._currentScrollTop = 0;
    this.setData({
      tabFix: false,
      isMinH: false,
      scrollTopNum: 0
    })
    this.store.data.headSearch = false
  },
  goNavLink(e) {
    let _link = e.currentTarget.dataset.link;
    let _index = e.currentTarget.dataset.sort;
    let _name = e.currentTarget.dataset.name;
    if (_link) {

      wx.navigateTo({
        url: _link,
        fail() {
          wx.switchTab({
            url: _link,
          })
        }
      })
    }
  },
  getBanners() {
    let that = this;
    let odata = {};
    if (that.store.data.userInfo && that.store.data.userInfo.storeId) {
      odata.storeId = that.store.data.userInfo.storeId
    }
    if (that.store.data.userInfo && that.store.data.userInfo.realRfmTagId) {
      odata.rfmTagId = that.store.data.userInfo.realRfmTagId
    }
    odata.bannerType = '1';
    subapi.home.bannerList(odata).then(function (res) {
      if (res.err == 0) {
        // console.log(res)
        let arr = [];
        if (res.data.list.length > 0) {
          for (let i = 0; i < res.data.list.length; i++) {
            arr.push({
              img: res.data.list[i].url,
              url: res.data.list[i].link,
              title: res.data.list[i].title,
              templateId: res.data.list[i].templateId,
              sort: [i],
            })
          }
        }
        that.setData({
          bannerList: arr
        })
        // banner 渲染后重新测量 tab 偏移
        setTimeout(function () { that._remeasureTabOffset(); }, 300);
      } else {
        app.myShowToast(res.msg);
      }
    })
  },
  getList() {

    let that = this;
    if (!that.data.subKey) { return };
    that.data.subKey = false;
    let odata = {};
    odata.type = that.data.type;
    // console.log(odata.type)
    odata.pagesize = that.data.pagesize;
    odata.currpage = that.currpage;
    odata.curropenid = that.store.data.userInfo.openid;
    if (odata.type == 2) {
      odata.excludeIds = that.data.excludeIds.join(',');
      odata.excludeIdsNums = that.data.excludeIdsNums;
      mrzzapi.contribution.randomRecommendation1(odata).then(res => {
        if (res.err == 0) {
          let arr = mapContributionList(res.data.list, that.store.data.siteResources.defaultAvatar);
          that.allpages = res.data.pages;
          that.data.refreshed = true;
          that.setData({
            isLoaded: true,
            dataList: arr,
            triggered: false,
            typeChange: false,
            isSkeleton: false,
            loadNoteDone: true
          })
          that.data.excludeIds = that.data.excludeIds.concat(arr.map(item => item.id));
          that.data.excludeIdsNums = that.data.excludeIdsNums + arr.map(item => item.id).length;
          if(!that.data.pageReady){
            that._timerPageReady = setTimeout(function(){ that.setData({ pageReady: true }) }, 80);
          }
          that._timerShowMore = setTimeout(function () {
            that.setData({
              showMore: false
            })
          }, 500)
          that._timerShowRefresh = setTimeout(function () {
            that._isPulling = false;
          }, 1000)
        } else {
          app.myShowToast(res.msg);
        }
        that.data.subKey = true
      });
    }
    else if (odata.type == 3) {

      odata.type = that.data.type + 1;
      // console.log(odata)
      mrzzapi.contribution.officialRecommendation(odata).then(function (res) {
        // subapi.home.getPageList(odata).then(function (res) {
        if (res.err == 0) {
          let arr = mapContributionList(res.data.list, that.store.data.siteResources.defaultAvatar);
          that.allpages = res.data.pages;
          that.data.refreshed = true;
          that.setData({
            isLoaded: true,
            dataList: arr,
            triggered: false,
            typeChange: false,
            isSkeleton: false,
            loadNoteDone: true
          })
          that.data.excludeIds = [];
          that.data.excludeIdsNums = 0;
          if(!that.data.pageReady){
            that._timerPageReady = setTimeout(function(){ that.setData({ pageReady: true }) }, 80);
          }
          that._timerShowMore = setTimeout(function () {
            that.setData({
              showMore: false
            })
          }, 500)
          that._timerShowRefresh = setTimeout(function () {
            that._isPulling = false;
          }, 1000)
        } else {
          app.myShowToast(res.msg);
        }
        that.data.subKey = true
      })

    } else {
      mrzzapi.contribution.followRecommendation(odata).then(res => {
        if (res.err == 0) {
          let arr = mapContributionList(res.data.list, that.store.data.siteResources.defaultAvatar);
          that.allpages = res.data.pages;
          that.data.refreshed = true;
          that.setData({
            isLoaded: true,
            dataList: arr,
            triggered: false,
            typeChange: false,
            isSkeleton: false,
            loadNoteDone: true
          })
          that.data.excludeIds = [];
          that.data.excludeIdsNums = 0;
          if(!that.data.pageReady){
            that._timerPageReady = setTimeout(function(){ that.setData({ pageReady: true }) }, 80);
          }
          that._timerShowMore = setTimeout(function () {
            that.setData({
              showMore: false
            })
          }, 500)
          that._timerShowRefresh = setTimeout(function () {
            that._isPulling = false;
          }, 1000)
        } else {
          app.myShowToast(res.msg);
        }
        that.data.subKey = true
      });
    }
  },
  getList2() {
    let that = this;
    //  
    if (!that.data.subKey2) { return };
    that.data.subKey2 = false;
    let odata = {};
    odata.type = that.data.type;
    odata.pagesize = that.data.pagesize;
    odata.currpage = that.currpage;
    odata.fansOpenid = that.store.data.openid;
    mrzzapi.contribution.followRecommendation(odata).then(function (res) {
      // console.log(res)
      if (res.err == 0) {
        let arr = mapContributionList(res.data.list, that.store.data.siteResources.defaultAvatar);
        that.allpages = res.data.pages;
        that.data.refreshed = true;
        that.setData({
          isLoaded: true,
          dataList: arr,
          triggered: false,
          refreshNum: Math.ceil(Math.random() * 5),
          showRefresh: true,
          typeChange: false,
          loadNoteDone: true
        })
        that._timerShowMore = setTimeout(function () {
          that.setData({
            showMore: false
          })
        }, 500)
        that._timerShowRefresh = setTimeout(function () {
          that._isPulling = false;
        }, 1000)
      } else {
        app.myShowToast(res.msg);
      }
      that.data.subKey2 = true
    })
  },
  getPageListByRecommend() {
    // 切换tab
    let that = this;
    if (!that.data.interestKey) { return };
    that.data.interestKey = false;
    let odata = {};
    odata.currpage = 1
    odata.pagesize = 10
    odata.curropenid = that.store.data.userInfo.openid
    odata.excludeIds = that.data.excludeIds.join(',');
    odata.excludeIdsNums = that.data.excludeIdsNums;
    mrzzapi.contribution.randomRecommendation1(odata).then(res => {
      that.data.interestKey = true;
      if (res.err == 0) {
        let arr = mapContributionList(res.data.list, that.store.data.siteResources.defaultAvatar);
        if (arr.length === 0) {
          that.getList();
          return
        }
        that.data.refreshed = true;
        that.interestPush = arr ? that.setSlicePage(arr, 15) : [];
        that.setData({
          isLoaded: true,
          dataList: arr ? that.setSlicePage(arr, 15)[0] : [],
          triggered: false,
          refreshNum: Math.ceil(Math.random() * 5),
          showRefresh: true,
          typeChange: false,
          isSkeleton: false,
          loadNoteDone: true
        })
        that.data.excludeIds = arr.map(item => item.id);
        that.data.excludeIdsNums = arr.map(item => item.id).length;
        if(!that.data.pageReady){
          that._timerPageReady = setTimeout(function(){ that.setData({ pageReady: true }) }, 80);
        }
        if (arr.length < 5) { that.getList() };
        that._timerShowMore = setTimeout(function () {
          that.setData({
            showMore: false
          })
        }, 500)
        that._timerShowRefresh = setTimeout(function () {
          that._isPulling = false;
        }, 1000)
      } else {
        app.myShowToast(res.msg);
      }
    });
  },
  // 获取品牌活动话题列表
  getTopicList() {
    let that = this;
    subapi.home.getTopicList({
      currpage: that.data.topicCurrpage,
      pagesize: 10
    }).then(function (res) {
      if (res.err == 0) {
        that.data.topicAllpages = res.data.pages;
        that.data.refreshed = true;
        let datas = res.data.list;
        datas.forEach(item => {
          if (item.recordList && item.recordList.length > 0) {
            item.recordList.forEach(citem => {
              citem.picture = citem.picture.split(',')[0];
            })
          }
        });
        that.setData({
          ['topicList[' + (that.data.topicCurrpage - 1) + ']']: datas.length > 0 ? datas : [],
          topicLoaded: true,
          typeChange: false,
          isSkeleton: false,
          loadNoteDone: true,
          triggered: false,
        })
        that._isPulling = false;
        if (!that.data.pageReady) {
          that._timerPageReady = setTimeout(function () { that.setData({ pageReady: true }) }, 80);
        }
      } else {
        app.myShowToast(res.msg);
      }
    })
  },
  // 获取品牌活动热门banner列表
  getHotBannerList() {
    let that = this;
    mrzzapi.home.getHotBannerList({}).then(function (res) {
      if (res.code == 200) {
        that.setData({
          hotBannerList: res.data && res.data.list ? res.data.list : [],
          hotBannerLoaded: true,
          typeChange: false
        })
      } else {
        that.setData({ hotBannerLoaded: true, typeChange: false })
      }
    }).catch(function () {
      that.setData({ hotBannerLoaded: true, typeChange: false })
    })
  },
  // 点击热门banner
  onHotBannerTap(e) {
    let link = e.currentTarget.dataset.link;
    if (link) {
      app.goCustomLink(link);
    }
  },
  // 获取置顶话题
  getPinnedTopic() {
    var that = this;
    mrzzapi.topicPin.getPinned({}).then(function (res) {
      if (res.code == 200 && res.data) {
        that.setData({
          pinnedTopic: res.data,
          tabs: [
            { id: 3, name: '品牌资讯' },
            { id: 2, name: res.data.pin_title },
            { id: 1, name: '品牌活动' }
          ]
        });
        // 获取话题详情（用于 info-card）
        that.getPinnedTopicDetail();
      } else {
        that.setData({
          pinnedTopic: null,
          tabs: [
            { id: 3, name: '品牌资讯' },
            { id: 1, name: '品牌活动' }
          ]
        });
      }
    }).catch(function () {
      that.setData({
        pinnedTopic: null,
        tabs: [
          { id: 3, name: '品牌资讯' },
          { id: 1, name: '品牌活动' }
        ]
      });
    });
  },
  // 获取置顶话题详情（info-card 数据）
  getPinnedTopicDetail() {
    var that = this;
    if (!that.data.pinnedTopic || !that.data.pinnedTopic.topic_id) return;
    subapi.home.getTopicDetail({ id: that.data.pinnedTopic.topic_id }).then(function (res) {
      if (res.err == 0) {
        that.setData({
          pinnedTopicInfos: res.data || {}
        });
      }
    });
    // ISSUE-104：拉话题规则决定按钮三态（PRD §8.2.2，独立异步不阻塞首页渲染）
    that.loadPinnedTopicRule(that.data.pinnedTopic.topic_id);
  },
  // ISSUE-104：拉置顶话题规则（PRD §8.2.2 / UX §1.2）
  loadPinnedTopicRule(topicId) {
    var that = this;
    subapi.home.getTopicRule({ topicId: topicId }).then(function (res) {
      if (res && (res.code == 0 || res.err == 0) && res.data) {
        var rule = res.data;
        var canPublish = true;
        if (rule.topicStatus === '2') {
          canPublish = false;
        } else if (rule.maxPostsPerUser > 0 && rule.userRemainingPosts != null && rule.userRemainingPosts <= 0) {
          canPublish = false;
        }
        that.setData({
          pinnedTopicRule: {
            maxPostsPerUser: rule.maxPostsPerUser || 0,
            userRemainingPosts: rule.userRemainingPosts == null ? null : rule.userRemainingPosts,
            topicStatus: rule.topicStatus || '1'
          },
          pinnedCanPublish: canPublish
        });
      }
    }).catch(function () {
      // 接口失败 → 宽松：pinnedCanPublish 保持 true，由 newContribute onLoad 兜底
    });
  },
  // 点击置顶话题发笔记按钮（参考 themeHub goPublish）
  goPinnedPublish() {
    if (app.showDialog('首页置顶话题')) { return };
    if (!this.data.pinnedTopic || !this.data.pinnedTopic.topic_id) return;
    var infos = this.data.pinnedTopicInfos;
    if (infos.startTime && infos.endTime) {
      var now = new Date().getTime();
      var start = new Date(infos.startTime.replace(/-/g, '/')).getTime();
      var end = new Date(infos.endTime.replace(/-/g, '/')).getTime();
      if (now < start || now > end) {
        app.myShowToast('当前不在活动时间');
        return;
      }
    }
    // ISSUE-104：入口拦截（PRD §8.0.3 决策树）
    var rule = this.data.pinnedTopicRule || {};
    if (rule.topicStatus === '2') {
      wx.showToast({ title: '话题已下线，不能发笔记', icon: 'none', duration: 2000 });
      return;
    }
    if (rule.maxPostsPerUser > 0 && rule.userRemainingPosts != null && rule.userRemainingPosts <= 0) {
      wx.showToast({
        title: '你在此话题下已发满' + rule.maxPostsPerUser + '条笔记',
        icon: 'none',
        duration: 2000
      });
      return;
    }
    // ISSUE-104 v1.6：把话题名一并传给发稿页，用于顶部提示（pinnedTopicInfos.title 为话题标题）
    // 不做 encodeURIComponent —— wx.navigateTo 会自行处理 query 编码；接收端 safeDecodeTitle 宽容解码
    // 历史 bug：encodeURIComponent 遇到已 encoded 字符串会生成 %25xx 双重编码
    var tTitle = (infos && infos.title) ? infos.title : '';
    wx.navigateTo({
      url: '/pages/personal/newContribute?topicId=' + this.data.pinnedTopic.topic_id + (tTitle ? '&topicTitle=' + tTitle : ''),
    });
  },
  // 获取置顶话题文章列表（瀑布流）
  getPinnedTopicArticles() {
    var that = this;
    if (!that.data.pinnedTopic || !that.data.pinnedTopic.topic_id) return;
    subapi.home.getTopicArticle({
      currpage: that.currpage,
      pagesize: 9,
      topicId: that.data.pinnedTopic.topic_id,
      topicType: that.data.pinnedTabIdx
    }).then(function (res) {
      if (res.err === 0) {
        that.allpages = res.data.pages;
        // getTopicArticle 返回 camelCase 字段，适配为 mapContributionList 所需的 snake_case
        var defaultAvatar = that.store.data.siteResources.defaultAvatar;
        var adapted = (res.data.list || []).map(function (item) {
          return {
            id: item.id,
            recommend: item.recommend,
            cover_image: item.coverImage ? item.coverImage : (item.picture || '').split(',')[0],
            title: item.title,
            headimgurl: item.headimgurl,
            nick_name: item.nickName,
            praise: item.praise,
            vote_status: item.voteStatus
          };
        });
        var arr = mapContributionList(adapted, defaultAvatar);
        that.setData({
          dataList: arr,
          typeChange: false,
          isLoaded: true,
          isSkeleton: false,
          loadNoteDone: true,
          triggered: false,
        });
        that._isPulling = false;
        if (!that.data.pageReady) {
          that._timerPageReady = setTimeout(function () { that.setData({ pageReady: true }); }, 80);
        }
      } else {
        app.myShowToast(res.msg);
      }
    });
  },
  // 切换置顶话题排序（最热/最新）
  changePinnedTab(e) {
    var tabIdx = parseInt(e.currentTarget.dataset.id, 10);
    if (tabIdx === this.data.pinnedTabIdx) return;
    this.currpage = 1;
    this.allpages = 1;
    this.setData({
      pinnedTabIdx: tabIdx,
      typeChange: true,
      dataList: [],
      loadNoteDone: false,
      isLoaded: false,
      showMore: false,
      noMore: false
    });
    this.getPinnedTopicArticles();
  },
  onTopicImgLoad(e) {
    const { pidx, tidx, ridx } = e.currentTarget.dataset;
    this.setData({ ['topicList[' + pidx + '][' + tidx + '].recordList[' + ridx + ']._loaded']: true });
  },
  setSlicePage(arr, len) {
    let index = 0;
    let newArr = [];
    while (index < arr.length) {
      newArr.push(arr.slice(index, index += len))
    }
    return newArr
  },
  pageScroll: function (e) {
    var that = this;
    var scrollTop = e.detail.scrollTop;
    that._currentScrollTop = scrollTop;

    if (!that.data.tabFix && !that._tabScrolling && that._shouldStickAt(scrollTop)) {
      that._syncStickyState(scrollTop);
      return;
    }

    if (that.data.tabFix && !that._tabScrolling) {
      that._scheduleStickyReleaseCheck(scrollTop);
    }

    if (that._isStickyTopReleaseLocked()) {
      that._syncStickyState(scrollTop, { forceRelease: true });
      return;
    }
    if (that._stickyTopReleaseUntil) {
      that._unlockStickyTopRelease();
    }

    // 未实际滚动时强制关闭吸顶，防止初始渲染/刷新时 scroll 事件误触发
    // _tabScrolling 期间不关闭，避免 scrollIntoView 动画过程中误重置
    if (scrollTop <= 10 && !that._tabScrolling) {
      that._syncStickyState(scrollTop, { forceRelease: true });
      return;
    }

    // 节流：50ms 内只处理一次滚动事件，减少 setData 频率
    var now = Date.now();
    if (that._lastScrollTime && now - that._lastScrollTime < 50) return;
    that._lastScrollTime = now;

    if (!that._tabInitialOffset) {
      // 兜底：首次未测量到 offset 时用 boundingClientRect
      var query = wx.createSelectorQuery().in(this);
      query.select('#waterfall-tab').boundingClientRect(function (rect) {
        if (!rect) return;
        that._tabInitialOffset = scrollTop + rect.top;
        that._syncStickyState(scrollTop);
      }).exec();
      return;
    }

    that._syncStickyState(scrollTop);
  },

  _shouldStickAt(scrollTop) {
    if (!this._tabInitialOffset) {
      return false;
    }
    var top = typeof scrollTop === 'number' ? scrollTop : 0;
    if (top <= 10) {
      return false;
    }
    var threshold = this._stickyThreshold || (this.store.data.topLift + 60);
    return top + threshold >= this._tabInitialOffset;
  },

  onScrollToUpper() {
    this._currentScrollTop = 0;
    this._lockStickyTopRelease(650);
    this._syncStickyState(0, { forceRelease: true });
  },

  _scheduleStickyReleaseCheck(scrollTop) {
    var that = this;
    if (scrollTop > 160) {
      if (that._timerStickyReleaseCheck) {
        clearTimeout(that._timerStickyReleaseCheck);
        that._timerStickyReleaseCheck = null;
      }
      return;
    }
    if (that._timerStickyReleaseCheck) {
      clearTimeout(that._timerStickyReleaseCheck);
    }
    that._timerStickyReleaseCheck = setTimeout(function () {
      that._timerStickyReleaseCheck = null;
      that._verifyStickyShouldRelease();
    }, 90);
  },

  _verifyStickyShouldRelease() {
    var that = this;
    if (!that.data.tabFix || that._tabScrolling) {
      return;
    }
    var q = wx.createSelectorQuery().in(that);
    q.select('.scroll-box').scrollOffset();
    q.exec(function (res) {
      var scrollInfo = res[0];
      var realTop = scrollInfo && typeof scrollInfo.scrollTop === 'number' ? scrollInfo.scrollTop : null;
      if (realTop === null) {
        return;
      }
      that._currentScrollTop = realTop;
      if (realTop <= 10) {
        that._lockStickyTopRelease(650);
        that._syncStickyState(realTop, { forceRelease: true });
      }
    });
  },

  _syncStickyState(scrollTop, options) {
    var opts = options || {};
    var top = typeof scrollTop === 'number' ? scrollTop : (typeof this._currentScrollTop === 'number' ? this._currentScrollTop : 0);
    var updates = {};
    var shouldShowBackTop = top > 200;
    if (this.data.showBackTop !== shouldShowBackTop) {
      updates.showBackTop = shouldShowBackTop;
    }

    var shouldStick = false;
    if (!opts.forceRelease && this._tabInitialOffset) {
      var threshold = this._stickyThreshold || (this.store.data.topLift + 60);
      shouldStick = top > 10 && (top + threshold >= this._tabInitialOffset);
      if (!shouldStick && this.data.tabFix && this.data.typeChange) {
        shouldStick = true;
      }
    }

    if (this.data.tabFix !== shouldStick) {
      updates.tabFix = shouldStick;
    }
    if (shouldStick && !this.data.isMinH) {
      updates.isMinH = true;
    }
    // isMinH 不在释放吸顶时重置，防止内容短的 tab 塌缩导致签到 box 只露一半

    this.store.data.headSearch = shouldStick;
    if (Object.keys(updates).length > 0) {
      this.setData(updates);
    }
  },

  _lockStickyTopRelease(duration) {
    this._stickyTopReleaseUntil = Date.now() + duration;
  },

  _isStickyTopReleaseLocked() {
    return !!(this._stickyTopReleaseUntil && Date.now() < this._stickyTopReleaseUntil);
  },

  _unlockStickyTopRelease() {
    this._stickyTopReleaseUntil = 0;
  },

  // 重新测量 tab 初始偏移（banner/内容加载后调用）
  _remeasureTabOffset() {
    var that = this;
    var q = wx.createSelectorQuery().in(this);
    q.select('#waterfall-tab').boundingClientRect();
    q.select('.scroll-box').scrollOffset();
    q.exec(function (res) {
      var tabRect = res[0];
      var scrollInfo = res[1];
      if (tabRect && scrollInfo) {
        that._tabInitialOffset = scrollInfo.scrollTop + tabRect.top;
      }
    });
  },

  _measureStickyMetrics(syncState) {
    var that = this;
    var q = wx.createSelectorQuery().in(this);
    q.select('#search-header').boundingClientRect();
    q.select('#waterfall-tab').boundingClientRect();
    q.select('.scroll-box').scrollOffset();
    q.exec(function (res) {
      var searchRect = res[0];
      var tabRect = res[1];
      var scrollInfo = res[2];
      var threshold = searchRect ? searchRect.bottom : (that.store.data.topLift + 60);
      var scrollTop = (scrollInfo && typeof scrollInfo.scrollTop === 'number') ? scrollInfo.scrollTop : 0;
      that._currentScrollTop = scrollTop;
      that._stickyThreshold = threshold;
      if (tabRect) {
        that._tabInitialOffset = scrollTop + tabRect.top;
      }
      if (!syncState) {
        return;
      }
      that._syncStickyState(scrollTop, !that._tabInitialOffset ? { forceRelease: true } : undefined);
    });
  },

  _getStickyTargetScroll() {
    var threshold = this._stickyThreshold || (this.store.data.topLift + 60);
    return this._tabInitialOffset ? Math.max(this._tabInitialOffset - threshold, 0) : 0;
  },

  _scrollTabIntoSafeArea(animated, callback) {
    var that = this;
    var targetScroll = that._getStickyTargetScroll();
    if (targetScroll <= 0) {
      if (typeof callback === 'function') {
        callback(targetScroll);
      }
      return;
    }
    wx.createSelectorQuery().in(that).select('.scroll-box').node().exec(function (res) {
      var scrollNode = res[0] && res[0].node;
      if (scrollNode && scrollNode.scrollTo) {
        that._currentScrollTop = targetScroll;
        scrollNode.scrollTo({
          top: targetScroll,
          animated: !!animated,
          duration: animated ? 350 : 0
        });
      } else {
        that._currentScrollTop = targetScroll;
        that.setData({ scrollTopNum: targetScroll });
      }
      setTimeout(function () {
        if (typeof callback === 'function') {
          callback(targetScroll);
        }
      }, animated ? 400 : 80);
    });
  },

  _realignStickyContent() {
    if (!this.data.tabFix) {
      return;
    }
    this._scrollTabIntoSafeArea(false);
  },

  // --- Tab 缓存：切换 tab 不重复请求，下拉刷新才更新 ---
  _saveTabCache: function (type) {
    var d = this.data;
    var cache = {
      dataList: d.dataList,
      isLoaded: d.isLoaded,
      loadNoteDone: d.loadNoteDone,
      showMore: d.showMore,
      noMore: d.noMore,
      excludeIds: d.excludeIds,
      excludeIdsNums: d.excludeIdsNums,
      currpage: this.currpage,
      allpages: this.allpages,
      isflag: this.isflag,
    };
    if (type == 1) {
      cache.hotBannerList = d.hotBannerList;
      cache.hotBannerLoaded = d.hotBannerLoaded;
    } else if (type == 2) {
      cache.interestCurrPage = this.interestCurrPage;
      cache.interestPush = this.interestPush;
      cache.pinnedTabIdx = d.pinnedTabIdx;
      cache.pinnedTopicInfos = d.pinnedTopicInfos;
    }
    this._tabCache[type] = cache;
  },
  _restoreTabCache: function (type, activeIdx) {
    var cache = this._tabCache[type];
    if (!cache || !cache.dataList || cache.dataList.length === 0) return false;
    // 恢复非渲染变量
    this.currpage = cache.currpage;
    this.allpages = cache.allpages;
    this.isflag = cache.isflag;
    // 恢复渲染数据
    var setObj = {
      type: type,
      active: activeIdx,
      typeChange: true,
      dataList: cache.dataList,
      isLoaded: cache.isLoaded,
      loadNoteDone: cache.loadNoteDone,
      showMore: cache.showMore,
      noMore: cache.noMore,
      excludeIds: cache.excludeIds,
      excludeIdsNums: cache.excludeIdsNums,
      isMinH: this.data.tabFix ? true : false,
    };
    if (type == 1) {
      setObj.hotBannerList = cache.hotBannerList;
      setObj.hotBannerLoaded = cache.hotBannerLoaded;
    } else if (type == 2) {
      this.interestCurrPage = cache.interestCurrPage;
      this.interestPush = cache.interestPush;
      setObj.pinnedTabIdx = cache.pinnedTabIdx;
      setObj.pinnedTopicInfos = cache.pinnedTopicInfos;
    }
    this.setData(setObj);
    // 缓存恢复不走 API 回调，需手动延迟重置 typeChange
    // 延迟 50ms 给 pageScroll 一帧保护时间，避免吸顶状态闪烁
    var self = this;
    setTimeout(function () {
      if (self.data.typeChange) {
        self.setData({ typeChange: false });
      }
    }, 50);
    return true;
  },
  tabChange: function (e) {
    let that = this;
    let _type = parseInt(e.target.dataset.id, 10);
    console.log('[tabChange] _type:', _type, 'target:', e.target.dataset, 'tabFix:', that.data.tabFix, '_tabInitialOffset:', that._tabInitialOffset);
    if (_type) {
      var activeIdx = parseInt(e.target.dataset.idx, 10);
      var currentType = that.data.type;

      // 保存当前 tab 数据到缓存
      if (currentType && currentType !== _type) {
        that._saveTabCache(currentType);
      }

      // 切换 tab 数据并加载内容的函数
      function doSwitch() {
        // 尝试从缓存恢复
        if (that._restoreTabCache(_type, activeIdx)) {
          console.log('[tabChange] 从缓存恢复 tab:', _type);
          return;
        }
        // 无缓存，重置分页并请求 API
        that.currpage = 1;
        that.allpages = 1;
        that.interestCurrPage = 1;
        that.isflag = false;
        that.setData({
          isMinH: that.data.tabFix ? true : false,
          type: _type,
          typeChange: true,
          active: activeIdx,
          dataList: [],
          loadNoteDone: false,
          showMore: false,
          noMore: false,
          isLoaded: false,
        });
        if (_type == 1) {
          that.setData({ hotBannerList: [], hotBannerLoaded: false });
          that.getHotBannerList();
        } else if (_type == 2) {
          if (that.data.pinnedTopic) {
            that.setData({ pinnedTabIdx: 1 });
            that.getPinnedTopicArticles();
          } else {
            that.getPageListByRecommend();
          }
        } else if (_type == 3) {
          that.getList();
        }
      }

      // 如果已吸顶，滚动到 tab 内容起始位置后再切换，避免话题详情卡被固定头遮挡
      if (that.data.tabFix) {
        that._tabScrolling = true;
        that._scrollTabIntoSafeArea(false, function () {
          that._tabScrolling = false;
          doSwitch();
          setTimeout(function () {
            that._realignStickyContent();
          }, 60);
        });
        return;
      }

      // 未吸顶：先撑高内容（防止内容太少滚不动），再滚动到 tab 位置
      that.setData({ active: activeIdx, isMinH: true });
      that._tabScrolling = true;
      if (that._getStickyTargetScroll() > 0) {
        that._scrollTabIntoSafeArea(true, function () {
          that._tabScrolling = false;
          if (!that.data.tabFix) {
            that.setData({ tabFix: true, isMinH: true });
            that.store.data.headSearch = true;
          }
          doSwitch();
          setTimeout(function () {
            that._realignStickyContent();
          }, 60);
        });
      } else {
        that._tabScrolling = false;
        that.setData({ tabFix: true, isMinH: true });
        that.store.data.headSearch = true;
        doSwitch();
        setTimeout(function () {
          that._realignStickyContent();
        }, 60);
      }
    }
  },
  getThemes: function () {
    let that = this;
    subapi.personal.getTags({}).then(function (res) {
      if (res.err == 0) {
        let arr = [];
        if (res.data.list.length > 0) {
          for (let i = 0; i < res.data.list.length; i++) {
            arr.push({
              id: res.data.list[i].id,
              name: res.data.list[i].themeName,
              status: 0
            })
          }
          that.setData({
            searchTxt: arr[0].name
          })
        }
      } else {
        app.myShowToast(res.msg);
      }
    })
  },
  getMore: function () {
    let that = this;
    // 品牌活动hot banner不分页，无需加载更多
    if (that.data.type == 1) { return; }
    if (!that.data.isLoaded) { return };
    // 置顶话题加载更多
    if (that.data.type == 2 && that.data.pinnedTopic) {
      if (that.currpage >= that.allpages) {
        that.setData({ showMore: true, noMore: true });
      } else {
        that.setData({ isLoaded: false, showMore: true, noMore: false, typeChange: false });
        that.currpage++;
        that.getPinnedTopicArticles();
      }
      return;
    }
    if (that.data.type == 2) {
      if (that.interestCurrPage >= that.interestPush.length) {
        that.getMore2();
      } else {
        that.setData({
          isLoaded: false,
          showMore: true,
          noMore: false,
          typeChange: false
        })
        that.interestCurrPage++;
        that._timerInterest = setTimeout(function () {
          that.setData({
            dataList: that.interestPush[that.interestCurrPage - 1],
            isLoaded: true,
            loadNoteDone: true
          })
        }, 500)
      }
      return
    }
    that.getMore2();
  },
  getMore2() {
    let that = this;
    if (that.data.type == 2 && !that.isflag && that.interestPush.length > 0 && that.interestPush[0].length >= 5) {
      that.getList();
      that.isflag = true;
      that.setData({
        isLoaded: false,
      })
      return
    }
    if (that.currpage >= that.allpages) {
      that.setData({
        showMore: true,
        noMore: true
      })
    } else {
      that.setData({
        isLoaded: false,
        showMore: true,
        noMore: false,
        typeChange: false
      })
      that.currpage++;
      if (that.data.type == 1) {
        that.getList2();
      } else {
        that.getList();
      }
    }
  },
  closeSignLayer() {
    this.setData({
      showSignLayer: false
    })
  },
  onRefresh() {
    if (!this.data.refreshed) return;
    this.data.refreshed = false;
    // 清除当前 tab 缓存，强制重新请求
    delete this._tabCache[this.data.type];
    this.currpage = 1;
    this._currentScrollTop = 0;
    this.setData({
      typeChange: true,
      tabFix: false,
      isMinH: false,
      scrollTopNum: 0,
      dataList: [],
    })
    this.store.data.headSearch = false
    this.getBanners();
    this.getThemes();
    // this.selectComponent('#hotTopic').getHotList();
    if (this.data.type == 1) {
      this.setData({
        hotBannerList: [],
        hotBannerLoaded: false,
      })
      this.getHotBannerList();
    } else if (this.data.type == 2) {
      if (this.data.pinnedTopic) {
        this.setData({ pinnedTabIdx: 1 });
        this.getPinnedTopicDetail();
        this.getPinnedTopicArticles();
      } else {
        this.getPageListByRecommend();
      }
    } else {
      this.getList();
    }
  },
  init() {
    var that = this;
    // === 首屏关键路径：仅 banner + 内容列表（影响首屏渲染） ===
    this.setData({
      typeChange: true,
      tabFix: false,
      dataList: [],
      showPage: true
    })
    this.store.data.headSearch = false;
    this.getBanners();
    this.getList();

    // === 非首屏任务：延后执行，降低 onLoad 脚本耗时 ===
    // [perf] getThemes(搜索占位符) + getPinnedTopic(第二个tab) 非首屏关键路径，延迟加载
    this._timerDeferInit = setTimeout(function () {
      that.getThemes();
      that.getPinnedTopic();
      app.checksetting();
      that.getWeChatPoster();
      if (that.store.data.isGuide) { that.getBaComplete(); }
      that.getBaihuoFTZActivity();

      // 视觉升级: 签到
      if (that.store.data.openid) {
        that.getBeSignIn();
        that.getsignRule();
      }
    }, 50);
  },
  getBaComplete() {
    let that = this;
    subapi.getBaComplete({}).then(function (res) {
      if (res.err == 0) {
        if (res.data.list.length > 0) {
          let arr = [], arr2 = [], arr3 = [];
          for (let i = 0; i < res.data.list.length; i++) {
            switch (res.data.list[i].type) {
              case '1':
                arr.push(res.data.list[i].numberOfPeople);
                that.data.baBaseCompleteInfo.baPullIntegral = res.data.list[i].totalIntegral;
                break;
              case '2':
                arr2.push(res.data.list[i].numberOfPeople);
                that.data.baBaseCompleteInfo.baWriteoffIntegral = res.data.list[i].totalIntegral;
                break;
              case '3':
                arr3.push(res.data.list[i].numberOfPeople);
                that.data.baBaseCompleteInfo.baActShareIntegral = res.data.list[i].totalIntegral;
                break;
            }
          }
          that.data.baBaseCompleteInfo.baPullOrder = util.garray.searchMax(arr);
          that.data.baBaseCompleteInfo.baWriteoffOrder = util.garray.searchMax(arr2);
          that.data.baBaseCompleteInfo.baActShareOrder = util.garray.searchMax(arr3);
          that.setData({
            baBaseCompleteInfo: that.data.baBaseCompleteInfo,
            isBaComplete: true
          })
        }
      } else {
        app.myShowToast(res.msg);
      }
    })
  },
  closeLayer() {
    this.setData({
      isBaComplete: false,
      showTG: false
    })
  },
  getWeChatPoster() {
    let that = this;
    subapi.getWeChatPoster({}).then(function (res) {
      if (res.err == 0) {
        if (res.data.list.length > 0) {
          that.setData({
            wechatPoster: res.data.list[0].posterPicture
          })
        }
      } else {
        app.myShowToast(res.msg)
      }
    })
  },
  showWechatPoster() {
    if (app.showDialog('首页导航页')) { return }
    this.setData({
      hideWechatPoster: false
    })
  },
  closeWechatPoster() {
    this.setData({
      hideWechatPoster: true
    })
  },
  openSetting() {
    var that = this;
    wx.openSetting({
      success() {
        that.downloadPoster();
      },
      fail() {
      }
    })
  },
  savePoster() {
    let that = this;
    wx.getSetting({
      success: res => {
        let authSetting = res.authSetting
        if (!authSetting['scope.writePhotosAlbum']) {
          wx.authorize({
            scope: 'scope.writePhotosAlbum',
            success() {
              that.downloadPoster()
            },
            fail() {
              that.store.data.settingBtnshow = true
            }
          })
        } else {
          that.downloadPoster()
        }
      }
    })
  },
  downloadPoster() {
    let that = this;
    if (!that.data.saveKey) { return };
    wx.showLoading({
      title: '正在保存...',
      mask: true
    })
    that.data.saveKey = false;
    wx.downloadFile({
      url: that.data.wechatPoster,
      success: function (res) {
        wx.saveImageToPhotosAlbum({
          filePath: res.tempFilePath,
          success: function () {
            app.myShowToast('保存成功', 'success');
            that.store.data.settingBtnshow = false;
          },
          fail: function () {
            app.myShowToast('保存失败', 'error');
          },
          complete: function () {
            wx.hideLoading();
            that.data.saveKey = true;
          }
        })
      },
      fail: function () {
        app.myShowToast('保存失败', 'error');
        wx.hideLoading();
        that.data.saveKey = true;
      }
    })
  },
  getUnRead() {
    let that = this;
    subapi.personal.getUnRead({}).then(function (res) {
      if (res.err == 0) {
        that.setData({
          unReadNum: res.data
        })
      }
    })
  },

  // 生命周期
  onLoad: function (options) {
    let that = this
    // 非渲染变量初始化（不走 setData）
    that.currpage = 1;
    that.allpages = 1;
    that.interestCurrPage = 1;
    that.isflag = false;
    that.userOtherInfo = {};
    that.interestPush = [];  // 非渲染变量，不走 setData

    // [perf] 未绑定 WXML 的字段通过 this.data.xxx 直接初始化, 不走 setData
    that.data.pagesize = 15;
    that.data.subKey = true;
    that.data.subKey2 = true;
    that.data.interestKey = true;
    that.data.hasRedirect = false;
    that.data.isNavigator = false;
    that.data.saveKey = true;
    that.data.excludeIds = [];
    that.data.excludeIdsNums = 0;
    that.data.refreshed = false;
    that.data.topicCurrpage = 1;
    that.data.topicAllpages = 1;
    that.data.topicLoaded = false;
    that.data.topicShowMore = false;
    that.data.topicNoMore = false;
    that.data.defaultHeadImg = 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/9e2ba227-8513-495e-b1d1-c9a89cd87408.png';
    that.data.platform = { isIos: that.store.data.isIos };
    that.data.showTG = true;
    that._tabCache = {};     // tab 数据缓存，切换时不重复请求
    that._stickyTopReleaseUntil = 0;

    // 合并首屏必须的 setData 为一次调用，减少 JS-Native 桥通信
    if (JSON.stringify(app.globalData.linkParams) != '{}') {
      that.data.hasRedirect = true;
      that.data.isNavigator = true;
      wx.navigateTo({
        url: decodeURIComponent(util.gstring.makeVarsObj(app.globalData.linkParams).redirectUrl) + app.globalData.linkParams,
      })
      return
    }
    // [perf] platform 和 showTG 未绑定 WXML, 不走 setData
    that.setData({
      statusBarHeight: wx.getWindowInfo().statusBarHeight || 44
    })
    if (options && options.redirectUrl) {
      that.setData({
        showPage: false
      })
      that.data.hasRedirect = true;
      that.data.isNavigator = true;
      let _url = decodeURIComponent(options.redirectUrl);
      let _searchArr = util.gstring.objToString(options);
      wx.navigateTo({
        url: _url + (_url.indexOf('?') == -1 ? '?' : '&') + _searchArr,
        fail() {
          if (options.isFrom) {
            getApp().globalData.isFrom = options.isFrom;
            wx.switchTab({
              url: _url,
            })
          } else {
            wx.switchTab({
              url: _url,
            })

          }
        },
        complete() {
        }
      })
    } else {
      app.checkLogin(function () {

        that.init()
      })
    }
  },
  onReady: function () {
    // 页面初次渲染完成后测量搜索栏高度和tab初始偏移，用于吸顶阈值
    this._measureStickyMetrics(false);
  },
  onShow: function () {
    let that = this;
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({ selected: 1 })
    }
    if (that.data.hasRedirect && !that.data.isNavigator) {
      app.checkLogin(function () {
        that.init();
        that.data.hasRedirect = false;

      })
    }
    that.setData({
      partUpdate: !that.data.partUpdate,
    })
    that.getUserOtherInfo();
    that.getUnRead();

    if (that._timerShowRemeasure) {
      clearTimeout(that._timerShowRemeasure);
      that._timerShowRemeasure = null;
    }
    if (that._timerShowRemeasureLate) {
      clearTimeout(that._timerShowRemeasureLate);
      that._timerShowRemeasureLate = null;
    }
    that._timerShowRemeasure = setTimeout(function () {
      that._measureStickyMetrics(true);
    }, 60);
    that._timerShowRemeasureLate = setTimeout(function () {
      that._measureStickyMetrics(true);
    }, 260);

    // 视觉升级: 刷新签到状态 (integral 未绑定 WXML, 已移除)
    if (that.store.data.openid) {
      that.getBeSignIn();
    }
  },
  onHide: function () {
    this.data.isNavigator = false
  },
  onUnload: function () {
    this.data.isNavigator = false;
    this._clearAllTimers();
  },

  // 清理所有定时器，防止内存泄漏
  _clearAllTimers() {
    if (this._timerPageReady) {
      clearTimeout(this._timerPageReady);
      this._timerPageReady = null;
    }
    if (this._timerShowMore) {
      clearTimeout(this._timerShowMore);
      this._timerShowMore = null;
    }
    if (this._timerShowRefresh) {
      clearTimeout(this._timerShowRefresh);
      this._timerShowRefresh = null;
    }
    if (this._timerInterest) {
      clearTimeout(this._timerInterest);
      this._timerInterest = null;
    }
    if (this._countUpRaf) {
      clearTimeout(this._countUpRaf);
      this._countUpRaf = null;
    }
    if (this._timerDeferInit) {
      clearTimeout(this._timerDeferInit);
      this._timerDeferInit = null;
    }
    if (this._timerShowRemeasure) {
      clearTimeout(this._timerShowRemeasure);
      this._timerShowRemeasure = null;
    }
    if (this._timerShowRemeasureLate) {
      clearTimeout(this._timerShowRemeasureLate);
      this._timerShowRemeasureLate = null;
    }
    if (this._timerStickyReleaseCheck) {
      clearTimeout(this._timerStickyReleaseCheck);
      this._timerStickyReleaseCheck = null;
    }
  },

  // 分享
  onShareAppMessage: function () {

  },
})