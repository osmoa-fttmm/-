import create from '../../../../utils/create'
import store from '../../../../store/index'
import subapi from '../../../../api/subapi'
import mrzzapi from '../../../../apimrzz/mrzzapi'
const moment = require('../../../../utils/moment.min.js')
import QrCode from '../../../utils/qrcode'

//获取应用实例
const app = getApp()

create.Page(store, {
  use: [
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
    showPage: false,
    pageReady: false,
    pageTitle: '专柜会员中心',
    tabIdx: '1',
    memberInfo: {},
    dateIdx: '1',
    currpage: 1,
    pagesize: 10,
    hasNextPage: false,        //有下一页
    memberCode: '',    //会员号
    timeType: '1',     // 1 本月   2 自定义
    startDate: '',
    endDate: moment(new Date()).format('YYYY-MM-DD'),
    date: '',
    lists: [],
    isLoaded: false,
    isLayer: false,           //显示权益浮层
    ruleTexts: '',            //权益
    showWriteOffInfo: false,  //显示核销信息
    writeOffInfo: {},         //核销信息
    clickPindex: '',          //点击兑换记录当前项的页码
    clickIndex: '',           //点击兑换记录当前项下标
    qrCode: '',               //核销二维码
  },

  //获取条款
  getTexts() {
    let that = this;
    subapi.home.getPrivacy({}).then(function (res) {
      if (res.err == 0) {
        that.setData({
          ruleTexts: (res.data.list.length > 0 && res.data.list[0].viewBenefits) ? res.data.list[0].viewBenefits : '',
          isLayer: true
        })
      }
    })
  },

  //获取线下会员信息
  getMemberInfo(){
    let that = this;
    subapi.offlineMember({mobile:that.store.data.userInfo.phone}).then(function(res){
      if(res.err == 0){
        that.setData({
          memberInfo: {
            name: res.data.name,
            totalPoint: res.data.totalPoint || 0,
            levelName: res.data.levelName || '',
            levelCode: res.data.levelCode || '',
            memberCode: res.data.memberCode,
            totalSaleAmount: res.data.totalSaleAmount || '0',
            isMaxLevel: false,
            nextLevelName: '',
            nextLevelDiff: '',
            grade: 1,
          },
          memberCode: res.data.memberCode,
          startDate: res.data.joinDateStr.substr(0,7) + '-01'
        })
        that.getIntegralDetail();
        // 获取等级详情（距下一阶段积分）
        mrzzapi.posProxy.levelInfo({ memberCode: res.data.memberCode }).then(function(levelRes){
          if (levelRes.err == 0 && levelRes.data) {
            const ld = levelRes.data
            const isSameLevel = ld.curLevelCode === ld.nextLevelCode
            that.setData({
              'memberInfo.nextLevelName': (!isSameLevel && ld.nextLevelName) ? ld.nextLevelName : '',
              'memberInfo.nextLevelDiff': ld.nextLevelDiff || '',
            })
          }
        })
      }else{
        app.myShowToast(res.msg)
      }
    })
  },

  // member-card 组件等级加载完成回调
  onMemberLevelLoaded(e) {
    var detail = e.detail || {}
    this.setData({
      'memberInfo.isMaxLevel': detail.isMaxLevel || false,
      'memberInfo.grade': detail.grade || 1,
    })
  },

  //点击查看权益
  lookRules(){
    this.getTexts()
  },

  // 查看优惠券
  lookCoupon(){
    wx.navigateTo({
      url: '/pages/coupon/index?tab=pos',
    });
  },

  //切换tab
  clickTab(e){
    let _id = e.target.dataset.id;
    if(_id &&　this.data.isLoaded){
      this.setData({
        tabIdx: _id,
        timeType: 1,
        dateIdx: '1',
        date: '',
        currpage: 1,
        hasNextPage: false,
        isLoaded: false,
        lists: [],
        showMore: false,
        noMore: false,
      })
      switch (_id) {
        case '1':
          this.getIntegralDetail();
          break;
        case '2':
          this.getBuyList();
          break;
      }
    }
  },

  //获取积分明细
  getIntegralDetail(){
    let that = this;
    let odata = {
      pageNo: that.data.currpage,
      pageSize: that.data.pagesize,
      openid: that.store.data.userInfo.openid,
      memberCode: that.data.memberCode,
      timeType: that.data.timeType
    }
    if(that.data.date){
      let dateArr = that.data.date.split('-');
      odata.startTime = that.data.date + '-01 00:00:00';
      odata.endTime = that.data.date + '-' + new Date(dateArr[0], dateArr[1],0).getDate() +' 23:59:59';
    }
    subapi.offlineIntegralDetail(odata).then(function(res){
      if(res.err == 0){
        that.data.hasNextPage = res.data.hasNextPage;
        that.setData({
          ['lists['+(that.data.currpage-1)+']']: res.data.list.length > 0 ? res.data.list : [],
          isLoaded: true,
          showPage: true
        })
        that._triggerEntrance()
      }else{
        app.myShowToast(res.msg)
      }
    })
  },

  _resetIntegralListState(nextData) {
    this.setData(Object.assign({
      currpage: 1,
      hasNextPage: false,
      isLoaded: false,
      lists: [],
      showMore: false,
      noMore: false,
    }, nextData || {}))
  },

  //选择积分日期模式
  clickDateType(e){
    let _idx = e.target.dataset.id;
    if(!_idx) return;
    if(_idx == 1){
      // 切回本月：重置并立即拉数据
      this._resetIntegralListState({
        dateIdx: '1',
        date: '',
      })
      this.data.timeType = '1';
      this.getIntegralDetail();
    }else{
      // 切到自定义：只切 UI 高亮，picker 真选出日期后才由 bindDateChange 拉数据
      this.setData({ dateIdx: '2' })
    }
  },

  //取消日期选择：若之前没选过日期，自定义高亮回退到本月
  bindDateCancel(){
    if(!this.data.date){
      this.setData({ dateIdx: '1' })
    }
  },

  //选择日期
  bindDateChange(e){
    this.data.timeType = '2';
    this._resetIntegralListState({
      dateIdx: '2',
      date: e.detail.value
    })
    this.getIntegralDetail();
  },

  //获取购买记录
  getBuyList(){
    let that = this;
    let odata = {
      openid: that.store.data.userInfo.openid,
      pageNo: that.data.currpage,
      pageSize: that.data.pagesize,
      memberCode: that.data.memberCode
    };
    subapi.offlineSale(odata).then(function(res){
      if(res.err == 0){
        that.data.hasNextPage = that.data.currpage < res.data.pages ? true : false;
        if(res.data.list.length > 0){
          for(let i=0;i<res.data.list.length;i++){
            res.data.list[i].awardedPoint = parseInt(res.data.list[i].awardedPoint) || 0;
            res.data.list[i].totalAmount = res.data.list[i].totalAmount.toFixed(2);
            if(res.data.list[i].orderDetailList.length > 0){
              for(let j=0;j<res.data.list[i].orderDetailList.length;j++){
                res.data.list[i].orderDetailList[j].paymentAmount = Number(res.data.list[i].orderDetailList[j].paymentAmount).toFixed(2);
                res.data.list[i].orderDetailList[j].price = Number(res.data.list[i].orderDetailList[j].price).toFixed(2);
              }
            }
          }
        }
        that.setData({
          ['lists['+(that.data.currpage-1)+']']: res.data.list.length > 0 ? res.data.list : [],
          isLoaded: true,
          showPage: true
        })
        that._triggerEntrance()
      }else{
        app.myShowToast(res.msg);
      }
    })
  },

  //获取兑换记录
  getChangeList(){
    let that = this;
    let odata = {
      pageNum: that.data.currpage,
      pageSize: that.data.pagesize,
      memberCode: that.data.memberCode
    };
    subapi.getMemberChangeList(odata).then(function(res){
      if(res.err == 0){
        that.data.hasNextPage = that.data.currpage < res.data.pages ? true : false;
        that.setData({
          ['lists['+(that.data.currpage-1)+']']: res.data.list.length > 0 ? res.data.list : [],
          isLoaded: true,
          showPage: true
        })
        that._triggerEntrance()
      }else{
        app.myShowToast(res.msg)
      }
    })
  },

  //加载更多（ISSUE-130 R9: scroll-view bindscrolltolower="getMore" 调用，学 myContribute）
  getMore(){
    if (!this.data.isLoaded) { return };
    if (!this.data.hasNextPage) {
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
      if(this.data.tabIdx == 1){
        this.getIntegralDetail();
      }else if(this.data.tabIdx == 2){
        this.getBuyList();
      }
    }
  },

  //点击单条兑换记录
  clickItem(e){
    let that = this;
    if(that.data.tabIdx == 3 && e.target.dataset.id){
      if(that.data.clickPindex === e.target.dataset.pindex && that.data.clickIndex === e.target.dataset.index && that.data.qrCode){
        that.showWriteOffLayer(that.data.clickPindex,that.data.clickIndex)
      }else{
        that.data.clickPindex = e.target.dataset.pindex;
        that.data.clickIndex = e.target.dataset.index;
        wx.showLoading({
          title: '获取核销信息中',
        })
        wx.createSelectorQuery().in(that).select('#writeOffQrcode').fields({ node: true, size: true }).exec(function (res) {
          var canvasNode = res[0] && res[0].node;
          if (!canvasNode) {
            wx.hideLoading();
            return;
          }
          new QrCode('writeOffQrcode', {
            canvas: canvasNode,
            text: that.data.lists[that.data.clickPindex][that.data.clickIndex].couponCode,
            width: 300,
            height: 300,
            padding: 10,
            correctLevel: QrCode.CorrectLevel.L,
            callback: (res) => {
              that.data.qrCode = res.path;
              wx.hideLoading();
              that.showWriteOffLayer(that.data.clickPindex, that.data.clickIndex);
            }
          });
        });
      }
    }
  },

  //显示核销信息浮层
  showWriteOffLayer(pindex,index){
    this.setData({
      qrCode: this.data.qrCode,
      writeOffInfo: this.data.lists[pindex][index],
      showWriteOffInfo: true
    })
  },

  //关闭核销信息浮层
  closeWriteOffLayer(){
    this.setData({
      showWriteOffInfo: false
    })
  },

  /**
   * 生命周期函数--监听页面加载
   */
  _triggerEntrance: function () {
    if (this.data.pageReady) return
    var that = this
    setTimeout(function () { that.setData({ pageReady: true }) }, 80)
  },

  onLoad(options) {
    let that = this;
    app.checkLogin(function(){
      that.getMemberInfo();
    })
  },
  
  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {

  }
})