import create from '../../../utils/create'
import store from '../../../store/index'
import subapi from '../../../api/subapi'
const moment = require('../../../utils/moment.min.js');
import Dialog from '../../../miniprogram_npm/@vant/weapp/dialog/dialog.js'
var wxParse = require('../../../wxParse/wxParse.js');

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
    'isWxChat',
    'inviteOpenid',   //邀请人openid
    'openid',
    'systemInfo',
    'xcxVersion',
    'siteResources',
    'isTapShare'
  ],

  /**
   * 页面的初始数据
   */
  data: {
    pageTitle: '话题中心',
    topicId: '',
    infos: {},
    currpage: 1,
    pagesize: 9,
    allpages: 1,
    tabIdx: 1,
    typeChange: false,      //是否切换tab分类
    isLoaded: false,        //加载完毕
    showMore: false,        //显示底部加载提示
    noMore: false,          //没有更多
    followKey: true,
    partUpdate: false,      //瀑布流点赞状态局部更新
    timeStatus: 0,          // 1 话题进行中  2 话题未开始  3 话题已结束
    noCanJoin: false,          //不满足参与条件
    showDiv: false,         //显示页面
    buttonText:'参与话题发文',
    sharePicker: false,           //显示选择分享方式浮层
    shareImg: '',                 //分享海报图片
    title: '',                    //标题
    mbj:false,
    loading: true,
    pageReady: false,
    followLoading: false,
    showOutcome: false,
    outcomeType: '',
    outcomeText: '',
    anyPopup: false,
    // ISSUE-104：话题规则（PRD v1.4.1 §9.2.1）
    topicRule: {
      maxPostsPerUser: 0,
      userRemainingPosts: null,
      topicStatus: '1'
    },
    canPublish: true    //发笔记按钮亮/灰（§8.0.3 决策树）
  },
  
  // 生成二维码
  creatPoster(){
    let that = this;
    const child = this.selectComponent('#creatSharePoster');
    child.creatPoster(that.data.topicId,16);
    this.setData({
      sharePicker: false
    })
  },
  // 读取远程页面配置（自定义活动）
  getPagseJson(){
    let that = this;
    wx.request({
      url: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/json/topic.json', 
      header: {
        'content-type': 'application/json' 
      },
      success (res) {
        if(res.data.data.pages.topid == that.data.topicId){
          that.setData({
            buttonText : res.data.data.default.buttonText,
          })
        }
      }
    })
  },

  //获取详情
  getDetail(id){
    let that = this;
    subapi.home.getTopicDetail({id:id}).then(function(res){
      if(res.err == 0){
        that.setData({
          infos: res.data || {},
          timeStatus: moment(res.data.startTime).valueOf() > moment(new Date()).valueOf() ? 2 : (moment(res.data.endTime).valueOf() <  moment(new Date()).valueOf() ? 3 : 1),
          mbj: res.data.id == '0d89ffca91524ebfbdc163a6bb370f79' || false,
        })
        if(app.checkJoinAct(res.data,1,1)){ that.data.noCanJoin = true };
        app.checkCustomer(res.data,3);
        that.getList();
      }else{
        that.setData({ loading: false });
        if(res.msg.indexOf('限专属会员参与') != -1 || res.msg.indexOf('暂无权限访问') != -1){
          // ISSUE-104 v1.7：themeHub 专属话题拦截跳转到首页（原 app.noJoinDialog 跳 themePlaza 话题广场）
          if(res.err == '603'){
            app.getWxChatDetail(id,3,function (back) {
              if(back == 1){
                that.store.data.isWxChat = false;
                that.store.data.isJumpWxChat = true;
              }
              that.noJoinRedirectHome()
            })
          }else{
            that.noJoinRedirectHome()
          }
          return
        }
        app.myShowToast(res.msg);
      }
    })
  },

  // ISSUE-104 v1.7：专属话题拦截 → 跳 home/index（不是原 app.noJoinDialog 的 themePlaza 话题广场）
  noJoinRedirectHome(){
    wx.hideShareMenu();
    wx.showModal({
      content: '当前话题为专属话题，暂不满足参与条件',
      showCancel: false,
      confirmText: '知道了',
      success(res){
        if(res.confirm){
          wx.redirectTo({
            url: '/pages/home/index',
            fail(){
              wx.switchTab({ url: '/pages/home/index' })
            }
          })
        }
      }
    })
  },

  //获取列表
  getList(){
    let that = this;
    subapi.home.getTopicArticle({
      currpage: that.data.currpage,
      pagesize: that.data.pagesize,
      topicId: that.data.topicId,
      topicType: that.data.tabIdx
    }).then(function(res){
      if(res.err == 0){
        that.data.allpages = res.data.pages;
        let arr = [];
        if (res.data.list.length > 0) {
          for (let i=0;i<res.data.list.length;i++){
            arr.push({
              id: res.data.list[i].id,
              recommend: res.data.list[i].recommend,
              img: res.data.list[i].coverImage ? res.data.list[i].coverImage : res.data.list[i].picture.split(',')[0],
              title: res.data.list[i].title,
              headimg: res.data.list[i].headimgurl || that.store.data.siteResources.defaultAvatar,
              name: res.data.list[i].nickName || '注销用户',
              praise: res.data.list[i].praise,
              praiseStatus: res.data.list[i].voteStatus
            })
          }
        }
        that.setData({
          dataList: arr,
          typeChange: false,
          isLoaded: true,
          showDiv: true,
          loading: false
        })
        setTimeout(function(){ that.setData({ pageReady: true }) }, 80);

      }else{
        app.myShowToast(res.msg);
      }
    })
  },

  //切换分类
  changeTab(e){
    this.setData({
      tabIdx: e.currentTarget.dataset.id,
      typeChange: true,
      isLoaded: false,
      showMore: false,
      dataList: [],
      currpage: 1,
      allpages: 1
    })
    this.getList();
  },

  //加载更多
  getMore: function(){
    if(!this.data.isLoaded){return};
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
        typeChange: false
      })
      this.data.currpage++;
      this.getList();
    }
  },

  //隐藏取消关注浮层
  hideFollowPicker() {
    this.setData({
      followPicker: false
    })
    this._syncPopup();
  },

  //点击关注按钮
  clickFollow(e){
    if (app.showDialog('话题详情页')) { return };
    if (this.data.noCanJoin || !this.store.data.isWxChat) { app.noJoinDialog(3); return };
    if(e.currentTarget.dataset.status == 1){
      this.setData({
        followPicker: true,
      })
      this._syncPopup();
    }else{
      this.setData({ followLoading: true });
      this.sureFollow(1);
    }
  },

  //确认取消关注
  cancelFollow(){
    this.sureFollow(2);
  },

  //关注、取消关注
  sureFollow(status){
    let that = this;
    if(!that.data.followKey){return};
    that.data.followKey = false;
    let odata = {
      attentionId: that.store.data.openid,
      followedId: that.data.topicId,
      status: status,
      type: 2
    }
    subapi.home.setFollow(odata).then(function (res) {
      if (res.err == 0) {
        that.setData({
          followPicker: false,
          followLoading: false,
          ['infos.followStatus']: status
        })
        that._syncPopup();
        that._showOutcome('success', status == 1 ? '关注成功' : '已取消关注');

        // 埋点
        if(status == 1){

        }else{

        }

      } else {
        that.setData({ followLoading: false });
        that._showOutcome('fail', res.msg || '操作失败');
      }
      that.data.followKey = true;
    })
  },

  //点击参与发文按钮
  goPublish(){
    if (app.showDialog('话题详情页')) { return };
    // 检查开始结束时间
    if (this.data.timeStatus == 2) {
      app.myShowToast('活动未开始');
      return;
    } else if (this.data.timeStatus == 3) {
      app.myShowToast('活动已结束');
      return;
    }
    if (this.data.noCanJoin || !this.store.data.isWxChat) { app.noJoinDialog(3); return };
    // ISSUE-104：入口拦截（PRD §8.0.3 决策树 + UX §1.1）
    // 优先级：topicStatus=2 下线 > maxPostsPerUser=0 无限制 > userRemainingPosts<=0 达上限 > 亮
    let rule = this.data.topicRule || {};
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
    // ISSUE-104 v1.6：把话题名一并传给发稿页，用于顶部提示（infos.title 为话题标题）
    // 不做 encodeURIComponent —— wx.navigateTo 会自行处理 query 编码；接收端 safeDecodeTitle 宽容解码
    // 历史 bug：encodeURIComponent 遇到已 encoded 字符串会生成 %25xx 双重编码
    var tTitle = (this.data.infos && this.data.infos.title) ? this.data.infos.title : '';
    wx.navigateTo({
      url: '/pages/personal/newContribute?topicId=' + this.data.topicId + (tTitle ? '&topicTitle=' + tTitle : ''),
    })
  },

  // ISSUE-104：拉话题规则决定按钮三态（PRD §8.0.1 / UX §1.1）
  loadTopicRule(topicId){
    let that = this;
    subapi.home.getTopicRule({ topicId: topicId }).then(function(res){
      if (res && (res.code == 0 || res.err == 0) && res.data) {
        let rule = res.data;
        let canPublish = true;
        // 决策树：下线 → 不能发；无限制 → 能；剩余<=0 → 不能
        if (rule.topicStatus === '2') {
          canPublish = false;
        } else if (rule.maxPostsPerUser > 0 && rule.userRemainingPosts != null && rule.userRemainingPosts <= 0) {
          canPublish = false;
        }
        that.setData({
          topicRule: {
            maxPostsPerUser: rule.maxPostsPerUser || 0,
            userRemainingPosts: rule.userRemainingPosts == null ? null : rule.userRemainingPosts,
            topicStatus: rule.topicStatus || '1'
          },
          canPublish: canPublish
        });
      }
      // 接口异常 → 宽松：按钮亮（由 newContribute onLoad 兜底拦截）
    }).catch(function(){
      // 接口失败 → 宽松：canPublish 保持默认 true（UX §1.1 fallback）
    });
  },

  // 返回上一页
  goBack(){
    const pages = getCurrentPages();
    if(pages.length > 1){
      wx.navigateBack();
    }else{
      wx.switchTab({ url: '/pages/home/index' });
    }
  },

  /* ===== 动效辅助 ===== */
  _syncPopup(){
    this.setData({ anyPopup: !!this.data.followPicker });
  },
  _showOutcome(type, text){
    let that = this;
    that.setData({ showOutcome: true, outcomeType: type, outcomeText: text });
    setTimeout(function(){ that.setData({ showOutcome: false }) }, 1200);
  },
  hideOutcome(){
    this.setData({ showOutcome: false });
  },

  /**
   * 生命周期函数--监听页面加载
   * [perf] 延迟非关键路径调用（getPagseJson/addForward），优先加载核心数据
   */
  onLoad: function (options) {
    let that = this;
    that.data.topicId = options.id || '';
    app.checkLogin(function(){
      // 核心数据: 话题详情（会触发 getList 获取文章列表）
      that.getDetail(options.id)
      // ISSUE-104：拉话题规则决定发笔记按钮三态（独立异步，不阻塞首屏）
      if (options.id) {
        that.loadTopicRule(options.id);
      }
      // [perf] 延迟非首屏关键路径
      setTimeout(function () {
        if (options.inviteOpenid) {
          that.store.data.inviteOpenid = options.inviteOpenid
          let odata = {
            recordId: options.id || '',
            openid: options.inviteOpenid,
            invitedOpenid: that.store.data.openid,
            type: 16
          }
          app.addForward(odata)
        }
        // 读取远程配置
        that.getPagseJson()
      }, 300)
    })
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow: function () {
    this.setData({
      partUpdate: !this.data.partUpdate,
    })
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage: function () {
    let that = this;
    var _path = '/pages/home/index?redirectUrl=' + encodeURIComponent("/pages/home/themeHub/index") + '&id='+that.data.topicId+'&inviteOpenid='+that.store.data.userInfo.openid + (that.store.data.userInfo.storeId ? '&storeId=' + that.store.data.userInfo.storeId : '');
    return {
      title: that.data.infos.title,
      path: _path,
      imageUrl: that.data.infos.coverImage
    }
  }

})