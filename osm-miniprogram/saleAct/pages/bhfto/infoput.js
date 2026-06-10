import create from '../../../utils/create'
import store from '../../../store/index'
import mrzzapi from '../../../apimrzz/mrzzapi'
const app = getApp()

create.Page(store, {
  use: [
    'isVip',          //是否会员
    'isLogin',        //成功获取个人信息
    'userInfo',       //个人信息
    'openid',
    'isTapShare',

  ],

  /**
   * 页面的初始数据
   */
  data: {
    // image
    bgUrl: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhfto/infoput/bg.png',
    clearUrl: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhfto/infoput/clear.png',
    card1Url: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhfto/infoput/card1.png',
    card2Url: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhfto/infoput/card2.png',
    shanziUrl: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhfto/infoput/shanzi.png',
    bxt1Url: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhfto/infoput/bxt1.png',
    bxt2Url: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhfto/infoput/bxt2.png',
    phoneUrl: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhfto/infoput/phone.png',
    shareicon: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhfto/infoput/shareicon.png",

    // value
    pOrcText: '选择省份或城市进行查询',
    isFinshPCSelect: false,  // 是否完成省市选择
    isSetP: false,
    isSetC: false,
    pText: '选择省份',
    cText: '选择城市',
    columnsP: [],
    columnsPT: [],
    columnsC: [],
    columnsCT: [],
    gift1Pick:true,  // 小卡1
    gift2Pick:true,  // 小卡2 限定
    gift3Pick:true,  // 扇子
    gift4Pick:true,  // 冰箱贴1
    gift5Pick:true,  // 冰箱贴2
    giftText: '小卡、小卡（限）、扇子、冰箱贴①、冰箱贴②',

    // show
    showPOrCSelect: false,
    showPSelect: false,
    showCSelect: false,

    // button
    startQuery: false,


    // queryresult
    odata: {},
    subKey: false, // 防抖
    gift1Nums: 0, // 小卡1库存
    gift2Nums: 0, // 小卡2库存
    gift3Nums: 0, // 扇子库存
    gift4Nums: 0, // 冰箱贴1库存
    gift5Nums: 0, // 冰箱贴2库存
    cityList: [], // 涉及城市
    fidList: [], // 涉及省份


    // storePage
    storeIdList: [], // 涉及门店
    page: 1,
    limit:10,
    pages: 1,
    storeList: [],
    isLastPage: false,
    totalNums: 0,
    moreLoadText: '点击加载更多~',
  },


  // show-close
  // show p or c select
  showPOrCSelect() {
    let that = this;
    let odata = {
      type: "1",
    }
    console.log('api 开始获取省份数据')
    mrzzapi.bhfto.getPCSelectList(odata).then(res => {
      if (res.code == 200) {
        if (res.data.total == 0) {
          wx.showToast({
            title: '无活动省份',
            icon: 'none',
            duration: 2000
          })
        } else {
          let pList = res.data.list;
          let pArr = [];
          for (let i = 0; i < pList.length; i++) {
            pArr.push(pList[i].name);
          }
          that.setData({
            columnsP: pArr,
            columnsPT: res.data.list,
          }, () => {
            console.log('获取省份数据成功，显示省市选择弹窗')
            that.setData({
              showPOrCSelect: true,
            })
          })
        }
      } else {
        wx.showToast({
          title: '数据获取失败',
          icon: 'none',
          duration: 2000
        })
      }
    })
  },
  onClosePOrCSelect() {
    this.setData({
      showPOrCSelect: false,
    })
  },
  showPSelect() {
    console.log('showPSelect')
    this.setData({
      showPSelect: true,
    })
  },
  onClosePSelect() {
    this.setData({
      showPSelect: false,
    })
  },
  showCSelect() {
    let that = this;
    // 先检查是否选择了省份
    if (!that.data.isSetP) {
      wx.showToast({
        title: '请先选择省份',
        icon: 'none',
        duration: 2000
      })
      return;
    }
    // 计算f_id
    let f_id = '';
    for (let i = 0; i < that.data.columnsPT.length; i++) {
      if (that.data.columnsPT[i].name == that.data.pText) {
        f_id = that.data.columnsPT[i].id;
        break;
      }
    }
    let odata = {
      type: "2",
      f_id: f_id,
    }
    console.log('开始获取城市数据')
    mrzzapi.bhfto.getPCSelectList(odata).then(res => {
      if (res.code == 200) {
        if (res.data.total == 0) {
          wx.showToast({
            title: '该省份下无活动城市',
            icon: 'none',
            duration: 2000
          })
        } else {
          let cList = res.data.list;
          let cArr = [];
          for (let i = 0; i < cList.length; i++) {
            cArr.push(cList[i].name);
          }
          that.setData({
            columnsC: cArr,
            columnsCT: res.data.list,
          }, () => {
            console.log('获取城市数据成功，显示城市选择弹窗')
            that.setData({
              showCSelect: true,
            })
          })
        }
      } else {
        wx.showToast({
          title: '数据获取失败',
          icon: 'none',
          duration: 2000
        })
      }
    })
 
  },
  onCloseCSelect() {
    this.setData({
      showCSelect: false,
    })
  },
  pickGift(e){
    console.log(e)
    let id = e.currentTarget.dataset.id;
    if(id == '1'){
      this.setData({
        gift1Pick: !this.data.gift1Pick,
      })
    }
    if(id == '2'){
      this.setData({
        gift2Pick: !this.data.gift2Pick,
      })
    }
    if(id == '3'){
      this.setData({
        gift3Pick: !this.data.gift3Pick,
      })
    }
    if(id == '4'){
      this.setData({
        gift4Pick: !this.data.gift4Pick,
      })
    }
    if(id == '5'){
      this.setData({
        gift5Pick: !this.data.gift5Pick,
      })
    }

    let giftText = '';
    // 根据当前选择情况，拼接文案，要去重
    if(this.data.gift1Pick){
      giftText += '小卡、'
    }
    if(this.data.gift2Pick){
      giftText += '小卡（限）、'
    }
    if(this.data.gift3Pick){
      giftText += '扇子、'
    }
    if(this.data.gift4Pick){
      giftText += '冰箱贴①、'
    }
    if(this.data.gift5Pick){
      giftText += '冰箱贴②、'
    }
    // 去掉末尾的逗号
    if(giftText.length > 0){
      giftText = giftText.substring(0, giftText.length - 1);
    }
    this.setData({
      giftText: giftText,
    })
  },



  // value change
  onChangeP(event) {
    const { picker, value, index } = event.detail;
    console.log(`当前值：${value}, 当前索引：${index}`);
    this.setData({
      pText: value,
      isSetP: true,
      showPSelect: false,
    })
  },
  onChangeC(event) {
    const { picker, value, index } = event.detail;
    console.log(`当前值：${value}, 当前索引：${index}`);
    this.setData({
      cText: value,
      isSetC: true,
      showCSelect: false,
    })
  },
  clearP() {
    this.setData({
      pText: '选择省份',
      isSetP: false,
    })
    this.clearC()
  },
  clearC() {
    this.setData({
      cText: '选择城市',
      isSetC: false,
    })
  },
  clearPC() {
    this.setData({
      pText: '选择省份',
      cText: '选择城市',
      isSetP: false,
      isSetC: false,
      pOrcText: '选择省份或城市进行查询',
      isFinshPCSelect: false,
    })
    this.startQuery();
  },

  // button
  confirmPC() {
    if (this.data.isSetP) {
      if (this.data
        .isSetC) {
        this.setData({
          pOrcText: this.data.pText + '/' + this.data.cText,
          showPOrCSelect: false,
          isFinshPCSelect: true,
        })
      } else {
        this.setData({
          pOrcText: this.data.pText,
          showPOrCSelect: false,
          isFinshPCSelect: true,
        })
      }
    } else {
      wx.showToast({
        title: '请选择省份',
        icon: 'none',
        duration: 2000
      })
    }
  },

  startQuery(){
    let that = this 
    if(that.data.subKey){
      return;
    }
    that.setData({
      subKey: true,
    })

    let odate = {}
    // 省市
    if(that.data.isSetC){
      //有城市限定
      odate.type = '2'
      odate.type_relation_id = that.data.columnsCT[that.data.columnsC.indexOf(that.data.cText)].id
    }else{
      if(that.data.isSetP){
        // 有省份限定
        odate.type = '1'
        odate.type_relation_id = that.data.columnsPT[that.data.columnsP.indexOf(that.data.pText)].id
      }
    }
    // 礼物
    if(that.data.gift1Pick){
      odate.gift1 = '1'
    }else{
      odate.gift1 = '2'
    }
    if(that.data.gift2Pick){
      odate.gift2 = '1'
    }else{
      odate.gift2 = '2'
    }
    if(that.data.gift3Pick){
      odate.gift3 = '1'
    }else{
      odate.gift3 = '2'
    }
    if(that.data.gift4Pick){
      odate.gift4 = '1'
    }else{
      odate.gift4 = '2'
    }
    if(that.data.gift5Pick){
      odate.gift5 = '1'
    }else{
      odate.gift5 = '2'
    }
    


    console.log('开始查询')
    console.log(odate)

    mrzzapi.bhfto.queryInventoryAndStores(odate).then(res => {
      if (res.code == 200) {
        that.setData({
          gift1Nums: res.data.queryInventoryList.gift1,
          gift2Nums: res.data.queryInventoryList.gift2,
          gift3Nums: res.data.queryInventoryList.gift3,
          gift4Nums: res.data.queryInventoryList.gift4,
          gift5Nums: res.data.queryInventoryList.gift5,
          storeIdList: res.data.storeIdList,
          cityList: res.data.cityList,
          fidList: res.data.fidList,
          startQuery: true,
          odate: odate,
          pOrcTextTmp: that.data.pOrcText == '选择省份或城市进行查询' ? '  全国专柜' : that.data.pOrcText,

        }, () => {
          console.log('查询成功')
          that.setData({
            subKey: false,
          })

          that.setData({
            page: 1,
            pages: 1,
            storeList: [],
            isLastPage: false,

          }, () => {
          that.getStorePageList();
          })
        
        })  
      } else {
        wx.showToast({
          title: '数据获取失败',
          icon: 'none',
          duration: 2000
        })
        that.setData({
          subKey: false,
        })
      }
    })
  },

  getStorePageList() {
    console.log('开始获取门店列表')
    let that = this;

    if(that.data.storeIdList.length == 0){
      console.log('门店列表为空')
      that.setData({
        totalNums: 0,
        pages: 1,
        storeList: [],
        isLastPage: true,
        moreLoadText: '无相关数据',
      })
      return;
    }
    let odata = {
      page: that.data.page,
      limit: that.data.limit,
      idList: that.data.storeIdList,
    }
    mrzzapi.bhfto.getStorePageList(odata).then(res => {
      if (res.code == 200) {
        if (res.data.total == 0) {
          that.setData({
            totalNums: 0,
            pages: 1,
            storeList: [],
            isLastPage: true,
            moreLoadText: '无相关数据',
          })
        } else {
          let storeList = that.data.storeList;
          that.setData({
            totalNums: res.data.total,
            pages: res.data.pages,
            storeList: storeList.concat(res.data.list),
            pages: res.data.pages,
            isLastPage: res.data.page == res.data.pages ? true : false,
            moreLoadText: res.data.page == res.data.pages ? '已经到底了~' : '点击加载更多~',
          })
        }
      } else {
        wx.showToast({
          title: '数据获取失败',
          icon: 'none',
          duration: 2000
        })
      }
    })
  },

  getMoreStoreList() {
    let that = this;
    if (that.data.page < that.data.pages) {
      that.setData({
        page: that.data.page + 1,
      }, () => {
        that.getStorePageList();
      })
    }else{
      that.setData({
        isLastPage: true,
        moreLoadText: '已经到底了~',
      })
    }
  },

  callPhone(e) {
    let phone = e.currentTarget.dataset.phone
    wx.makePhoneCall({
      phoneNumber: phone
    })
  },

  copyText(e){
    // console.log(e)
    let text = e.currentTarget.dataset.address
    app.copyText(text)
    
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {
    app.checkLogin(function () {
      if (app.showDialog('百货2025年3月周边抽奖活动')) { return };
    });
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {
    let that = this;
    let _path = '/pages/home/index?redirectUrl=' + encodeURIComponent("/saleAct/pages/bhfto/infoput") + '&inviteOpenid=' + that.store.data.openid + (that.store.data.userInfo.storeId ? '&storeId=' + that.store.data.userInfo.storeId : '');
    let _title = '一期一会宠粉专柜查询';
    let _imageUrl = 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhfto/infoput/share.png';
    return {
      title: _title,
      path: _path,
      imageUrl: _imageUrl
    }
  }
})