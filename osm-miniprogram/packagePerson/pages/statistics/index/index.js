import create from '../../../../utils/create'
import store from '../../../../store/index'
import subapi from '../../../../api/subapi'
import moment from '../../../../utils/moment.min'

//获取应用实例
const app = getApp()

create.Page(store, {
  use: [
    'bottomLift',     //底部需要提升高度
    'isBan',          //是否封禁
    'isVip',          //是否会员
    'userIdentity',   //用户身份
    'isLogin',        //成功获取个人信息
    'userInfo',       //个人信息
    'inviteOpenid',   //邀请人openid
    'siteResources',
    'userIdentity'
  ],

  /**
   * 页面的初始数据
   */
  data: {
    pageTitle: '门店数据',
    tabIdx: 1,
    tabList: [],                 //tab项
    menberColums: [              //线上会员表头  
      {
        key: "menberType",
        title: "名称"
      },{
        key: "value",
        title: "数值",
        minWidth: 150,
        align: 'center'
      }
    ],
    menberDatas: [],            //线上会员数据
    nowMemberIdx: 0,            //当前会员范围下标
    nowStoreName: '',           //当前选择门店
    pullnewColums: [            //门店拉新表头
      {
        key: "nickName",
        title: "名称",
        mode: 'flex-1'
      },{
        key: "value",
        title: "拉新人数",
        align: 'right'
      },{
        key: "handle",
        title: "操作",
        align: 'left'
      }
    ],
    pullnewDatas: [],           //门店拉新数据
    pagesize: 10,               //列表每页条数
    pullcurrpage: 1,            //门店拉新数据分页
    pullAllpages: 1,            //门店拉新数据总页数
    pullDetailColums: [         //拉新明细表头
      {
        key: "nickName",
        title: "会员",
        minWidth: 100,
        maxWidth: 100
      },{
        key: "mobile",
        title: "手机号",
        minWidth: 180,
        align: 'center'
      },{
        key: "coins",
        title: "珍珠币",
        minWidth: 120,
        align: 'center'
      },{
        key: "offlineVip",
        title: "线下会员",
        minWidth: 100,
        align: 'center'
      }
    ],
    pullDetailDatas: [],        //拉新明细数据
    pullDetailcurrpage: 1,      //门店拉新明细数据分页
    pullDetailAllpages: 1,      //门店拉新明细总页数
    nowBaName: '',               //当前点击ba
    nowUserOpenid: '',           //当前点击用户openid
    nowPullnewNum: '',           //当前ba拉新人数
    nowPullNewIdx: 0,            //当前选择自定义拉新下标 
    nowPullStoreName: '',        //当前选择的拉新门店
    activityColums: [            //中台活动数据表头 和 核销数据表头
      {
        key: "label",
        title: "名称",
        mode: 'flex-1'
      },{
        key: "value",
        title: "数值",
        minWidth: 150,
        align: "right"
      },{
        key: "handle",
        title: "操作",
        align: 'left'
      }
    ],
    activityDatas: [],           //中台活动统计数据
    activityTypeList: [          //中台活动类型-
      {
        label: '抽奖',
        value: 1
      },{
        label: '集赞',
        value: 2
      },{
        label: '拉新',
        value: 3
      },{
        label: '排行榜',
        value: 4
      },{
        label: '问卷',
        value: 5
      },{
        label: '砍价',
        value: 6
      },{
        label: '拼团',
        value: 7
      },{
        label: '盲盒',
        value: 8
      },{
        label: '签到',
        value: 9
      },{
        label: '游戏',
        value: 10
      },{
        label: '护理预约',
        value: 11
      },{
        label: '小程序分享',
        value: 12
      }
    ],
    activityTypeIndex: 2,        //当前活动类型下标
    activityType: 3,             //当前活动类型
    activityNameList: [],        //活动名称列表
    activityNameIndex: 0,        //当前活动名称下标
    actDetailColums: [],          //活动明细表头
    actDetailDatas: [],           //活动明细数据
    actDetailType: '',            //活动明细类型
    actCurrpage: 1,               //活动明细分页
    actAllpages: 1,               //活动明细总页数
    nowActNumType: '',            //活动明细分类
    nowActNum: '',                //活动明细总人数
    writeOffDatas: [],            //核销数据
    nowWriteOffIndex: 0,          //当前现在核销自定义下标
    nowWriteOffStore: '',         //当前核销门店范围
    writeOffStatus: '',           //核销明细类型名
    writeOffNum: '',              //核销明细类型下数量
    writeDetailColums: [],        //核销明细表头
    writeDetailDatas: [],         //核销明细数据
    writeCurrpage: 1,             //核销明细分页
    writeAllpages: 1,             //核销明细总页数
    writeDetailType: '',          //核销状态明细
    saleColums: [                 //日常销售表头
      {
        key: 'label',
        title: '名称',
        maxWidth: 300,
        mode: 'flex-1'
      },{
        key: 'value',
        title: '数值',
        minWidth: 150,
        align: 'right'
      },{
        key: 'handle',
        title: '操作',
        align: 'left'
      }
    ], 
    saleDatas: [],                //日常销售数据
    agent: 1,                     //代理商   1 本店    2 自定义
    agentList: [],                //所有日常销售代理商列表
    agentCustomList: [],          //选择的日常销售代理商
    nowDataType: 1,               //选择日期范围  1 今日    2 自定义
    startDate: '',                //起始日期
    startDate: '',                //结束时间
    nowSaleStore: '',             //当前选择代理商
    saleIndex: 0,                 //日产销售代理商自定义当前项
    saleDetailType: '',           //日常销售明细类型名
    saleStoreNum: '',             //日常销售明细门店数量
    saleDetailColums: [],         //日常销售明细表头
    saleDetailDatas: [],          //日常销售明细数据
    saleDetailCurrpage: 1,        //日常销售明细分页
    saleDetailAllpages: 1,        //日常销售明细总页数
    hideDetail: true,             //隐藏明细
    detailType: '',               //明细类型
    isLoaded: false,              //接口加载完成
    customerList: [],             //自定义列表
    rangeType: 1,                 //范围  1 本店   2 自定义
    customType: '',               //自定义时【1代理商，2城市，3门店组】
    customValueList: [],          //选择的自定义值
    myRole: '',
    actIdList: [],
    activityName: '',
    nowCustomValue: '',           //当前选中的自定义门店
  },

  //点击返回
  goBack(){
    this.setData({
      hideDetail: true
    })
  },

  //数值千分位分隔
  numSlice(num){
    return num > 0 ? num.toString().replace(/(\d{1,3})(?=(\d{3})+(?:$|\.))/g,'$1,') : num;
  },

  //切换tab
  clickTab(e){
    let that = this;
    let _idx = e.target.dataset.idx;
    if(that.data.tabIdx != _idx){
      that.setData({
        tabIdx: _idx,
        isLoaded: false,
        hideDetail: true,
        nowDataType: 1,
        startDate: '',
        endDate: '',
        rangeType: 1,
        customType: '',
        customValueList: [],
        nowMemberIdx: 0,
        nowStoreName: '',
        nowPullNewIdx: 0,
        nowPullStoreName: '',
        nowWriteOffIndex: 0,
        nowWriteOffStore: '',
        saleIndex: 0,
        nowSaleStore: ''
      })
      switch (_idx) {
        case 1:
          if(that.store.data.userIdentity > 3){
            that.getCustomerStoreList();
            that.getPullNewByPower();
          }else{
            that.getBaAllPullNew()
          }
          that.getMemberByStoreId();
          break;
        case 2:
          if(that.store.data.userIdentity > 3){
            that.getCustomerStoreList()
          }
          that.setActivityApi();
          break;
        case 3:
          if(that.store.data.userIdentity > 6){
            that.getCityGroupList()
          };
          that.getDailyData();
          break;
        default:
          break;
      }
    }
  },

  setActivityApi(){
    if(this.data.activityType < 9){
      this.getActivityLists();
    }else if(this.data.activityType == 10){
      this.getFunListDetails();
    }else if(this.data.activityType == 11){
      this.getNursListDetails();
    }else{
      this.getOneToEightActivity();
      this.getWriteOff();
    }
  },

  //点击拉新明细
  clickPullDetail(res){
    this.setData({
      detailType: 'pullnew',
      nowBaName: res.detail.nickName,
      nowUserOpenid: res.detail.openid
    })
    this.data.pullDetailcurrpage = 1;
    this.getBAPullNewDetailed();
  },

  //门店拉新获取分页
  getMorePullnew(){
    if(!this.data.isLoaded || this.data.pullcurrpage >= this.data.pullAllpages){return}
    this.data.pullcurrpage++;
    this.getPullNewByPower();
  },

  //拉新明细获取分页
  getMorePullnewDetail(){
    if(!this.data.isLoaded || this.data.pullDetailcurrpage >= this.data.pullDetailAllpages){return}
    this.data.pullDetailcurrpage++;
    this.getBAPullNewDetailed();
  },

  //切换活动类型
  changeActivityType(e){
    let _actType = this.data.activityTypeList[e.detail.value].value;
    this.setData({
      activityTypeIndex: e.detail.value,
      activityType: _actType,
      nowDataType: 1,
      activityNameIndex: 0,
      startDate: '',
      endDate: '',
      activityDatas: [],
      actDetailDatas: [],
      activityNameList: [{value: '10a11b12v13qaz',label: '全部活动'}],
      actCurrpage: 1,
      actAllpages: 1,
      nowActNum: '',
      isLoaded: false,
    })
    this.setActivityApi();
  },

  //获取活动类型下活动列表【activityType：1--8，1抽奖，2集赞，3拉新，4排行榜，5问卷，6砍价，7拼团，8盲盒】
  getActivityLists(){
    let that = this;
    let odata = {
      openid: that.store.data.userInfo.openid,
      activityType: that.data.activityType,
      cycleTime: that.data.nowDataType
    }
    if(that.data.nowDataType == 2){odata.startTime = that.data.startDate + ' 00:00:00'; odata.endTime =  that.data.endDate + ' 23:59:59'}
    subapi.analysis.getActivityLists(odata).then(function(res){
      if(res.err == 0){
        that.setActivityList(res.data);
      }else{
        app.myShowToast(res.msg)
      }
    })
  },

  //获取活动类型下活动列表【activityType：10，游戏】
  getFunListDetails(){
    let that = this;
    let odata = {
      openid: that.store.data.userInfo.openid,
      activityType: that.data.activityType,
      cycleTime: that.data.nowDataType
    }
    if(that.data.nowDataType == 2){odata.startTime = that.data.startDate + ' 00:00:00'; odata.endTime =  that.data.endDate + ' 23:59:59'}
    subapi.analysis.getFunListDetails(odata).then(function(res){
      if(res.err == 0){
        that.setActivityList(res.data);
      }else{
        app.myShowToast(res.msg)
      }
    })
  },

  //获取活动类型下活动列表【activityType：11，护理预约】
  getNursListDetails(){
    let that = this;
    let odata = {
      openid: that.store.data.userInfo.openid,
      activityType: that.data.activityType,
      cycleTime: that.data.nowDataType
    }
    if(that.data.nowDataType == 2){odata.startTime = that.data.startDate + ' 00:00:00'; odata.endTime =  that.data.endDate + ' 23:59:59'}
    subapi.analysis.getNursListDetails(odata).then(function(res){
      if(res.err == 0){
        that.setActivityList(res.data);
      }else{
        app.myShowToast(res.msg)
      }
    })
  },

  //设置具体活动列表
  setActivityList(datas){
    let that = this;
    let arr = [{value: '10a11b12v13qaz',label: '全部活动'}];
    let arr2 = [];
    if(datas.list.length > 0){
      for(let i=0;i<datas.list.length;i++){
        arr.push({
          value: datas.list[i].id,
          label: datas.list[i].title || datas.list[i].nursingName || datas.list[i].gameTitle
        })
      }
    }
    arr2.push(arr[0].value);
    that.setData({
      activityNameList: arr,
      actIdList: arr2
    })
    that.getOneToEightActivity();
    that.getWriteOff();
  },

  //切换活动名称
  changeActivityName(e){
    let arr = [];
    let _index = parseInt(e.detail.value);
    arr.push(this.data.activityNameList[_index].value);
    this.setData({
      activityNameIndex: _index,
      actIdList: arr
    })
    this.getOneToEightActivity();
    this.getWriteOff();
  },

  //点击中台活动明细
  clickActivityDetail(res){
    this.setData({
      nowActNumType: res.detail.row.label.replace('活动',''),
      nowActNum: res.detail.row.value
    })
    this.data.actCurrpage = 1;
    this.data.actDetailType = res.detail.row.label;
    switch (res.detail.row.label) {
      case '活动参与人数':
        this.setActivityDetailData(1);
        break;
      case '活动参与人次':
      case '护理预约人数':
        this.setActivityDetailData(2);
        break;
      case '活动成功总人数':
        this.setActivityDetailData(3);
        break;
      default: 
        break;
    }
  },

  //填充活动明细数据
  setActivityDetailData(type){
    switch (type) {
      case 1:                                             //参与人数
        this.getActivityParticipateInPageList();
        break;
      case 2:                                             //参与人次、护理预约人数
        this.getActivityPersonTimePageList();
        break;
      case 3:                                              //成功总数
        this.getTotalSuccessPageList();
        break;
      default:
        break;
    }
    this.setData({
      detailType: 'activity'
    })
  },

  //点击核销数据明细
  clickWriteOffDetail(res){
    let _rows = res.detail.row;
    this.data.writeDetailType = res.detail.row.label;
    this.data.writeCurrpage = 1;
    switch (_rows.label) {
      case '核销总数':
        this.getTotalWriteOffDetailsPageList();
        break;
      case '待核销':
        this.getToBeWriteOffDetailsPageList();
        break;
      case '已核销':
        this.getWriteOffDetailsPageList();
        break;
      default:
        break;
    }
    this.setData({
      writeOffStatus: _rows.label,
      writeOffNum: _rows.value,
      writeDetailColums: [
        {
          key: 'goodsName',
          title: '商品',
          minWidth: 170,
          maxWidth: 150
        },{
          key: 'value',
          title: _rows.label == '核销总数' ? _rows.label : _rows.label + '总数',
          minWidth: 180,
          align: 'center'
        },{
          key: 'handle',
          title: '会员明细',
          minWidth: 180,
          align: 'right'
        }
      ],
      detailType: 'verfication',
      hideDetail: false
    })
  },

  //获取门店会员数
  getMemberByStoreId(){
    let that = this;
    let odata = {
      openid: that.store.data.openid,
      memberRange: that.data.rangeType
    };
    if(that.store.data.userIdentity <= 3){odata.storeId = that.store.data.userInfo.storeId}
    if(that.data.customType){odata.customType = that.data.customType}
    if(that.data.customValueList.length > 0){odata.customValueList = that.data.customValueList}
    subapi.analysis.getMemberByStoreId(odata).then(function(res){
      if(res.err == 0){
        that.setData({
          ['menberDatas[0]']: [
            {
              menberType: '门店小程序用户总和',
              value: that.numSlice(res.data.onlineFullMember) || 0
            },{
              menberType: '门店有消费记录的会员',
              value: that.numSlice(res.data.offlineFullMember) || 0,
              isHide: that.store.data.userInfo.channelType == '2' ? true : false
            }
          ],
          isLoaded: true
        })
      }else{
        app.myShowToast(res.msg);
      }
    })
  },

  //获取全部ba拉新数据
  getBaAllPullNew(){
    let that = this;
    let odata = {
      currpage: that.data.pullcurrpage,
      pagesize: that.data.pagesize,
      openid: that.store.data.openid,
      storeId:　that.store.data.userInfo.storeId
    }
    subapi.analysis.getBaAllPullNew(odata).then(function(res){
      if(res.err == 0){
        let arr = [];
        let _datas = res.data.list || [];
        if(_datas.length > 0){
          for(let i=0;i<_datas.length;i++){
            arr.push({
              nickName: _datas[i].nickName,
              openid: _datas[i].openid,
              value: that.numSlice(_datas[i].pullNewCount) || 0,
              handle: '明细'
            })
          }
        }
        that.setData({
          ['pullnewDatas['+(that.data.pullcurrpage-1)+']']: arr,
          isLoaded: true
        })
        that.data.pullAllpages = res.data.pages;
      }else{
        app.myShowToast(res.msg);
      }
    })
  },

  //根据权限获取拉新
  getPullNewByPower(){
    let that = this;
    let odata = {
      currpage: that.data.pullcurrpage,
      pagesize: that.data.pagesize,
      openid: that.store.data.openid,
      memberRange: that.data.rangeType,
    }
    if(that.data.customType){odata.customType = that.data.customType}
    if(that.data.customValueList.length > 0){odata.customValueList = that.data.customValueList}
    subapi.analysis.getPullNewByPower(odata).then(function(res){
      if(res.err == 0){
        that.setData({
          ['pullnewDatas['+(that.data.pullcurrpage-1)+']']: [{
            nickName: that.store.data.userIdentity > 6 ? (that.data.nowCustomValue || '全部代理商') : (that.data.nowCustomValue || '全部门店组'),
            value: res.data.pullNewCount,
            handle: ''
          }],
          isLoaded: true
        })
        that.data.pullAllpages = res.data.pages;
      }else{
        app.myShowToast(res.msg);
      }
    })
  },

  //获取ba拉新明细
  getBAPullNewDetailed(){
    let that = this;
    let odata = {
      currpage: that.data.pullDetailcurrpage,
      pagesize: that.data.pagesize,
      openid: that.data.nowUserOpenid,
      storeId: that.store.data.userInfo.storeId
    }
    if(that.data.pullDetailcurrpage == 1){
      that.setData({
        pullDetailDatas: []
      })
    }
    subapi.analysis.getBAPullNewDetailed(odata).then(function(res){
      if(res.err == 0){
        let arr = [];
        let _datas = res.data.list || [];
        if(_datas.length > 0){
          for(let j=0;j<_datas.length;j++){
            arr.push({
              nickName: _datas[j].name,
              mobile: _datas[j].phone,
              coins: _datas[j].onlineIntegral || 0,
              offlineVip: _datas[j].isOffline == '1' ? '是' : '否'
            })
          }
        }
        that.setData({
          nowPullnewNum: res.data.total,
          ['pullDetailDatas['+(that.data.pullDetailcurrpage-1)+']']: arr,
          hideDetail: false,
          isLoaded: true
        })
        that.data.pullDetailAllpages = res.data.pages;
      }else{
        app.myShowToast(res.msg);
      }
    })
  },

  //设置活动数据
  setActivityTable(datas){
    if(this.data.activityType == 2 || this.data.activityType == 3 || this.data.activityType == 5 || this.data.activityType == 6 || this.data.activityType == 7){
      this.setData({
        ['activityDatas[0]']: [
          {
            label: '活动参与人数',
            value: this.numSlice(datas.activityParticipateInCount) || 0,
            handle: '明细'
          },{
            label: '活动参与人次',
            value: this.numSlice(datas.activityParticipateInPersonTime) || 0,
            handle: '明细'
          },{
            label: '活动成功总人数',
            value: this.numSlice(datas.totalActivitySuccessCount) || 0,
            handle: '明细'
          }
        ]
      })
    }else if(this.data.activityType == 11){
      this.setData({
        ['activityDatas[0]']: [
          {
            label: '活动参与人数',
            value: this.numSlice(datas.activityParticipateInCount) || 0,
            handle: '明细'
          },{
            label: '活动参与人次',
            value: this.numSlice(datas.activityParticipateInPersonTime) || 0,
            handle: '明细'
          },{
            label: '护理预约人数',
            value: this.numSlice(datas.nursingAppointmentCount) || 0,
            handle: '明细'
          }
        ]
      })
    }else{
      this.setData({
        ['activityDatas[0]']: [
          {
            label: '活动参与人数',
            value: this.numSlice(datas.activityParticipateInCount) || 0,
            handle: '明细'
          },{
            label: '活动参与人次',
            value: this.numSlice(datas.activityParticipateInPersonTime) || 0,
            handle: '明细'
          }
        ]
      })
    }
    this.setData({
      isLoaded: true
    })
  },

  //获取中台活动数据【activityType：1--8，1抽奖，2集赞，3拉新，4排行榜，5问卷，6砍价，7拼团，8盲盒，9签到，10游戏，11护理预约，12小程序分享】
  getOneToEightActivity(){
    let that = this;
    let odata = {
      openid: that.store.data.openid,
      activityType: that.data.activityType,
      cycleTime: that.data.nowDataType,
      idList: that.data.actIdList
    };
    if(that.data.nowDataType == 2){odata.startTime = that.data.startDate + ' 00:00:00'; odata.endTime =  that.data.endDate + ' 23:59:59'}
    if(that.data.activityType == 9){
      subapi.analysis.getSignInActivity(odata).then(function(res){
        if(res.err == 0){
          that.setActivityTable(res.data);
        }else{
          app.myShowToast(res.msg);
        }
      })
    }else if(that.data.activityType == 10){
      subapi.analysis.getFunActivity(odata).then(function(res){
        if(res.err == 0){
          that.setActivityTable(res.data);
        }else{
          app.myShowToast(res.msg);
        }
      })
    }else if(that.data.activityType == 11){
      subapi.analysis.getNursActivity(odata).then(function(res){
        if(res.err == 0){
          that.setActivityTable(res.data);
        }else{
          app.myShowToast(res.msg);
        }
      })
    }else if(that.data.activityType == 12){
      subapi.analysis.getAppletShareActivity(odata).then(function(res){
        if(res.err == 0){
          that.setActivityTable(res.data);
        }else{
          app.myShowToast(res.msg);
        }
      })
    }else{
      subapi.analysis.getOneToEightActivity(odata).then(function(res){
        if(res.err == 0){
          that.setActivityTable(res.data);
        }else{
          app.myShowToast(res.msg);
        }
      })
    }
  },

  //设置活动明细数据
  setActivityJoinTable(datas){
    let _colums = [];
    let _datas = datas || [];
    let arr = [];
    if(_datas.length > 0){
      for(let i=0;i<_datas.length;i++){
        arr.push({
          nickName: _datas[i].nickName,
          mobile: _datas[i].phone,
          coins: _datas[i].integral || 0,
          offlineVip: _datas[i].isOfflineStore == '1' ? '是' : '否',
          joinNum: _datas[i].numberOfTimes,
          gift: _datas[i].activityGift == 2 ? '珍珠币' : '实物',
          orderTime: _datas[i].orderTime || '未获取'
        })
      }
    }
    switch (this.data.actDetailType) {
      case '活动参与人数':
        _colums = this.data.pullDetailColums;              //参与人数表头
        break;
      case '活动参与人次':                                  //参与人次表头
        _colums = [
          {
            key: 'nickName',
            title: '会员',
            mode: 'flex-1'
          },{
            key: 'joinNum',
            title: '参与次数',
            minWidth: 200,
            align: 'center'
          }
        ]
        break;
      case '活动成功总人数':                               //成功总数表头
        _colums = [
          {
            key: 'nickName',
            title: '会员',
            minWidth: 170,
            maxWidth: 170
          },{
            key: 'mobile',
            title: '手机号',
            minWidth: 200,
            align: 'center'
          },{
            key: 'gift',
            title: '活动奖品',
            minWidth: 160,
            align: 'center'
          }
        ]
        break;
      case '护理预约人数':                                    //护理预约表头
        _colums = [
          {
            key: 'nickName',
            title: '会员',
            maxWidth: 200,
          },{
            key: 'orderTime',
            title: '预约到店时间',
            minWidth: 200,
            align: 'center'
          }
        ]
        break;
    }
    this.setData({
      actDetailColums: _colums,
      ['actDetailDatas['+(this.data.actCurrpage-1)+']']: arr,
      isLoaded: true,
      hideDetail: false
    })
  },

  //活动参与人数明细【activityType：1--8，1抽奖，2集赞，3拉新，4排行榜，5问卷，6砍价，7拼团，8盲盒】
  getActivityParticipateInPageList(){
    let that = this;
    let odata = {
      currpage: that.data.actCurrpage,
      pagesize: that.data.pagesize,
      openid: that.store.data.openid,
      activityType: that.data.activityType,
      cycleTime: that.data.nowDataType,
      idList: that.data.actIdList
    };
    if(that.data.nowDataType == 2){odata.startTime = that.data.startDate + ' 00:00:00'; odata.endTime =  that.data.endDate + ' 23:59:59'}
    if(that.data.actCurrpage == 1){
      that.setData({
        actDetailDatas: []
      })
    }
    if(that.data.activityType == 9){                //【activityType：9，签到】
      subapi.analysis.getSignInParticipateInPageList(odata).then(function(res){
        if(res.err == 0){
          that.data.actAllpages = res.data.pages;
          that.setActivityJoinTable(res.data.list);
        }else{
          app.myShowToast(res.msg);
        }
      })
    }else if(that.data.activityType == 10){           //【 activityType：10，游戏】
      subapi.analysis.getFunParticipateInPageList(odata).then(function(res){
        if(res.err == 0){
          that.data.actAllpages = res.data.pages;
          that.setActivityJoinTable(res.data.list);
        }else{
          app.myShowToast(res.msg);
        }
      })
    }else if(that.data.activityType == 11){           //【 activityType：11，护理预约】
      subapi.analysis.getNursParticipateInPageList(odata).then(function(res){
        if(res.err == 0){
          that.data.actAllpages = res.data.pages;
          that.setActivityJoinTable(res.data.list);
        }else{
          app.myShowToast(res.msg);
        }
      })
    }else if(that.data.activityType == 12){           //【 activityType：12，小程序分享】
      subapi.analysis.getScanCodeParticipateInPageList(odata).then(function(res){
        if(res.err == 0){
          that.data.actAllpages = res.data.pages;
          that.setActivityJoinTable(res.data.list);
        }else{
          app.myShowToast(res.msg);
        }
      })
    }else{
      subapi.analysis.getActivityParticipateInPageList(odata).then(function(res){
        if(res.err == 0){
          that.data.actAllpages = res.data.pages;
          that.setActivityJoinTable(res.data.list);
        }else{
          app.myShowToast(res.msg);
        }
      })
    }
  },

  //活动明细分页
  getMoreActDetail(){
    if(!this.data.isLoaded || this.data.actCurrpage >= this.data.actAllpages){return}
    this.data.actCurrpage++;
    switch (this.data.actDetailType) {
      case '活动参与人数':
        this.getActivityParticipateInPageList();
        break;
      case '活动参与人次':
      case '护理预约人数':
        this.getActivityPersonTimePageList();
        break;
      case '活动成功总人数':
        this.getTotalSuccessPageList();
        break;
      default:
        break;
    }
  },

  //活动参与人人次明细【activityType：1--8，1抽奖，2集赞，3拉新，4排行榜，5问卷，6砍价，7拼团，8盲盒】
  getActivityPersonTimePageList(){
    let that = this;
    let odata = {
      currpage: that.data.actCurrpage,
      pagesize: that.data.pagesize,
      openid: that.store.data.openid,
      activityType: that.data.activityType,
      cycleTime: that.data.nowDataType,
      idList: that.data.actIdList
    };
    if(that.data.nowDataType == 2){odata.startTime = that.data.startDate + ' 00:00:00'; odata.endTime =  that.data.endDate + ' 23:59:59'}
    if(that.data.actCurrpage == 1){
      that.setData({
        actDetailDatas: []
      })
    }
    if(that.data.activityType == 9){                //【 activityType：9，签到】
      subapi.analysis.getSignInPersonTimePageList(odata).then(function(res){
        if(res.err == 0){
          that.data.actAllpages = res.data.pages;
          that.setActivityJoinTable(res.data.list);
        }else{
          app.myShowToast(res.msg);
        }
      })
    }else if(that.data.activityType == 10){         //【 activityType：10，游戏】
      subapi.analysis.getFunPersonTimePageList(odata).then(function(res){
        if(res.err == 0){
          that.data.actAllpages = res.data.pages;
          that.setActivityJoinTable(res.data.list);
        }else{
          app.myShowToast(res.msg);
        }
      })
    }else if(that.data.activityType == 11){         //【 activityType：11，护理预约】
      subapi.analysis.getNursPersonTimePageList(odata).then(function(res){
        if(res.err == 0){
          that.data.actAllpages = res.data.pages;
          that.setActivityJoinTable(res.data.list);
        }else{
          app.myShowToast(res.msg);
        }
      })
    }else if(that.data.activityType == 12){         //【 activityType：12，小程序分享】
      subapi.analysis.getScanCodePersonTimePageList(odata).then(function(res){
        if(res.err == 0){
          that.data.actAllpages = res.data.pages;
          that.setActivityJoinTable(res.data.list);
        }else{
          app.myShowToast(res.msg);
        }
      })
    }else{
      subapi.analysis.getActivityPersonTimePageList(odata).then(function(res){
        if(res.err == 0){
          that.data.actAllpages = res.data.pages;
          that.setActivityJoinTable(res.data.list);
        }else{
          app.myShowToast(res.msg);
        }
      })
    }
  },

  //活动成功总人数【activityType: 2集赞，3拉新，5问卷，6砍价，7拼团】
  getTotalSuccessPageList(){
    let that = this;
    let odata = {
      currpage: that.data.actCurrpage,
      pagesize: that.data.pagesize,
      openid: that.store.data.openid,
      activityType: that.data.activityType,
      cycleTime: that.data.nowDataType,
      idList: that.data.actIdList
    };
    if(that.data.nowDataType == 2){odata.startTime = that.data.startDate + ' 00:00:00'; odata.endTime =  that.data.endDate + ' 23:59:59'}
    if(that.data.actCurrpage == 1){
      that.setData({
        actDetailDatas: []
      })
    }
    subapi.analysis.getTotalSuccessPageList(odata).then(function(res){
      if(res.err == 0){
        that.data.actAllpages = res.data.pages;
        that.setActivityJoinTable(res.data.list);
      }else{
        app.myShowToast(res.msg);
      }
    })
  },

  //获取核销数据
  getWriteOff(){
    let that = this;
    let odata = {
      openid:　that.store.data.openid,
      storeRange: that.data.rangeType,
      activityType: that.data.activityType,
      cycleTime: that.data.nowDataType,
      idList: that.data.actIdList
    }
    if(that.data.nowDataType == 2){odata.startTime = that.data.startDate + ' 00:00:00'; odata.endTime =  that.data.endDate + ' 23:59:59'}
    if(that.store.data.userIdentity <= 3){odata.storeId = that.store.data.userInfo.storeId}
    if(that.data.customType){odata.customType = that.data.customType}
    if(that.data.customValueList.length > 0){odata.customValueList = that.data.customValueList}
    subapi.analysis.getWriteOff(odata).then(function(res){
      if(res.err == 0){
        that.setData({
          ['writeOffDatas[0]']: [
            {
              label: '核销总数',
              value: res.data.totalWriteOffs || 0,
              handle: '明细'
            },{
              label: '待核销',
              value: res.data.toBeWrittenOff || 0,
              handle: '明细'
            },{
              label: '已核销',
              value: res.data.writtenOff || 0,
              handle: '明细'
            }
          ],
          isLoaded: true
        })
      }else{
        app.myShowToast(res.msg)
      }
    })
  },

  //设置核销明细表格数据
  setWriteOffTable(datas){
    let _datas = datas || [];
    let arr = [];
    if(_datas.length > 0){
      for(let i=0;i<_datas.length;i++){
        arr.push({
          goodsName: _datas[i].goodsName,
          value: _datas[i].toBeWrittenOffCount,
          child: _datas[i].zhongTaiDetailedList,
          handle: '展开'
        })
      }
    }
    this.setData({
      ['writeDetailDatas['+(this.data.writeCurrpage-1)+']']: arr,
      isLoaded: true,
      hideDetail: false
    })
  },

  //获取核销总数明细
  getTotalWriteOffDetailsPageList(){
    let that = this;
    let odata = {
      currpage: that.data.writeCurrpage,
      pagesize: that.data.pagesize,
      openid: that.store.data.openid,
      fansStoreId: that.store.data.userInfo.storeId,
      activityType: that.data.activityType,
      cycleTime: that.data.nowDataType,
      idList: that.data.actIdList
    };
    if(that.data.nowDataType == 2){odata.startTime = that.data.startDate + ' 00:00:00'; odata.endTime =  that.data.endDate + ' 23:59:59'}
    if(that.data.writeCurrpage == 1){
      that.setData({
        writeDetailDatas: []
      })
    }
    if(that.data.activityType == 11){
      subapi.analysis.getNursTotalWriteOffDetailsPageList(odata).then(function(res){
        if(res.err == 0){
          that.data.writeAllpages = res.data.pages;
          that.setWriteOffTable(res.data.list);
        }else{
          app.myShowToast(res.msg);
        }
      })
    }else{
      subapi.analysis.getTotalWriteOffDetailsPageList(odata).then(function(res){
        if(res.err == 0){
          that.data.writeAllpages = res.data.pages;
          that.setWriteOffTable(res.data.list);
        }else{
          app.myShowToast(res.msg);
        }
      })
    }
  },

  //获取待核销明细
  getToBeWriteOffDetailsPageList(){
    let that = this;
    let odata = {
      currpage: that.data.writeCurrpage,
      pagesize: that.data.pagesize,
      openid: that.store.data.openid,
      fansStoreId: that.store.data.userInfo.storeId,
      status: 1,
      activityType: that.data.activityType,
      cycleTime: that.data.nowDataType,
      idList: that.data.actIdList
    };
    if(that.data.nowDataType == 2){odata.startTime = that.data.startDate + ' 00:00:00'; odata.endTime =  that.data.endDate + ' 23:59:59'}
    if(that.data.writeCurrpage == 1){
      that.setData({
        writeDetailDatas: []
      })
    }
    if(that.data.activityType == 11){
      subapi.analysis.getNursToBeWriteOffDetailsPageList(odata).then(function(res){
        if(res.err == 0){
          that.data.writeAllpages = res.data.pages;
          that.setWriteOffTable(res.data.list);
        }else{
          app.myShowToast(res.msg);
        }
      })
    }else{
      subapi.analysis.getToBeWriteOffDetailsPageList(odata).then(function(res){
        if(res.err == 0){
          that.data.writeAllpages = res.data.pages;
          that.setWriteOffTable(res.data.list);
        }else{
          app.myShowToast(res.msg);
        }
      })
    }
  },

  //获取已核销明细
  getWriteOffDetailsPageList(){
    let that = this;
    let odata = {
      currpage: that.data.writeCurrpage,
      pagesize: that.data.pagesize,
      openid: that.store.data.openid,
      fansStoreId: that.store.data.userInfo.storeId,
      status: 2,
      activityType: that.data.activityType,
      cycleTime: that.data.nowDataType,
      idList: that.data.actIdList
    };
    if(that.data.nowDataType == 2){odata.startTime = that.data.startDate + ' 00:00:00'; odata.endTime =  that.data.endDate + ' 23:59:59'}
    if(that.data.writeCurrpage == 1){
      that.setData({
        writeDetailDatas: []
      })
    }
    if(that.data.activityType == 11){
      subapi.analysis.getNursWriteOffDetailsPageList(odata).then(function(res){
        if(res.err == 0){
          that.data.writeAllpages = res.data.pages;
          that.setWriteOffTable(res.data.list);
        }else{
          app.myShowToast(res.msg);
        }
      })
    }else{
      subapi.analysis.getWriteOffDetailsPageList(odata).then(function(res){
        if(res.err == 0){
          that.data.writeAllpages = res.data.pages;
          that.setWriteOffTable(res.data.list);
        }else{
          app.myShowToast(res.msg);
        }
      })
    }
  },

  //获取更多核销明细
  getMoreWriteOffDetail(){
    if(!this.data.isLoaded || this.data.writeCurrpage >= this.data.writeAllpages){return}
    this.data.writeCurrpage++;
    this.setData({
      isLoaded: false
    })
    switch (this.data.writeDetailType) {
      case '核销总数':
        this.getTotalWriteOffDetailsPageList();
        break;
      case '待核销':
        this.getToBeWriteOffDetailsPageList();
        break;
      case '已核销':
        this.getWriteOffDetailsPageList();
        break;
      default:
        break;
    }
  },

  //获取日常销售自定义代理商
  getCityGroupList(){
    let that = this;
    let odata = {
      openid: that.store.data.openid
    }
    subapi.analysis.getCityGroupList(odata).then(function(res){
      if(res.err == 0){
        let arr = [{id: '10a11b12v13qaz',sortName: that.store.data.userIdentity > 6 ? '全部代理商' : '全部门店组'}];
        if(res.data.list.length > 0){
          for(let i=0;i<res.data.list.length;i++){
            arr.push({
              id: res.data.list[i].id,
              parentId: res.data.list[i].parentId,
              sortName: res.data.list[i].sortName
            })
          }
        }
        that.setData({
          agentList: arr
        })
      }else{
        app.myShowToast(res.msg);
      }
    })
  },

  //获取日常销售
  getDailyData(){
    let that = this;
    let odata = {
      openid: that.store.data.openid,
      agent: that.data.agent,
      cycleTime: that.data.nowDataType,
    }
    if(that.data.nowDataType == 2){odata.startTime = that.data.startDate + ' 00:00:00'; odata.endTime =  that.data.endDate + ' 23:59:59'}
    if(that.data.agent == 2){odata.agentCustomList = that.data.agentCustomList};
    subapi.analysis.getDailyData(odata).then(function(res){
      if(res.err == 0){
        that.setData({
          ['saleDatas[0]']: [
            {
              label: '线下门店数量',
              value: res.data.storeCount || 0,
              handle: res.data.storeCount > 0 ? '明细' : '',
              isHide: that.store.data.userIdentity == 3 ? false : true
            },{
              label: '线下销售单数',
              value: res.data.salesOrders || 0,
              handle: ''
            },{
              label: '线下订单总额',
              value: res.data.totalAmountOfOfflineOrders ? Number(res.data.totalAmountOfOfflineOrders).toFixed(2) : '0.00',
              handle: res.data.totalAmountOfOfflineOrders > 0 ? '明细' : ''
            },{
              label: '销售客单价',
              value: res.data.salesCustomerUnitPrice ? Number(res.data.salesCustomerUnitPrice).toFixed(2) : '0.00',
              handle: ''
            },{
              label: '新会员数量',
              value: res.data.newMemberNumber || 0,
              handle: ''
            },{
              label: '新会员客单价',
              value: res.data.newMemberCustomerUnitPrice ? Number(res.data.newMemberCustomerUnitPrice).toFixed(2) : '0.00',
              handle: ''
            },{
              label: '老会员数量',
              value: res.data.oldMemberNumber || 0,
              handle: ''
            },{
              label: '老会员客单价',
              value: res.data.oldMemberCustomerUnitPrice ? Number(res.data.oldMemberCustomerUnitPrice).toFixed(2) : '0.00',
              handle: ''
            },{
              label: '非会员数量',
              value: res.data.nonMemberNumber || 0,
              handle: ''
            },{
              label: '非会员客单价',
              value: res.data.nonMemberCustomerUnitPrice ? Number(res.data.nonMemberCustomerUnitPrice).toFixed(2) : '0.00',
              handle: ''
            },{
              label: '明星品销售金额',
              value: res.data.salesOfStarProducts ? Number(res.data.salesOfStarProducts).toFixed(2) : '0.00',
              handle: ''
            },{
              label: '新品销售金额',
              value: res.data.newProductSalesAmount ? Number(res.data.newProductSalesAmount).toFixed(2) : '0.00',
              handle: ''
            },{
              label: '在售系列金额占比',
              value: res.data.proportionOfSeriesAmount || '0.00%',
              handle: ''
            }
          ],
          isLoaded: true
        })
      }else{
        app.myShowToast(res.msg);
      }
    })
  },

  //点击日常核销明细
  clickSaleDetail(res){
    let _colums = [];
    switch (res.detail.row.label) {
      case '线下门店数量':
        _colums = [
          {
            key: 'storeName',
            title: '门店名称',
            minWidth: 180,
            maxWidth: 180,
          },{
            key: 'director',
            title: '负责人',
            minWidth: 150,
            maxWidth: 150,
            align: 'center'
          },{
            key: 'mobile',
            title: '电话',
            minWidth: 200,
            align: 'center'
          }
        ];
        this.getStoreNumPageList();
        break;
      case '线下订单总额':
        _colums = [
          {
            key: 'storeName',
            title: '门店名称',
            mode: 'flex-1'
          },{
            key: 'orderMoney',
            title: '订单总额',
            minWidth: 200,
            align: 'center'
          }
        ];
        this.getTotalAmountPageList();
        break;
      case '明星品及新品销售金额':
        _colums = [
          {
            key: 'goodsType',
            title: '商品类型',
            mode: 'flex-1'
          },{
            key: 'goodsName',
            title: '商品名',
            mode: 'flex-1'
          },{
            key: 'orderMoney',
            title: '订单总额',
            minWidth: 200,
            align: 'center'
          }
        ];
        break;
      case '在售系列金额占比':
        _colums = [
          {
            key: 'goodsName',
            title: '系列/产品名',
            mode: 'flex-1'
          },{
            key: 'orderMoney',
            title: '订单总额',
            minWidth: 200
          }
        ];
        break
      default:
        break;
    }
    this.setData({
      saleDetailType: res.detail.row.label,
      saleStoreNum: res.detail.row.value,
      saleDetailColums: _colums,
      detailType: 'sale',
      hideDetail: false
    })
  },

  //获取更多日常销售明细
  getMoreSaleDetail(){
    if(!this.data.isLoaded || this.data.saleDetailCurrpage >= this.data.saleDetailAllpages){return}
    this.data.saleDetailCurrpage++;
    switch (this.data.saleDetailType) {
      case '门店数量':
        this.getStoreNumPageList();
        break;
      case '线下订单总额':
        this.getTotalAmountPageList();
        break;
      case '明星品及新品销售金额':
        
        break;
      case '在售系列金额占比':

        break;
    }
  },

  //获取门店数量明细
  getStoreNumPageList(){
    let that = this;
    let odata = {
      currpage: that.data.saleDetailCurrpage,
      pagesize: that.data.pagesize,
      id: that.data.agentCustomList.length > 0 ? that.data.agentCustomList[0] : that.store.data.userInfo.storeId
    };
    subapi.analysis.getStoreNumPageList(odata).then(function(res){
      if(res.err == 0){
        let arr = [];
        that.data.saleDetailAllpages = res.data.pages;
        if(res.data.list.length > 0){
          for(let i=0;i<res.data.list.length;i++){
            arr.push({
              storeName: res.data.list[i].storeName,
              director: res.data.list[i].storeManager,
              mobile: res.data.list[i].phone
            })
          }
        }
        that.setData({
          ['saleDetailDatas['+(that.data.saleDetailCurrpage-1)+']']: arr,
          isLoaded: true
        })
      }else{
        app.myShowToast(res.msg);
      }
    })
  },

  //获取日常销售订单总金额明细
  getTotalAmountPageList(){
    let that = this;
    let odata = {
      currpage: that.data.saleDetailCurrpage,
      pagesize: that.data.pagesize,
      id: that.data.agentCustomList.length > 0 ? that.data.agentCustomList[0] : that.store.data.userInfo.storeId,
      cycleTime: that.data.nowDataType
    };
    if(that.data.nowDataType == 2){odata.startTime = that.data.startDate + ' 00:00:00'; odata.endTime =  that.data.endDate + ' 23:59:59'}
    subapi.analysis.getTotalAmountPageList(odata).then(function(res){
      if(res.err == 0){
        let arr = [];
        that.data.saleDetailAllpages = res.data.pages;
        if(res.data.list.length > 0){
          for(let i=0;i<res.data.list.length;i++){
            arr.push({
              storeName: res.data.list[i].storeName,
              orderMoney: res.data.list[i].totalAmountOfOfflineOrders ? Number(res.data.list[i].totalAmountOfOfflineOrders).toFixed(2) : '0.00'
            })
          }
        }
        that.setData({
          ['saleDetailDatas['+(that.data.saleDetailCurrpage-1)+']']: arr,
          isLoaded: true
        })
      }else{
        app.myShowToast(res.msg);
      }
    })
  },

  //获取自定义数据
  getCustomerStoreList(cb){
    let that = this;
    subapi.analysis.getCustomerStoreList({openid: that.store.data.openid}).then(function(res){
      if(res.err == 0){
        let arr = [{value: '10a11b12v13qaz',label: that.store.data.userIdentity > 6 ? '全部代理商' : '全部门店组'}];
        if(JSON.stringify(res.data) != '{}' && res.data.list.length > 0){
          for(let i=0;i<res.data.list.length;i++){
            arr.push({
              value: res.data.list[i].id,
              label: res.data.list[i].sortName || res.data.list[i].name,
            })
          }
        }
        that.setData({
          customerList: arr,
        })
        if(cb){cb()}
      }else{
        app.myShowToast(res.msg);
      }
    })
  },

 //自定义选择参数
 customChange(index){
  let arr = [];
  if(this.data.customerList[index].value == '1111'){
    this.setData({
      rangeType: 1,
      customType: '',
      customValueList: [],
    })
  }else{
    arr.push(this.data.customerList[index].value);
    this.setData({
      rangeType: 2,
      customType: this.store.data.userIdentity > 6 ? 1 : (this.store.data.userIdentity == 6 ? 2 : 3),
      customValueList: arr,
      nowCustomValue: this.data.customerList[index].label
    })
  }
 },

  //线上会员自定义选择
  bindMemberChange(e){
    this.customChange(e.detail.value);
    this.setData({
      nowMemberIdx: e.detail.value,
      nowStoreName: this.data.customerList[e.detail.value].label,
    })
    this.getMemberByStoreId();
  },

  //门店拉新自定义选择
  bindPullNewChange(e){
    this.customChange(e.detail.value);
    this.setData({
      nowPullNewIdx: e.detail.value,
      nowPullStoreName: this.data.customerList[e.detail.value].label,
    })
    this.getPullNewByPower();
  },

  //核销选择自定义
  bindWriteoffChange(e){
    this.customChange(e.detail.value);
    this.setData({
      nowWriteOffIndex: e.detail.value,
      nowWriteOffStore: this.data.customerList[e.detail.value].label,
    })
    this.getWriteOff();
  },

  //时间周期起始日期
  startDateChange(e){
    if(this.data.endDate && moment(this.data.endDate).valueOf() < moment(e.detail.value).valueOf()){
      app.myShowToast('起始时间必须小于结束时间');
      return
    }
    this.setData({
      startDate: e.detail.value,
      nowDataType: 2
    })
    this.getTimeRangeDates()
  },

  //时间周期结束日期
  endDateChange(e){
    if(!this.data.startDate){
      app.myShowToast('请先选择起始时间');
      return
    }
    if(moment(this.data.startDate).valueOf() >= moment(e.detail.value).valueOf()){
      app.myShowToast('结束时间必须大于起始时间');
      return
    }
    this.setData({
      endDate: e.detail.value,
      nowDataType: 2
    })
    this.getTimeRangeDates()
  },

  //切换时间范围重新获取数据
  getTimeRangeDates(){
    if(this.data.startDate && this.data.endDate){
      if(this.data.tabIdx == 2 && this.data.activityType && (this.data.nowDataType == 1 || (this.data.nowDataType == 2 && this.data.actIdList.length > 0))){
        this.setActivityApi();
      }else{
        this.getDailyData();
      }
    }
  },

  //点击今日或本月
  clickNowDate(){
    this.setData({
      nowDataType: 1,
      startDate: '',
      endDate: ''
    })
    if(this.data.tabIdx == 2){
      this.setActivityApi();
    }else{
      this.getDailyData();
    }
  },

  //日常销售选择代理商
  bindSaleChange(e){
    if(this.data.agentList[e.detail.value].id == '1111'){
      this.data.agent = 1;
      this.data.agentCustomList = [];
    }else{
      let arr = [];
      arr.push(this.data.agentList[e.detail.value].id);
      this.data.agent = 2;
      this.data.agentCustomList = arr;
    }
    this.setData({
      saleIndex: e.detail.value,
      nowSaleStore: this.data.agentList[e.detail.value].sortName,
    })
    this.getDailyData();
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow: function () {
    let that = this;
    app.checkLogin(function(){
      that.setData({
        myRole: that.store.data.siteResources.roles.find(function(item){return item.id == that.store.data.userInfo.shoppingGuide}).value + '级-' + that.store.data.siteResources.roles.find(function(item){return item.id == that.store.data.userInfo.shoppingGuide}).label,
        tabList: that.store.data.censusPower,
        tabIdx: that.store.data.censusPower[0].value
      })
      switch (that.data.tabIdx) {
        case 1:
          if(that.store.data.userIdentity > 3){
            that.getCustomerStoreList();
            that.getPullNewByPower();
          }else{
            that.getBaAllPullNew();
          }
          that.getMemberByStoreId();
          break;
        case 2:
          if(that.store.data.userIdentity > 3){
            that.getCustomerStoreList()
          }
          that.setActivityApi();
          break;
        case 3:
          if(that.store.data.userIdentity > 6){
            that.getCityGroupList()
          }
          taht.getDailyData();
          break;
      }
    })
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage: function () {

  }
})