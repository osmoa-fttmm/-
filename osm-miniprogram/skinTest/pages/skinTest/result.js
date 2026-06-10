import create from '../../../utils/create'
import store from '../../../store/index'
import subapi from '../../../api/subapi'
import mrzzapi from '../../../apimrzz/mrzzapi'
import uCharts from '../../js/u-charts.min.js';
var wxParse = require('../../../wxParse/wxParse.js');
var uChartsInstance = {};
//获取应用实例
const app = getApp()

create.Page(store, {
  use: [],
  /**
   * 页面的初始数据
   */
  data: {
    id: '',
    cWidth: 750,
    cHeight: 500,
    active: 0,
    isfrom: '',
    skinAge: 0,
    skinType: '',
    skinColor: '',
    skinTestAnalyseResultList: [],
    skinTestTypeResultList: [],
    skinTestProductResultList: [],
    lastScore: 0,
    skinTestProductResultList: [],
    VerticalNavTop: 0,
    load: true,
    scrollList: [],
    isFirst: false,
    priceInfo:{}
  },
  closeLayer() {
    let that = this;
    that.setData({
      isFirst: false
    })
  },

  // 获取肌肤测试完成奖励及是否已领取
  getConfigAndIsGet() {
    let that = this;
    let odata = {
      openid : that.store.data.userInfo.openid,
    }
    mrzzapi.skintest.getConfigAndIsGet(odata).then(res => {
      if (res.code == 200) {
        let rs = res.data;
        that.setData({
          priceInfo: rs
        })
      }else{
        that.setData({
          isFirst: false
        })
      }
    })
  },

  VerticalMain(e) {
    const query = wx.createSelectorQuery()

    // 计算#main-1、#main-2、#main-3节点的高度，当滑动到某个节点时，active对应的值就是某个节点的id
    query.select('#main-1').boundingClientRect()
    query.select('#main-2').boundingClientRect()
    query.select('#main-3').boundingClientRect()
  
    query.exec((res) => {
      
      let listHeight = [];
      listHeight.push(res[0].height);
      listHeight.push(res[1].height);
      listHeight.push(res[2].height);
      let scrollHeight = 0;
      let scrollList = [];
      listHeight.forEach((item, index) => {
        scrollHeight = scrollHeight + item;
        scrollList.push(scrollHeight);
      })
      this.setData({
        scrollList: scrollList
      })
    })
    let scrollTop = e.detail.scrollTop;
    let scrollList = this.data.scrollList;
    let active = 0;
    if (scrollTop >= 0 && scrollTop < scrollList[0]) {
      active = 0;
    } else if (scrollTop >= scrollList[0] && scrollTop < scrollList[1]) {
      active = 1;
    } else if (scrollTop >= scrollList[1] && scrollTop < scrollList[2]) {
      active = 2;
    }
    this.setData({
      active: active
    })

  },

  next() {
    // let that = this;
    // that 不渲染
    let active = this.data.active + 1;
    console.log(active)
    if (active == 1 || active == 2) {
      this.setData({
        active: active
      })

    }
  },
  // wx-request
  getResult() {
    let that = this;
    let odata = {
      resultId: that.data.id
    }
    subapi.skintest.getDetail(odata).then(function (res) {
      if (res.err == 0) {

        let rs = res.data
        let skinAge = rs.skinTestSkinResult.skinAge;
        let skinType = rs.skinTestSkinResult.skinType;
        let skinColor = rs.skinTestSkinResult.skinColor;
        let skinTestAnalyseResultList = rs.skinTestAnalyseResultList;
        let newSkinTestAnalyseResultList = [];
        let len = skinTestAnalyseResultList.length;
        skinTestAnalyseResultList.forEach((item, index) => {
          let _cont1 = item.problemAnalyse.replace(/\<p/gi, '<p class="p-txt"').replace(/\<img/gi, '<img class="p-img"');
          let _cont2 = item.nursingAdvice.replace(/\<p/gi, '<p class="p-txt"').replace(/\<img/gi, '<img class="p-img"');
          let name1 = 'contentOne'+index;
          let name2 = 'contentTwo'+index;
          wxParse.wxParse(name1, 'html', _cont1, that, 15);
          wxParse.wxParse(name2, 'html', _cont2, that, 15);


          newSkinTestAnalyseResultList.push({
            cleanTopTitleName: item.topTitleName.replace('分析', ""),
            topTitleName: item.topTitleName,
            titleName: item.titleName,
            nursingAdvice: item.nursingAdvice,
          })
          if(index === len -1 ){
            wxParse.wxParseTemArray("contentArr1", 'contentOne', len, that)
            wxParse.wxParseTemArray("contentArr2", 'contentTwo', len, that)
          }
          // problemAnalyse: item.problemAnalyse,
          // nursingAdvice: item.nursingAdvice,
        })
        // console.log(wxParse)

        let skinTestTypeResultList = rs.skinTestTypeResultList;
        let newSkinTestTypeResultList = [];
        let newSkinTestTypeResultListScore = [];
        let lastScore = 0;
        let laseTopScore = 0;
        let finalScore = 0;
        skinTestTypeResultList.forEach((item, index) => {
          if (item.name != '总分') {
            newSkinTestTypeResultList.push({
              skinTypeName: item.name
            })
            newSkinTestTypeResultListScore.push({
              skinTypeScore: item.score,
              skinTypeTopScore: item.topScore
            })
            laseTopScore = item.topScore + laseTopScore;
            lastScore = item.score + lastScore;
          }

        })

        finalScore = Math.round(lastScore / laseTopScore * 100);
        let skinTestProductResultList = rs.skinTestProductResultList;
        let newSkinTestProductResultList = [];
        skinTestProductResultList.forEach((item, index) => {
          newSkinTestProductResultList.push({
            productName: item.productName,
            productPicture: item.productPicture,
            productLink: item.productLink,
          })
        })
        that.setData({
          skinAge: skinAge,
          skinType: skinType,
          skinColor: skinColor,
          skinTestAnalyseResultList: newSkinTestAnalyseResultList,
          skinTestTypeResultList: newSkinTestTypeResultList,
          skinTestTypeResultListScore: newSkinTestTypeResultListScore,
          lastScore: finalScore,
          skinTestProductResultList: newSkinTestProductResultList,
        })
        let categories = [];
        let seriesData = [];
        newSkinTestTypeResultList.forEach((item, index) => {
          categories.push(item.skinTypeName);
        })
        newSkinTestTypeResultListScore.forEach((item, index) => {
          let skinTypeScore = item.skinTypeScore;
          let skinTypeTopScore = item.skinTypeTopScore;
          let skinTypeScorePercent = Math.round(skinTypeScore / skinTypeTopScore * 100);
          seriesData.push(
            parseInt(skinTypeScorePercent)
          )
        })
        let dataResult = {
          categories: categories,
          series: [{
            name: "得分",
            data: seriesData

          }],
        }
        console.log(dataResult)
        that.drawCharts('ujbApsIwNoUsoyLMcXvYMQvillQLkACp', dataResult);
      }
    })
  },

  drawCharts(id, data) {
    const ctx = wx.createCanvasContext(id, this);
    uChartsInstance[id] = new uCharts({
      type: "radar",
      context: ctx,
      width: this.data.cWidth,
      height: this.data.cHeight,
      categories: data.categories,
      series: data.series,
      animation: true,
      timing: "easeOut",
      duration: 1000,
      rotate: false,
      rotateLock: false,
      background: "#fff",
      color: ["#38a78d", "#91CB74", "#FAC858", "#EE6666", "#73C0DE", "#3CA272", "#FC8452", "#9A60B4", "#ea7ccc"],
      padding: [5, 5, 5, 5],
      fontSize: 10,
      fontColor: "#666666",
      dataLabel: false,
      dataPointShape: false,
      dataPointShapeType: "solid",
      touchMoveLimit: 60,
      enableScroll: false,
      enableMarkLine: false,
      legend: {
        show: false,
        position: "right",
        lineHeight: 10,
        float: "center",
        padding: 5,
        margin: 5,
        backgroundColor: "rgba(255,255,255,1)",
        borderColor: "rgba(0,0,0,0)",
        borderWidth: 0,
        fontSize: 6,
        fontColor: "#666666",
        hiddenColor: "#CECECE",
        itemGap: 10
      },
      extra: {
        radar: {
          gridType: "radar",
          gridColor: "#d8f2ef",
          gridCount: 3,
          opacity: 0.5,
          max: 100,
          labelShow: true,
          gridEval: 1,
          radius: 0,
          axisLabel: false,
          axisLabelTofix: 0,
          labelColor: "#38a78d",
          labelPointShow: false,
          labelPointRadius: 3,
          labelPointColor: "#CCCCCC",
          border: false,
          borderWidth: 2,
          linearType: "none"
        },
        tooltip: {
          showBox: true,
          showArrow: true,
          showCategory: false,
          borderWidth: 0,
          borderRadius: 0,
          borderColor: "#000000",
          borderOpacity: 0.7,
          bgColor: "#000000",
          bgOpacity: 0.7,
          gridType: "solid",
          dashLength: 4,
          gridColor: "#CCCCCC",
          boxPadding: 3,
          fontSize: 13,
          lineHeight: 20,
          fontColor: "#FFFFFF",
          legendShow: true,
          legendShape: "auto",
          splitLine: true,
          horizentalLine: false,
          xAxisLabel: false,
          yAxisLabel: false,
          labelBgColor: "#FFFFFF",
          labelBgOpacity: 0.7,
          labelFontColor: "#666666"
        }
      }
    });
  },
  tap(e) {
    uChartsInstance[e.target.id].touchLegend(e);
    uChartsInstance[e.target.id].showToolTip(e);
    this.setData({
      isFirst: false
    })
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    let that = this;
    console.log(options)
    if (options && options.isfrom) {
      that.setData({
        isfrom: options.isfrom
      })
    }
    if (options && options.id) {
      that.setData({
        id: options.id
      })
    }
    if (options && options.isFirst) {
      that.setData({
        isFirst: options.isFirst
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
    //这里的第一个 750 对应 css .charts 的 width
    const cWidth = 750 / 750 * wx.getSystemInfoSync().windowWidth;
    //这里的 500 对应 css .charts 的 height
    const cHeight = 500 / 750 * wx.getSystemInfoSync().windowWidth;
    this.setData({ cWidth, cHeight });
    //  this.getServerData();
 
    app.checkLogin(function () {
      if (that.data.isFirst == 'true' || that.data.isFirst == true) {
        that.getConfigAndIsGet();
      }
      that.getResult();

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
    let that = this;
    if (that.data.isfrom == 'test') {
      wx.reLaunch({
        url: '/skinTest/pages/skinTest/index',
      })
    }
  },

  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh() {
    console.log('onPullDownRefresh')
  },

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom() {
    console.log('onReachBottom')
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {

  }
})