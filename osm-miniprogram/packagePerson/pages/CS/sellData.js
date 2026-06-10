import create from '../../../utils/create'
import store from '../../../store/index'
import mrzzapi from '../../../apimrzz/mrzzapi'
import uCharts from '../../js/u-charts.min.js';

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
    storeName: '', // 门店名称
    guideInfo: [], // 导购信息
    baseUrl: 'mrzz.osmyxy.com',  // url请求base url mrzzgzh.osmyxy.com
    storeId: '', // 门店id
    cartsCountInfo: {}, // 数据统计详情
    cWidth: 750,
    cHeight: 500,
    pixelRatio: 2,
    fansTurn :0
  },

    // 获取导购姓名
    getGuideName() {
      let that = this;
      let _phone = that.store.data.userInfo.phone;
      wx.request({
        url: 'https://' + that.data.baseUrl + '/api/Diyorder/getClerkInfoByTelephone2/telephone/' + _phone,
        method: 'GET',
        header: {
          'content-type': 'application/json'
        },
        success(res) {
          if (res.data.code == 200) {
            // console.log(res.data.data.data.list)
            that.setData({
              storeName: that.store.data.userInfo.csStore,
              storeId: that.store.data.userInfo.storeId,
              guideInfo: res.data.data.data.list
            });
          }
        },
        fail(res) {
          wx.showToast({
            title: '网络异常或服务器异常，请稍后再试',
            icon: 'none',
            image: '',
            duration: 1500,
            mask: false
          });
        }
      });
    },

    // 获取数据统计详情
    getData() {
      let that = this
      let odata = {
        storeid: that.store.data.userInfo.storeId
      }
      mrzzapi.crm.getCartsCount(odata).then(res => {
        if(res.code == 200) {
          // console.log(res.data)
          // 获取转化百分比
          let fansTurn = (res.data.countCustomer/res.data.storeCountCustomer)*100
          // 转化百分比保留两位小数
          fansTurn = fansTurn.toFixed(2)
          that.setData({
            cartsCountInfo: res.data,
            fansTurn: fansTurn
          })
          that.getServerData(res.data.mouthTotalSuccess, res.data.mouthActualTotalSuccess, res.data.mouthArray);
        }
      })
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
    app.checkLogin(function () {
      if (app.showDialog('开单助手首页')) { return };
      that.getGuideName();
      that.getData();
      //这里的第一个 750 对应 css .charts 的 width
      const cWidth = 750 / 750 * wx.getSystemInfoSync().windowWidth;
      //这里的 500 对应 css .charts 的 height
      const cHeight = 500 / 750 * wx.getSystemInfoSync().windowWidth;
      const pixelRatio = wx.getSystemInfoSync().pixelRatio;
      that.setData({ cWidth, cHeight, pixelRatio });
      // that.getServerData();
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

  }
})