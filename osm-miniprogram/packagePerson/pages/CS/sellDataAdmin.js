import create from '../../../utils/create'
import store from '../../../store/index'
import mrzzapi from '../../../apimrzz/mrzzapi'
const moment = require('../../../utils/moment.min.js');
const app = getApp()
create.Page(store, {

  use: [
    'isGuide',        //是否导购
  ],

  /**
   * 页面的初始数据
   */
  data: {
    moreIcon:'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/bb6fd0c7-1976-417f-accd-43983543b4b9.png',
    pickerIcon:'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/d31359f8-9907-4a56-a13f-39d23f62e024.png',
    upIcon:'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/8d887853-a73a-409f-91bc-cb90e8b635b1.png',
    downIcon:'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/286acf15-fc62-477a-8bcb-4196077055b9.png',
    timeActions:[
      {
        name:'今日'
      },
      {
        name:'本周'
      },
      {
        name:'本月'
      },
      {
        name:'本年'
      },
      {
        name:'最近7天'
      },
      {
        name:'最近30天'
      },
      {
        name:'最近90天'
      },
    ],
    showTimePicker:false,
    startTime:'',
    endTime:'',
    timeText:'今日',
    sellDataList:[],
    checked: false,
    currentTimeType:'',
    currentDate: new Date().getTime(),
    showCustomTimePicker:false,
  },

  // base 选择时间
  chooseTime(event){
    let that = this;
    let timetype = event.currentTarget.dataset.timetype;
    that.setData({
      currentTimeType:timetype,
      showCustomTimePicker:true
    });
  },

  // base 关闭时间选择
  onCloseCustomTimePicker(){
    let that = this;
    that.setData({
      showCustomTimePicker:false
    });
  },
  
  onInput(event) {
    this.setData({
      currentDate: event.detail,
    });
  },

  onConfirmCustomTimePicker() {
    let that = this;
    let currentTimeType = that.data.currentTimeType;
    let currentDate = that.data.currentDate;

    if(currentTimeType == 'start'){
      let startTime = currentDate
      // startTime   xxxx-xx-xx xx:xx:xx
      startTime = moment(startTime).format('YYYY-MM-DD HH:mm:ss');
      that.setData({
        startTime:startTime,
        showCustomTimePicker:false
      });
    }else{
      let endTime = currentDate
      endTime = moment(endTime).format('YYYY-MM-DD HH:mm:ss');
      that.setData({
        endTime:endTime,
        showCustomTimePicker:false
      });
    }
  },

  // base 更换滑块状态
  onChangeSwitch(event){
    let that = this;
    that.setData({
      checked: event.detail
    });
  },

  // init 初始化开始时间和结束时间
  initTime(){
    let that      = this;
    // startTime  今天0点0分0秒     xxxx-xx-xx 00:00:00
    // endTime    今天23点59分59秒  xxxx-xx-xx 23:59:59
    let startTime = moment().startOf('day').format('YYYY-MM-DD HH:mm:ss');
    let endTime   = moment().endOf('day').format('YYYY-MM-DD HH:mm:ss');
    that.setData({
      startTime:startTime,
      endTime:endTime
    });
    that.getData();
  },

  // base 展示时间选择器
  onShowTimePicker(){
    let that = this;
    that.setData({
      showTimePicker:true
    });
  },

  // base 选择时间
  onSelectTimePicker(event){
    let that = this;
    let startTime = '';
    let endTime   = '';
    if(event.detail.name == '今日'){
      startTime = moment().startOf('day').format('YYYY-MM-DD HH:mm:ss');
      endTime   = moment().endOf('day').format('YYYY-MM-DD HH:mm:ss');
    }else if(event.detail.name == '本周'){
      startTime = moment().startOf('week').format('YYYY-MM-DD HH:mm:ss'); 
      startTime = moment(startTime).add(1,'days').format('YYYY-MM-DD HH:mm:ss');
      endTime   = moment().endOf('week').format('YYYY-MM-DD HH:mm:ss');
    }else if(event.detail.name == '本月'){
      startTime = moment().startOf('month').format('YYYY-MM-DD HH:mm:ss');
      endTime   = moment().endOf('month').format('YYYY-MM-DD HH:mm:ss');
    }else if(event.detail.name == '本年'){
      startTime = moment().startOf('year').format('YYYY-MM-DD HH:mm:ss');
      endTime   = moment().endOf('year').format('YYYY-MM-DD HH:mm:ss');
    }else if(event.detail.name == '最近7天'){
      startTime = moment().subtract(7,'days').format('YYYY-MM-DD HH:mm:ss'); 
      startTime = moment(startTime).add(1,'days').format('YYYY-MM-DD HH:mm:ss');
      // 时分秒需要为0 
      startTime = moment(startTime).startOf('day').format('YYYY-MM-DD HH:mm:ss');
      endTime   = moment().endOf('day').format('YYYY-MM-DD HH:mm:ss');
    }else if(event.detail.name == '最近30天'){
      startTime = moment().subtract(30,'days').format('YYYY-MM-DD HH:mm:ss');
      startTime = moment(startTime).add(1,'days').format('YYYY-MM-DD HH:mm:ss');
      // 时分秒需要为0 
      startTime = moment(startTime).startOf('day').format('YYYY-MM-DD HH:mm:ss');
      endTime   = moment().endOf('day').format('YYYY-MM-DD HH:mm:ss');
    }else if(event.detail.name == '最近90天'){
      startTime = moment().subtract(90,'days').format('YYYY-MM-DD HH:mm:ss');
      startTime = moment(startTime).add(1,'days').format('YYYY-MM-DD HH:mm:ss');
      // 时分秒需要为0 
      startTime = moment(startTime).startOf('day').format('YYYY-MM-DD HH:mm:ss');
      endTime   = moment().endOf('day').format('YYYY-MM-DD HH:mm:ss');
    }else{
      startTime = moment().startOf('day').format('YYYY-MM-DD HH:mm:ss');
      endTime   = moment().endOf('day').format('YYYY-MM-DD HH:mm:ss');  
    }
    that.setData({
      showTimePicker:false,
      startTime:startTime,
      endTime:endTime,
      timeText:event.detail.name
    });
    that.getData();
  },

  // base 关闭时间选择器
  onCloseTimePicker(){
    let that = this;
    that.setData({
      showTimePicker:false
    });
  },

  // 获取数据统计详情
  getData() {
    let that = this
    let odata = {
      start: that.data.startTime,
      end: that.data.endTime
    }
    mrzzapi.crm.getSalesDataAll(odata).then(res => {
      if(res.code == 200) {
        that.setData({
          sellDataList: res.data
        })
      }
    })
  },

  // 查看门店详情
  storeDetail(event){
    // console.log(event.currentTarget.dataset.storeid)
    wx.navigateTo({
      url: '/packagePerson/pages/CS/sellDataAdminDetail?storeId=' + event.currentTarget.dataset.storeid,
    })
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {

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
    that.initTime();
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

  }
})