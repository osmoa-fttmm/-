import create from '../../../../utils/create'
import store from '../../../../store/index'
import subapi from '../../../../api/subapi'
import mrzzapi from '../../../../apimrzz/mrzzapi'
const moment = require('../../../../utils/moment.min.js');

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
    'userIdentity',   //用户身份
    'inviteOpenid',   //邀请人openid
    'openid',
    'siteResources',
    'deviceModel',     //设备型号
    'isTapShare',
    'actEndTime',
    'isWxChat'
  ],

  /**
   * 页面的初始数据
   */
  data: {
    pageTitle: '盲盒好礼',
    currpage: 1,
    pagesize: 10,
    allpages: 1,
    showDiv: false,
    activityId: '',           //活动id
    actTimeRange: '',         //活动时间范围
    actTitle: '',             //活动标题
    timers: 0,                //剩余抽取次数
    helpers: 0,               //可被助力次数
    buyMoney: '',             //购买次数所需珍珠币
    showShareBtn: false,      //显示分享的次数按钮
    showAnalogBtn: false,     //显示模拟抽一次按钮
    prizeList: [],            //奖池商品
    isLoaded: false,          //特价商品接口完成
    showMore: false,          //显示底部加载提示
    noMore: false,            //没有更多
    shareImage: '',           //分享图片
    shareTitle: '',           //分享标题
    sharePostImage: '',       //海报图片
    sharePostTitle: '',       //海报标题
    isLayer: false,           //显示规则浮层
    ruleTexts: '',            //活动规则
    isHelp: false,            //助力成功
    prizeResult: '',          //盲盒结果
    showResult: false,        //显示结果浮层
    subKey: true,             //抽取盲盒开关
    isAnalog: false,          //已模拟抽一次
    buyKey: true,             //购买次数开关
    showIconMask: false,      //禁止悬浮分享按钮
    intoTime: '',             //进入页面时间
    isAddJoin: false,         //已统计参与人数
    isShareInto: false,       //是否分享进入
    guidePartake: 1,          //导购是否可参与    1 可参与   2 不可参与
    activityInfos: {},        //活动详情数据
    addFirstTimes: true,     //是否首次进入
    noCanJoin: false,          //不满足参与条件
    tag: {
      in: '90246c7a63c246dabb5b2f72e4cb025e',
      register: '6669bcaf20724e468f1f3fd04c4e45de'
    },
    baseUrl: 'https://mrzz.osmyxy.com',
    route: {
      insertFansTag: '/zfs/fans_tag/insertFansTag',
      isExistFansTag: '/zfs/fans_tag/isExistFansTag'
    },
    showQrcode: false,        //显示二维码
    qrcode: '',               //二维码
    isHaveTag: false,         //是否打过标签
    activityTitle: '',        //活动标题
    templateId : '',           //千人千面模板id
    template_name: ''         //千人千面模板名称
  },
  // 打标签
  addTag(user_tag_id) {
    let that = this;
    let odata = {
      user_tag_id:  user_tag_id,
      openid:       wx.getStorageSync('openid')
    }
    mrzzapi.fans.insertFansTag(odata).then(function (res) {
      console.log('新增标签成功！')
    })
    // let _url = that.data.baseUrl + that.data.route.insertFansTag;
    // wx.request({
    //   url: _url,
    //   data: {
    //     user_tag_id: user_tag_id,
    //     openid: that.store.data.userInfo.openid
    //   },
    //   header: { 'content-type': 'application/json' },
    //   method: 'POST',
    //   dataType: 'json',
    //   responseType: 'text',
    //   success: (result) => {
    //   }
    // });
  },

  //获取活动详情
  getActDetail(){
    let that = this;
    subapi.activitys.getActDetail({id: that.data.activityId}).then(function(res){
      if(res.err == 0){
  
        if(app.showDialog('盲盒活动页')){return}
        if(app.checkTime(res.data)){ return }
        that.store.data.actEndTime = res.data.endTime
        that.data.shareImage = res.data.hagglePlazaSharePic + '';
        that.data.shareTitle = res.data.hagglePlazaShareTitle;
        that.setData({
          guidePartake: res.data.guidePartake,
          actTimeRange: moment(res.data.startTime).format('M月D日') + '—' + moment(res.data.endTime).format('M月D日'),
          actTitle: res.data.mainTitle,
          activityTitle: res.data.title,
          templateId: res.data.templateId,
          helpers: res.data.helpOthersEveryDay,
          buyMoney: res.data.activityValue,
          showShareBtn: res.data.shareButton == 1 ? true : false,
          showAnalogBtn: res.data.analogButton == 1 ? true : false,
          sharePostImage: res.data.haggleSharePic + '',
          sharePostTitle: res.data.haggleShareTitle,
          ruleTexts: res.data.activityRule || '',
          showDiv: true
        })
        if(app.showIconMask(res.data)){
          that.setData({
            showIconMask: true
          })
        }
        // 埋点
        mrzzapi.template.getTemplateName({ templateId: res.data.templateId }).then(function(result) {
          that.setData({
            template_name: (result && result.data && result.data.templateName) || ''
          })
        }).catch(function() {})

        if(app.checkJoinAct(res.data,1)){ that.data.noCanJoin = true };
        app.checkCustomer(res.data);
        if(res.data.shareButton == 1 && that.data.isShareInto && that.store.data.inviteOpenid && that.store.data.inviteOpenid != that.store.data.openid && !that.data.showIconMask){
          that.addTimers(1)
        }
      }else{
        app.myShowToast(res.msg);
      }
      that.getGoods();
      that.getCountUnUsed();
    })
  },

  //获取奖池商品列表
  getGoods(){
    let that = this;
    let odata = {
      currpage: that.data.currpage,
      pagesize: that.data.pagesize,
      activityId: that.data.activityId,
      type: 8
    }
    subapi.bargains.getPageList(odata).then(function(res){
      if(res.err == 0){
        let arr = [];
        that.data.allpages = res.data.pages;
        if(res.data.list.length > 0){
          for(let i=0;i<res.data.list.length;i++){
            arr.push({
              id: res.data.list[i].productId,
              type: res.data.list[i].giftType,
              img: res.data.list[i].productCover || 'https://zfs.osmyxy.com/osmum-xcx/xcximg/blindBox/pearl_coin.png',
              name: res.data.list[i].productName,
              num: res.data.list[i].stockNumImage
            })
          }
        }
        that.setData({
          ['prizeList['+(that.data.currpage-1)+']']: arr,
          isLoaded: true,
          showMore: false
        })
      }else{
        app.myShowToast(res.msg);
      }
    })
  },

  //工作人员禁止参与
  checkGuide(){
    if(this.store.data.userIdentity && this.store.data.userIdentity != 2 && this.data.guidePartake == 2){
      app.myShowToast('该活动内部人员无法参与');
      return true
    }
    return false
  },

  //点击盲盒
  clickBox(e){
    if(app.showDialog('盲盒活动页') || this.checkGuide()){return}
    if(this.data.noCanJoin || !this.store.data.isWxChat) { app.noJoinDialog(); return };
    if(e.target.dataset.pos == 'li'){
      let that = this;
      if(!that.data.subKey){return};
      if(that.data.timers <= 0 ){
        app.myShowToast('哎呀 抽盲盒机会已经用完啦～');
        return
      }
      let odata = {
        activityId: that.data.activityId,
        openid: that.store.data.openid
      }
      that.data.subKey = false;
      that.JoinStatistics();
      subapi.blindBoxs.addBlindBox(odata).then(function(res){
        if(res.err == 0){

          // 获取模板名称
          let _templateid = that.data.templateId;
          let server_mrzz_url = 'https://mrzz.osmyxy.com';
          // 获取模板名称（埋点）
          mrzzapi.template.getTemplateName({ templateId: _templateid }).catch(function() {})
          // 获取累计抽奖次数
          wx.request({
            url: server_mrzz_url + '/api/zfs.Assistance/getAssistanceCount',
            data: {
              activity_id : that.data.activityId,
              inviter_openid : that.store.data.openid
            },
            header: {'content-type':'application/json'},
            method: 'POST',
            enableHttp2: true,
            dataType: 'json',
            responseType: 'text',
            success: (result)=>{

            }
          });
          that.setData({
            prizeResult: res.data.prizeName,
            showResult: true
          })
          that.store.data.userInfo.integral = res.data.currentIntegral || that.store.data.userInfo.integral;
        }else{
          app.myShowToast(res.msg);
        }
        that.getGoods();
        that.getCountUnUsed();
        that.data.subKey = true;
      })
    }
  },

  //被助力次数用完
  noChance(){
    if(app.showDialog('盲盒活动页')) { return };
    if(this.data.noCanJoin || !this.store.data.isWxChat) { app.noJoinDialog(); return };
    app.myShowToast('当日分享得次数机会已用完');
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
      this.getGoods();
    }
  },

  //获取剩余抽奖次数
  getCountUnUsed(){
    let that = this;
    subapi.blindBoxs.getCountUnUsed({
      openid: that.store.data.openid,
      activityId: that.data.activityId
    }).then(function(res){
      if(res.err == 0){
        // timers: res.data
        that.setData({
          timers: res.data
        })
      }else{
        app.myShowToast(res.msg);
      }
    })
  },
  
  //添加抽奖次数
  addTimers(type){
    let that = this;
    if(that.checkGuide() || !that.data.buyKey){return}
    let odata = {
      activityId: that.data.activityId,
      helpOpenid: that.store.data.openid,
      inviterOpenid: type == 2 ? that.store.data.openid : that.store.data.inviteOpenid,
      type: type
    }
    that.data.buyKey = false;
    subapi.blindBoxs.addAssistance(odata).then(function(res){
      if(res.err == 0){
        if(type == 2){
          app.myShowToast('次数购买成功', 'success');
        }else{
          that.setData({
            isHelp: true
          })
        }
        that.getCountUnUsed();
      }else{
        app.myShowToast(res.msg);
      }
      that.data.buyKey = true;
    })
  },

  //购买次数
  buyTimers(){
    if(app.showDialog('盲盒活动页')) { return };
    if(this.data.noCanJoin || !this.store.data.isWxChat) { app.noJoinDialog(); return };
    this.addTimers(2)
  },

  //模拟抽一次
  clickAnalog(){
    if(app.showDialog('盲盒活动页') || this.data.isAnalog) { return };
    if(this.data.noCanJoin || !this.store.data.isWxChat) { app.noJoinDialog(); return };
    this.setData({
      prizeResult: this.data.prizeList[0][(Math.floor(Math.random()*this.data.prizeList[0].length))].name,
      isAnalog: true,
      showResult: true
    })
  },

  //显示规则浮层
  showLayer() {
    if(app.showDialog('盲盒活动页')) { return };
    if(this.data.noCanJoin || !this.store.data.isWxChat) { app.noJoinDialog(); return };
    this.setData({
      isLayer: true
    })
  },

  //关闭规则浮层
  closeHelpLayer() {
    let that = this;

    that.setData({
      isHelp: false,
    })
    // 判断是否含有6669bcaf20724e468f1f3fd04c4e45de标签

  }, 

  // 是否具备某标签
  hasTag(tag) {
    let that = this;
    let odata = {
      openid:       wx.getStorageSync('openid'),
      user_tag_id:  tag
    }
    mrzzapi.fans.isExistFansTag(odata).then(function (res) {
      console.log('删除标签成功！')
      if(res.data){
        that.setData({
          isHaveTag: true
        })
        that.showQrcode(that.store.data.userInfo.storeId);
      }
    })
    // wx.request({
    //   url: that.data.baseUrl + that.data.route.isExistFansTag,
    //   data: odata,
    //   header: {'content-type':'application/json'},
    //   method: 'POST',
    //   dataType: 'json',
    //   responseType: 'text',
    //   success: (result)=>{


    //   },
    //   fail: ()=>{},
    //   complete: ()=>{}
    // });
  },

  //关闭结果浮层
  closeResult(){
    this.setData({
      showResult: false
    })
  },
    // 关闭选择门店弹窗
    onCloseStorePopup() {
      let that = this;
      that.setData({
        showQrcode: false
      });
    },
  // 展示二维码弹窗
  showQrcode(storeid){
    // 获取对应门店的二维码
    let that = this;
  
    let _url = that.data.baseUrl + '/api/tmp/getQrcodeByStoreId/store_id/'+storeid;
    wx.request({
      url: _url,
      data: {},
      header: { 'content-type': 'application/json' },
      method: 'GET',
      dataType: 'json',
      responseType: 'text',
      success: (result) => {  
        that.setData({
          qrcode: result.data,
          showQrcode: true
        });
      }
    });
  },

  //生成海报
  creatPoster(){
    if(app.showDialog('盲盒活动页')) { return };
    if(this.data.noCanJoin || !this.store.data.isWxChat) { app.noJoinDialog(); return };
    this.JoinStatistics();
    const child = this.selectComponent('#creatSharePoster');
    child.creatPoster(this.data.activityId,7);
  },

  //停留时长监测
  stopTime(){
    let _time = Math.ceil((moment(new Date()).valueOf() - this.data.intoTime)/1000);
    app.addDurationForward(this.data.activityId, this.store.data.openid,_time,2);
  },

  noJoinPower(){
    if(app.showDialog('盲盒活动页') || this.checkGuide()) { return };
    if(this.data.noCanJoin || !this.store.data.isWxChat) { app.noJoinDialog(); return };
  },

  //统计参与
  JoinStatistics(){
    let that = this;
    if(!that.data.isAddJoin){
      app.addActJoinNum(that.data.activityId, that.store.data.openid, function(){
        that.data.isAddJoin = true
      });
    }
  },

  //检查是否首次进入
  checkFirstTimes(){
    if(!this.data.addFirstTimes){
      this.getGoods();
      this.getCountUnUsed();
      return
    }
    this.getActDetail();
   
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    let that = this;
    if(options){
      that.setData({
        activityId: options.id,
        isShareInto: options.inviteOpenid ? true : false
      })
      that.store.data.activityId = options.id || that.store.data.activityId;
      that.store.data.inviteOpenid = options.inviteOpenid || that.store.data.inviteOpenid;
      app.checkLogin(function(){
        app.addActVisit(options.id, that.store.data.openid)
        // 登录成功后，打上登录标签
        let _user_tag_id = that.data.tag.in;
        that.addTag(_user_tag_id);
        if(options.inviteOpenid && options.id){
          app.addShareClick({
            activityId: options.id,
            invitedOpenid: options.inviteOpenid,
            type: 8
          })
        }
        if (options.source == 'login') {
          // 登录成功后，打上登录标签
          if(
            that.store.data.userInfo.storeId == '8e91afe2b80049f896c271d50bf55a3f' ||
            that.store.data.userInfo.storeId == 'cf329e7cd8f3463c9df2ed547a923268' ||
            that.store.data.userInfo.storeId == 'e48ffa72de1f4858bd4b48c839552285' ||
            that.store.data.userInfo.storeId == '8f3e1295ad104b649e3aec6bebd09eb5' 
          ){
            let _user_tag_id = that.data.tag.register;
      
            that.addTag(_user_tag_id);
          }
        }

        // that.hasTag('6669bcaf20724e468f1f3fd04c4e45de');
      })
    }
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow: function () {
    let that = this;
    that.data.intoTime = moment(new Date()).valueOf();
    that.setData({
      isAnalog: false
    })
    app.checkLogin(function(){
      that.checkFirstTimes();
    })
  },

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide: function () {
    this.data.addFirstTimes = false;
    this.stopTime();
  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload: function () {
    this.data.addFirstTimes = false;
    this.stopTime();
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage: function (res) {
    let that = this;
    that.store.data.isTapShare = true;
    that.JoinStatistics();
    app.addActivityForward(that.data.activityId, that.store.data.openid);
    var _path = '/pages/home/index?redirectUrl=' + encodeURIComponent("/saleAct/pages/blindBox/index/index") + '&id=' + that.data.activityId + '&inviteOpenid=' + that.store.data.openid + (that.store.data.userInfo.storeId ? '&storeId=' + that.store.data.userInfo.storeId : '');

    return {
      title: that.data.shareTitle,
      path: _path,
      imageUrl: that.data.shareImage || that.store.data.siteResources.shareImg
    }
  }
})