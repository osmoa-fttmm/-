export default {
  data: {
    screenWidth: '',    //屏幕宽度
    screenHeight: '',   //屏幕高度
    topLift: 0,         //自定义顶部高度
    bottomLift: 0,      //底部需要提升高度
    isBan: false,       //是否封禁
    isDeactivated: false,       // 账户是否已失效
    isPendingDeactivate: false, // 是否有待审核的失效申请
    isVip: false,       //是否会员
    isLogin: false,     //成功获取个人信息
    userInfo: null,     //个人信息
    inviteOpenid: '',   //邀请人openid
    openid: '',
    isGuide: false,     //是否导购
    xcxVersion: '',     //小程序版本
    systemInfo: '',     //设备信息
    logo: '',
    unReadNum: 0,       //未读消息
    signRule: '',       //签到配置信息
    registerTime: '',   //注册时间
    nowGiftId: '',      //当前礼品
    nowChangeId: '',    //当前礼品兑换记录
    activityId: '',     //活动id
    siteResources: {},  //网站静态素材
    nowActInfo: {},     //当前访问的活动
    lotteryInfo: {},    //抽奖活动
    questionSuc: false,  //问卷完成
    deviceModel: '',     //设备型号
    isTapShare: false,   //点击分享
    settingBtnshow: false,   //开启相册权限按钮
    verificationId: '',      //当前核销商品id
    showStore: false,        //显示确认门店浮层
    actEndTime: '',          //当前活动结束时间
    fansType: 1,             //用户当前状态
    headSearch: false,       //头部显示搜索图标
    userIdentity: '',        //用户身份      
    censusPower: [],         //数据统计权限
    fmsource: '',            //进入注册来源
    unionid: '',             //用户unionid
    isWxChat: true,          //满足企微群组条件
    isJumpWxChat: false,     //是否跳转企微落地页
    Wechatpages: '',         //企微落地页内容
    inviteStoreId: '',       //邀请人storeid
    isWxWork: false,         //是否企业微信
    scene: '',               //场景值
    isIos: false,            //是否ios

    // 首页弹窗（跨页面共享状态）
    homePopup: {
      show: false,
      img: '',
      btnImg: '',
      link: '',
      fetched: false
    },
  },
  //无脑全部更新，组件或页面不需要声明 use
  //updateAll: true,
  debug: false
}