import create from '../../utils/create'
import store from '../../store/index'
import subapi from '../../api/subapi'
import mrzzapi from '../../apimrzz/mrzzapi'
const moment = require('../../utils/moment.min.js')

//获取应用实例
const app = getApp()

// [2026-05-02] 本地映射 override：远程 configData.json 中 24="点赞" 是历史误标
//   实际语义：24=惊喜奖励（INTEGRAL_EASTER_EGGS / 彩蛋），45=话题点赞（PHP 新增枚举）
//   优先级：本地 override > 远程 siteResources.integralTypes
const INTEGRAL_TYPE_NAME_OVERRIDE = {
  24: '惊喜奖励',
  45: '话题点赞',
}
function resolveIntegralTypeName(typeRaw, remoteList) {
  if (typeRaw === undefined || typeRaw === null || typeRaw === '') return ''
  const t = Number(typeRaw)
  if (INTEGRAL_TYPE_NAME_OVERRIDE[t]) return INTEGRAL_TYPE_NAME_OVERRIDE[t]
  const list = Array.isArray(remoteList) ? remoteList : []
  const m = list.find(function (item) { return item.id == t })
  return m ? m.name : ''
}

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
    currpage: 1,
    pagesize: 20,
    allpages: 1,
    lists: [],
    isLoaded: false,        //加载完毕
    showMore: false,        //显示底部加载提示
    noMore: false,          //没有更多
    pageTitle: '珍珠币明细',
    iconStore: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9IiM0ODQ4NEEiIHN0cm9rZS13aWR0aD0iMS4yIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Im0yIDcgNC40MS00LjQxQTIgMiAwIDAgMSA3LjgzIDJoOC4zNGEyIDIgMCAwIDEgMS40Mi41OUwyMiA3Ii8+PHBhdGggZD0iTTQgMTJ2OGEyIDIgMCAwIDAgMiAyaDEyYTIgMiAwIDAgMCAyLTJ2LTgiLz48cGF0aCBkPSJNMTUgMjJ2LTRhMiAyIDAgMCAwLTItMmgtMmEyIDIgMCAwIDAtMiAydjQiLz48cGF0aCBkPSJNMiA3aDIwIi8+PHBhdGggZD0iTTIyIDdhNSA1IDAgMCAxLTUgNSA1IDUgMCAwIDEtNS01IDUgNSAwIDAgMS01IDUgNSA1IDAgMCAxLTUtNSIvPjwvc3ZnPg==',
    scrollTopNum: '',
    dateList: [],           //月份数组
  },
  //回顶部
  goScrollTop() {
    this.setData({
      scrollTopNum: 0
    })
  },

  //获取珍珠币明细
  getIntegralDetail(){
    let that = this;
    let odata = {
      userId: that.store.data.openid,
      currpage: that.data.currpage,
      pagesize: that.data.pagesize
    }
    wx.showLoading({
      title: '加载中',
    })
    // getIntegralDetails
    // subapi.integral.getIntegralDetail(odata).then(function(res){
    mrzzapi.fans.getIntegralDetails(odata).then(function(res){
      if(res.err == 0){
        console.log(res);
        that.data.allpages = res.data.pages;
        let _list = res.data.list;
        let dates = [];
        let arr = {};
        if (_list.length>0){
          for (let i = 0; i < _list.length; i++) {
            if (dates.indexOf(moment(_list[i].create_time).format('YYYY年MM月')) == -1){
              dates.push(moment(_list[i].create_time).format('YYYY年MM月'));
              arr[moment(_list[i].create_time).format('YYYY年MM月')] = {};
              arr[moment(_list[i].create_time).format('YYYY年MM月')].data = [];
            }
            arr[moment(_list[i].create_time).format('YYYY年MM月')].data.push({
              id: _list[i].id,
              title: resolveIntegralTypeName(_list[i].integral_type, that.store.data.siteResources && that.store.data.siteResources.integralTypes),
              time: moment(_list[i].create_time).format('YYYY-MM-DD HH:mm'),
              integralProperty: _list[i].integral_property,
              score: _list[i].score,
              remark: _list[i].remark ? _list[i].remark : '',
            })
          }
          for(let key in arr){
            if(that.data.dateList.includes(key)){
              arr[key].isHide = true
            }
          }
          that.data.dateList = [...new Set(that.data.dateList.concat(dates))];
          let isShowExpired = false
          if(res.data.expiredCredits.expiredCredits>0){
            isShowExpired = true
          }
          that.setData({
            ['lists['+(that.data.currpage-1)+']']: arr,
            isLoaded: true,
          })
        }
      }else{
        app.myShowToast(res.msg);
      }
      wx.hideLoading();
    })
  },

  //分页加载更多
  getMore(){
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
      })
      this.data.currpage++;
      this.getIntegralDetail();
    }
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    let that = this;
    app.checkLogin(function(){
      that.getIntegralDetail();
    })
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage: function () {

  }
})