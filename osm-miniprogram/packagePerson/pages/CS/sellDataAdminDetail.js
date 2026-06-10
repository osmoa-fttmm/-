import create from '../../../utils/create'
import store from '../../../store/index'
import mrzzapi from '../../../apimrzz/mrzzapi'
import uCharts from '../../js/u-charts.min.js';
const moment = require('../../../utils/moment.min.js');
const app = getApp()
var uChartsInstance = {};
create.Page(store, {

  use: [
    'isGuide',        //是否导购
  ],

  /**
   * 页面的初始数据
   */
  data: {
    cWidth: 750,
    cHeight: 500,
    pixelRatio: 2,
    storeid : '',
    showTimePicker:false,
    startTime:'',
    endTime:'',
    timeText:'今日',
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
    sellData:{}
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

  getServerData(data1,data2,data3) {
    //模拟从服务器获取数据时的延时
    setTimeout(() => {
      //模拟服务器返回数据，如果数据格式和标准格式不同，需自行按下面的格式拼接
      let res = {
            categories: data3,
            series: [
              {
                name: "应收金额",
                lineType: "dash",
                data: data1
              },
              {
                name: "实收金额",
                data: data2
              },
            ]
          };
      this.drawCharts('jOpQNVcNhPQvcBEKYSjCGUyNqRVoaqMJ', res);
    }, 500);
  },

  drawCharts(id,data){
    const query = wx.createSelectorQuery().in(this);
    query.select('#' + id).fields({ node: true, size: true }).exec(res => {
      if (res[0]) {
        const canvas = res[0].node;
        const ctx = canvas.getContext('2d');
        canvas.width = res[0].width * this.data.pixelRatio;
        canvas.height = res[0].height * this.data.pixelRatio;
        uChartsInstance[id] = new uCharts({
            type: "line",
            context: ctx,
            width: this.data.cWidth * this.data.pixelRatio,
            height: this.data.cHeight * this.data.pixelRatio,
            categories: data.categories,
            series: data.series,
            pixelRatio: this.data.pixelRatio,
            animation: true,
            background: "#FFFFFF",
            color: ["#1890FF","#91CB74","#FAC858","#EE6666","#73C0DE","#3CA272","#FC8452","#9A60B4","#ea7ccc"],
            padding: [15,10,0,15],
            enableScroll: false,
            legend: {},
            xAxis: {
              disableGrid: true
            },
            yAxis: {
              gridType: "dash",
              dashLength: 2
            },
            extra: {
              line: {
                type: "curve",
                width: 2,
                activeType: "hollow"
              }
            }
          });
      }else{
        console.error("[uCharts]: 未获取到 context");
      }
    });
  },

  tap(e){
    uChartsInstance[e.target.id].touchLegend(e);
    uChartsInstance[e.target.id].showToolTip(e);
  },

    // 获取数据统计详情
    getData() {
      let that = this
      // console.log(that.data.storeid)
      let odata = {
        storeid: that.data.storeid,
        start: that.data.startTime,
        end: that.data.endTime
      }
      mrzzapi.crm.getSalesDataByStore(odata).then(res => {
        if(res.code == 200) {
          that.setData({
            sellData: res.data
          })
          // console.log(res.data)
          that.getServerData(res.data.mouthTotalSuccess,res.data.mouthActualTotalSuccess,res.data.mouthArray)
              // 设置navigationBarTitleText
          wx.setNavigationBarTitle({
            title: res.data.storeName
          })
        }
      })
    },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    let that = this
    let storeid = options.storeId
    // console.log(options)

    that.setData({
      storeid : storeid
    })
    // console.log('传入的storeid')
    // console.log(that.data.storeid)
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
    let that = this
    //这里的第一个 750 对应 css .charts 的 width
    const cWidth = 694 / 750 * wx.getSystemInfoSync().windowWidth;
    //这里的 500 对应 css .charts 的 height
    const cHeight = 500 / 750 * wx.getSystemInfoSync().windowWidth;
    const pixelRatio = wx.getSystemInfoSync().pixelRatio;
    that.setData({ cWidth, cHeight, pixelRatio });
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