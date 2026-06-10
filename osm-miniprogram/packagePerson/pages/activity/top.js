import create from '../../../utils/create'
import store from '../../../store/index'
import mrzzapi from '../../../apimrzz/mrzzapi'
import subapi from '../../../api/subapi'
const app = getApp()

create.Page(store, {

  use: [
    'isVip',          //是否会员
    'isGuide',        //是否导购
    'userInfo'
  ],


  /**
   * 页面的初始数据
   */
  data: {
    colums:[],
    topThree: {},
    topTwo: {},
    topOne:{},
    isHaveOne: false,
    isHaveTwo: false,
    isHaveThree: false,
    total: 0,
    id : '',
    shareImage: '',                //分享图
    actTitle: '',                  //活动标题
    acInfo : {},                   //活动详情
    endAt:'',                      //最新更新时间
    endTime: '',                   //活动结束时间
    selfInfo: {},                  //自己的信息
    isLayer: false,                //是否显示弹层
    ruleText:'',
    isShowFooter: true,            //是否增加高度
    integralTopEnd : '',        //活动计算结束时间
  },
  checkHeight(event){
    let isShowFooter = this.data.isShowFooter
    if(isShowFooter){
      return
    }else{
      // 方向为向上，远离底部
      // console.log(event.detail.deltaY)
      if(event.detail.deltaY>0){
        this.setData({
          isShowFooter: true
        })
      }
    }
  },
  // 当滑动到最底部时触发
  addHeight() {
    let that = this
    // console.log('到底了')
    that.setData({
      isShowFooter: false
    })
  },
  
  showRule(){
    this.setData({
      isLayer: true
    })
  },
  //  获取排行榜详情
  getTopDetail() {
    let that = this;
    mrzzapi.fans.getActivityIntegralTop({ id: that.data.id }).then(function (result) {
      if (result.err != 0 || !result.data || !result.data.integralTopDtoList) return
      let len = result.data.integralTopDtoList.length
      that.getOpenidIndex(result.data.integralTopDtoList)
      let endAt = result.data.endAt  // 2023-09-27T14:50:08.306 或者 2023-09-27 14:50:08

      // T 转空格
      let endAtArr = endAt.split('T')
      if(endAtArr.length <= 1){
        endAtArr = endAt.split(' ')
      }
      let dataString = endAtArr[1]
      let dataStringArr = dataString.split('.')
      endAtArr[1] = dataStringArr[0]
      let computerTime = endAtArr[0] + ' ' + endAtArr[1]
      let acTime = computerTime
      let integralTopEnd = that.data.integralTopEnd
      if(integralTopEnd != ''){
        if(computerTime >= integralTopEnd){
          acTime = integralTopEnd
        }
      }
      let acTimeArr = acTime.split(' ')
      let acTimeArr2 = acTimeArr[1].split(':')
      acTimeArr[1] = acTimeArr2[0] + ':' + acTimeArr2[1]
      acTime = acTimeArr[0] + ' ' + acTimeArr[1]
      if(len>3){
        let topTreeList  = result.data.integralTopDtoList.slice(0,3)
        let topOne = topTreeList[0]
        let topTwo = topTreeList[1]
        let topThree = topTreeList[2]
        result.data.integralTopDtoList = result.data.integralTopDtoList.slice(3)
        result.data.integralTopDtoList.forEach((item, index) => {
          item.index = index + 4
        })
        that.setData({
          colums: result.data.integralTopDtoList,
          topThree: topThree,
          topTwo: topTwo,
          topOne: topOne,
          isHaveOne: true,
          isHaveTwo: true,
          isHaveThree: true,
          total: len,
          endAt: acTime
        })
      }else{
        let isHaveOne = false
        let isHaveTwo = false
        let isHaveThree = false
        if(len==1){
          isHaveOne = true
        }
        if(len==2){
          isHaveOne = true
          isHaveTwo = true
        }
        if(len==3){
          isHaveOne = true
          isHaveTwo = true
          isHaveThree = true
        }
        let topTreeList  = result.data.integralTopDtoList
        let topOne = topTreeList[0]
        let topTwo = topTreeList[1]
        let topThree = topTreeList[2]
        that.setData({
          topOne: topOne,
          topTwo: topTwo,
          topThree: topThree,
          isHaveOne: isHaveOne,
          isHaveTwo: isHaveTwo,
          isHaveThree: isHaveThree,
          total: len,
          endAt: acTime
        })
      }
    })
  },

  // 获取活动详情
  getActDetail() {
    let that = this;
    subapi.activitys.getActDetail({ id: that.data.id }).then(function (res) {
      if (res.err == 0) {
        if (res.data) {
          let _cont = res.data.activityRule.replace(/\<p>/gi, '<p class="p-txt">');
          that.setData({
            acInfo: res.data,
            ruleTexts: _cont || '',
            shareImage: res.data.shareImage || that.store.siteResources.shareImg,
            endTime: res.data.endTime,
            integralTopEnd: res.data.integralTopEnd
          })
          // if (app.checkJoinAct(res.data, 1, 1)) { that.data.noCanJoin = true };
          // app.checkCustomer(res.data);
          // that.data.shareImage = res.data.shareImage || that.store.siteResources.shareImg;
          // if (app.showIconMask(res.data)) {
          //   that.setData({
          //     showIconMask: true
          //   })
          // }
          // if (app.checkTime(res.data)) { return }           //判断下线、开始、结束
        }
      } else {
        app.myShowToast(res.msg);
      }
    })
  },

  // 使用当前登录的openid，匹配数组中的openid，返回index
  getOpenidIndex(arr) {
    let that = this
    // let openid = wx.getStorageSync('openid')
    let openid = that.store.data.userInfo.openid
    let index = arr.findIndex(item => item.openid == openid)
    if(index == -1){      
      that.setData({
        selfInfo: {
          index: -1,
          openid: openid,
          nickName: wx.getStorageSync('nickName'),
          avatarUrl: wx.getStorageSync('avatarUrl'),
        }
      })
    }else{
      let selfInfo = arr[index]
      selfInfo.index = index + 1
      that.setData({
        selfInfo: selfInfo
      })
    }
    // return index
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    let that = this
    if(options && options.id) {
      that.setData({
        id: options.id
      })
 
    }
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
    let that = this;
    app.checkLogin(function () {
      that.getTopDetail();
      that.getActDetail();
    });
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
    var _path = '/pages/home/index?redirectUrl=' + encodeURIComponent("/packagePerson/pages/activity/top") + '&id=' + that.data.id + '&inviteOpenid=' + that.store.data.openid + (that.store.data.userInfo.storeId ? '&storeId=' + that.store.data.userInfo.storeId : '');
    return {
      title: that.data.acInfo.title,
      path: _path,
      imageUrl: that.data.shareImage || that.store.data.siteResources.shareImg
    }
  }
})