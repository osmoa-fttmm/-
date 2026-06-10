import create from '../../../utils/create'
import store from '../../../store/index'
import mrzzapi from '../../../apimrzz/mrzzapi'
import Notify from '../../utils/notify';
const app = getApp()

create.Page(store, {

  /**
   * 页面的初始数据
   */
  data: {
    loading: true,
    state: 99,   //物流状态 1-揽收 0-在途 5-派件 3-签收 4-退签 6-退回 2-疑难 7-转投 8-清关 14-拒签 99-无物流信息
    stateText: '无物流信息',
    ischeck: 0,
    comText: '未发货',
    conType : '国内运输商',
    timeLine:[],
    nu: '',
    refreshState: '',          // '' | 'loading' | 'success' | 'error'
    showRefreshResult: false,
    refreshResultType: '',     // 'success' | 'warning'
    refreshResultMsg: '',
  },

  // 获取物流信息
  getLogisticsInfo(isRefresh) {

    let that = this;
    console.log(that.data.nu);
    let num = that.data.nu;
    if(num == '' || num == undefined || num == null){
      that.setData({ loading: false })
      that.showTips();
    }else{
      let odata = {
        num:num,
      }
      // 判断num中是否有SF，如果有则是顺丰快递，需要传入com参数及phone参数
      if(num.indexOf('SF') != -1){
        odata.com = 'shunfeng';
        odata.phone = that.data.phone;
      }
      mrzzapi.fans.getPollQuery(odata).then(res => {
  
        if (res.code == 200 && res.data.status == "200") {
          // [perf] logisticsInfo 和 ischeckText 未在 WXML 中使用，改为实例属性
          that.logisticsInfo = res.data.data
          that.ischeckText = res.data.ischeck == 0 ? '未签收' : '已签收'
          that.setData({
            state: res.data.state,
            comText:res.data.comInfo.com_name,
            conType: res.data.com_type,
            ischeck: res.data.ischeck,
            loading: false,
          })
          that.showTips();
          that.exeLogisticsInfoList();
          that.exeStateText();
          if (isRefresh) {
            that._showRefreshResult('success', '物流信息已更新')
          }
        }else{
          that.setData({ loading: false })
          if (isRefresh) {
            that._showRefreshResult('warning', '快递状态异常')
          } else {
            Notify({ type: 'danger', message: '快递状态异常，请联系小珍珠或客服处理' });
          }
        }
      }).catch(() => {
        that.setData({ loading: false })
        if (isRefresh) {
          that._showRefreshResult('warning', '网络异常，请重试')
        }
      })
    }

  },

  // 通知提示
  showTips() {
    let that = this;
    let ischeck = that.data.ischeck;
    if(ischeck == 0 && that.data.state == 99){
      Notify({ type: 'warning', message: '小珍珠正在努力发货中，15个工作日内都会发出，请耐心等待哦~' });
    }else if(ischeck == 0 && that.data.state != 99 ){
      Notify({ type: 'primary', message: '小珍珠正在努力配送中，请耐心等待哦~' });
    }else if(ischeck == 1){
      Notify({ type: 'success', message: '小珍珠已经送达，请注意查收哦' });
    }
  },

  // 循环处理物流信息
  exeLogisticsInfoList() {
    let that = this;
    let logisticsInfo = that.logisticsInfo;
    let timeLine = [];
    for (let i = 0; i < logisticsInfo.length; i++) {
      let obj = {};


      obj.day = logisticsInfo[i].ftime.split(' ')[0];
      // 去除"2023-03-09"中的年份
      obj.day1 = obj.day.split('-')[1] + '-' + obj.day.split('-')[2];
      obj.time = logisticsInfo[i].ftime.split(' ')[1];
      obj.context = logisticsInfo[i].context;
      timeLine.push(obj);
    }
    that.setData({
      timeLine: timeLine
    })
  },

  // 处理stateText的状态取值
  exeStateText() {
    let that = this;
    // 转int类型
    let state = parseInt(that.data.state);
    let stateText = '';
    switch (state) {
      case 0:
        stateText = '在途中';
        break;
      case 1:
        stateText = '已揽收';
        break;
      case 2:
        stateText = '疑难';
        break;
      case 3:
        stateText = '已签收';
        break;
      case 4:
        stateText = '退签';
        break;
      case 5:
        stateText = '派件中';
        break;
      case 6:
        stateText = '退回';
        break;
      case 7:
        stateText = '转投';
        break;
      case 8:
        stateText = '清关';
        break;
      case 14:
        stateText = '拒签';
        break;
      case 99:
        stateText = '无物流信息';
        break;
    }
    that.setData({
      stateText: stateText
    })
  },

    // copyText
    copyText(e) {
      let that = this;
      let text = e.currentTarget.dataset.text;
      app.copyText(text);
    },

  // 刷新按钮 button state morphing
  onRefresh() {
    if (this.data.refreshState === 'loading') return
    this.setData({ refreshState: 'loading' })
    this.getLogisticsInfo(true)
  },

  // outcome feedback
  _showRefreshResult(type, msg) {
    this.setData({
      refreshState: type === 'success' ? 'success' : 'error',
      showRefreshResult: true,
      refreshResultType: type,
      refreshResultMsg: msg,
    })
    setTimeout(() => {
      this.setData({ refreshState: '', showRefreshResult: false })
    }, 1800)
  },

  hideRefreshResult() {
    this.setData({ refreshState: '', showRefreshResult: false })
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    let that = this;
    console.log(options);
    if(options){
      that.setData({
        nu: options.nu,
        com: options.com ? options.com : '',
        phone: options.phone ? options.phone : '',
      })
    }
    // that.getLogisticsInfo();1
  },


  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady() {
    // that.getLogisticsInfo();
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {
    let that = this;
    that.getLogisticsInfo();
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