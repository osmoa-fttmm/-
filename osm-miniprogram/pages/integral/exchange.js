import create from '../../utils/create'
import store from '../../store/index'
import subapi from '../../api/subapi'
const moment = require('../../utils/moment.min.js')

//获取应用实例
const app = getApp()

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
    'nowChangeId'
  ],

  /**
   * 页面的初始数据
   */
  data: {
    pageTitle: '兑换记录',
    currpage: 1,
    pagesize: 10,
    allPages: 1,
    list: [],
    isLoaded: false,    //加载完成
    showMore: false,    //显示底部加载提示
    noMore: false,      //没有更多
    isFillInAddress: false,         //是否需要填地址
    awardedId: '',                  //记录id
    qrcode: '',                     //二维码
    showQrcode: false,              //显示二维码
    baseUrl: 'https://mrzz.osmyxy.com',
    qrLoading: true,                //二维码加载状态
    refreshState: 'idle',           //刷新按钮状态: idle, loading, success
    animated: true                  //是否启用入场动画（首次加载后关闭，防止 onShow 重播）
  },

  // 监听图片加载完成
  onQrLoad() {
    this.setData({ qrLoading: false });
  },

  // 关闭选择门店弹窗
  onCloseStorePopup() {
    let that = this;
    that.setData({
      showQrcode: false
    });
  },

  //获取兑换记录
  getExchangeGifts(){
    let that = this;
    let odata = {
      currpage: that.data.currpage,
      pagesize: that.data.pagesize,
      fansId: that.store.data.openid,
      type: 1
    }
    subapi.integral.getExchangeGifts(odata).then(function(res){
      if(res.err == 0){
        let arr = [];
        if(res.data.list.length>0){
          for(let i=0;i<res.data.list.length;i++){
            arr.push({
              id: res.data.list[i].id,
              img: res.data.list[i].myGift ? res.data.list[i].myGift.coverImage : '',
              title: res.data.list[i].myGift ? res.data.list[i].myGift.title : '',
              time: moment(res.data.list[i].createAt).format('YYYY-MM-DD HH:mm'),
              integral: res.data.list[i].myGift ? res.data.list[i].myGift.integral : '',
              status: res.data.list[i].exchangeStatus,
              isFillInAddress: res.data.list[i].isFillInAddress == '1' ? true : false
            })
          }
        }
        that.data.allPages = res.data.pages;
        that.setData({
          ['list[' + (that.data.currpage - 1) + ']']: arr,
          showMore: false,
          isLoaded: true
        })
        
        // 首次入场动画完成后关闭，避免 onShow 触发重播
        if (that.data.animated) {
          setTimeout(() => { that.setData({ animated: false }); }, 800);
        }

        // 如果是正在刷新，设置成功状态
        if (that.data.refreshState === 'loading') {
          that.setData({ refreshState: 'success' });
          setTimeout(() => {
            that.setData({ refreshState: 'idle' });
          }, 1500);
        }
      }else{
        that.setData({ isLoaded: true }); // 保证骨架屏消失
        if (that.data.refreshState === 'loading') {
          that.setData({ refreshState: 'idle' });
        }
        app.myShowToast(res.msg);
      }
    }).catch(() => {
      that.setData({ isLoaded: true }); // 网络异常也需关闭骨架屏
      if (that.data.refreshState === 'loading') {
        that.setData({ refreshState: 'idle' });
      }
    })
  },

  //跳转
  clickLi(e){
    if(e.target.dataset.id){
      if(e.target.dataset.address){
        this.setData({
          awardedId: e.target.dataset.id,
        })
        this.selectComponent('#addressForm').isAddAddress(1,function(){
          wx.navigateTo({
            url: '/pages/integral/changeDetail?id='+e.target.dataset.id+'&idx='+e.target.dataset.idx,
          })
        });
      }else{
        wx.navigateTo({
          url: '/pages/integral/changeDetail?id='+e.target.dataset.id+'&idx='+e.target.dataset.idx,
        })
      }
    }
  },

  // 展示二维码弹窗
  showQrcode(storeid){

    // 获取对应门店的二维码
    let that = this;
    that.setData({
      showQrcode: true,
      qrLoading: true //每次打开开始loading
    });
    let _url = that.data.baseUrl + '/api/tmp/getQrcodeByStoreId/store_id/'+storeid;
    wx.request({
      url: _url,
      data: {},
      header: { 'content-type': 'application/json' },
      method: 'GET',
      dataType: 'json',
      responseType: 'text',
      success: (result) => {  
   
        that.setData({
          qrcode: result.data,
          // 等待 image 的 bindload 事件去关闭 qrLoading
        });
      },
      fail: () => {
        that.setData({ showQrcode: false, qrLoading: false });
      }
    });
  },



  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    let that = this;
  
    app.checkLogin(function(){
      that.getExchangeGifts()
    })
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow: function () {
    let that = this;
    if (that.store.data.nowChangeId){
      for (let i = 0; i < that.data.list.length;i++){
        for (let j = 0; j < that.data.list[i].length;j++){
          if (that.data.list[i][j].id == that.store.data.nowChangeId){
            that.setData({
              ['list['+i+']['+j+'].status']: '2'
            })
          }
        }
      }
    }
  },

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom: function () {
    if(!this.data.isLoaded){return};
    if (this.data.currpage >= this.data.allPages){
      this.setData({
        showMore: true,
        noMore: true
      })
    }else{
      this.setData({
        isLoaded: false,
        showMore: true,
        noMore: false,
      })
      this.setData({ currpage: this.data.currpage + 1 });
      this.getExchangeGifts()
    }
  },

  onProdImgLoad(e) {
    const { pidx, idx } = e.currentTarget.dataset;
    this.setData({ [`list[${pidx}][${idx}]._loaded`]: true });
  },

  refresh(){
    if (this.data.refreshState === 'loading') return;
    
    this.setData({
      currpage: 1,
      list: [],
      isLoaded: false,
      refreshState: 'loading',
      animated: true  // 刷新时重新启用入场动画
    })
    this.getExchangeGifts()
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage: function () {

  }
})