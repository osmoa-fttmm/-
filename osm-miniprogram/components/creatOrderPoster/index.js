import create from '../../utils/create'
import subapi from '../../api/subapi'

//获取应用实例
const app = getApp()

create.Component({
  use: [
    'userInfo',
    'settingBtnshow',
    'showStore'
  ],

  externalClasses: ['poster-btn-style', 'poster-close-style'],

  /**
   * 组件的属性列表
   */
  properties: {
    layerTit: {
      type: String,
      value: '',
      observer(val){
        this.setData({
          layerTitle: val
        })
      }
    },
    layerTxt: {
      type: String,
      value: '',
      observer(val){
        this.setData({
          layerText: val
        })
      }
    },
    sureStore: {
      type: String,
      value: '',
      observer(val){
        this.setData({
          sureStoreName: val
        })
      }
    },
    actType: {
      type: String,
      value: '',
      observer(val){
        this.setData({
          activityType: val
        })
      }
    },
    recordId: {
      type: String,
      value: '',
      observer(val){
        this.setData({
          _recordId: val
        })
      }
    }
  },

  /**
   * 组件的初始数据
   */
  data: {
    activityType: '',            //活动类型
    layerTitle: '确认特价领取专柜',
    layerText: '您需要确认预约兑换的百货专柜，确认好专柜后请前往专柜出示特价核销二维码即可享受当前特价购买产品，确认预约的线下门店为',
    sureStoreName: '',               //待确认门店
    sureStoreId: '',                 //待确认门店id
    _recordId: '',                    //记录id
    showPosterLayer: false,          //显示海报浮层
    orderStore: '',                  //门店名称
    storeAddress: '',                //门店地址
    qrCode: '',                      //二维码
    imgDraw: {},                     //绘图对象
    posterResutl: '',                //最终海报图片
    subkey: true,                    //确认门店开关
    saveKey: true,                   //保存海报开关
  },

  /**
   * 组件的方法列表
   */
  methods: {
    //确认门店
    sureStore(){
      let that = this;
      if(!that.data.subkey){return}
      let odata = {
        id: that.data._recordId,
        isGet: 1,
        storeId: that.store.data.userInfo.storeId
      };
      let odata2 = {
        id: that.data._recordId,
        isGet: 1,
        fansStoreId: that.store.data.userInfo.storeId
      };
      wx.showLoading({
        title: '提交中…',
        mask: true
      })
      that.data.subkey = false;
      if(that.data.activityType == 3){                  //盲盒
        subapi.activitys.updateAwarded(odata2).then(function(res){
          if(res.err == 0){
            that.setStore(res.data);
          }else{
            app.myShowToast(res.msg);
          }
        })
      }else if(that.data.activityType == 2){            //拼团
        subapi.collages.sureCollageStore(odata).then(function(res){
          if(res.err == 0){
            that.setStore(res.data);
          }else{
            app.myShowToast(res.msg);
          }
        })
      }else{                                                     //砍价
        subapi.bargains.sureStore(odata).then(function(res){
          if(res.err == 0){
            that.setStore(res.data);
          }else{
            app.myShowToast(res.msg);
          }
          that.data.subkey = true;
        })
      }
    },

    //获取确认门店后信息
    setStore(datas){
      this.setData({
        orderStore: datas.store.name,
        storeAddress: datas.store.address,
        qrCode: (this.data.activityType == 3 ? datas.qrCode : datas.awardedRecord.qrCode) ? 'data:image/png;base64,' + (this.data.activityType == 3 ? datas.qrCode.replace(/[\r\n]/g, "") : datas.awardedRecord.qrCode.replace(/[\r\n]/g, "")) : '',
      })
      this.creatImg();
    },

    //生成图片
    creatImg(){
      let that = this;
      wx.getImageInfo({
        src: that.store.data.siteResources.bargainOrderBg,
        success(res) {
          setTimeout(function(){
            that.setData({
              imgDraw: {
                width: '686rpx',
                height: '880rpx',
                borderRadius: '24rpx',
                views: [
                  {                                      
                    type: 'image',
                    url: that.store.data.siteResources.bargainOrderBg,
                    css: {
                      top: '0rpx',
                      left: '0rpx',
                      width: '686rpx',
                      height: '880rpx',
                      borderRadius: '24rpx',
                    }
                  },
                  {                                      
                    type: 'image',
                    url: that.store.data.siteResources.bargainOrderTitleBg,
                    css: {
                      top: '0rpx',
                      left: '0rpx',
                      width: '686rpx',
                      height: '98rpx',
                      borderRadius: '24rpx 24rpx 0 0',
                    }
                  },
                  {                                      
                    type: 'text',
                    text: '预约成功',
                    css: {
                      top: '24rpx',
                      left: '50%',
                      width: '180rpx',
                      height: '40rpx',
                      fontSize: '38rpx',
                      fontWeight: '500',
                      align: 'center',
                      color: '#140f4b'
                    }
                  },
                  {                                      
                    type: 'text',
                    text: '预约专柜',
                    css: {
                      top: '150rpx',
                      left: '59rpx',
                      width: '570rpx',
                      height: '30rpx',
                      fontSize: '36rpx',
                      fontWeight: '500',
                      align: 'left',
                      color: '#140f4b'
                    }
                  },
                  {                                      
                    type: 'text',
                    text: that.data.orderStore,
                    css: {
                      top: '210rpx',
                      left: '59rpx',
                      width: '570rpx',
                      maxLines: 2,
                      fontSize: '28rpx',
                      align: 'left',
                      color: '#140f4b',
                      lineHeight: '38rpx'
                    }
                  },
                  {
                    type: 'rect',
                    css: {
                      top: '300rpx',
                      left: '59rpx',
                      width: '570rpx',
                      height: '1rpx',
                      background: '#140f4b'
                    }
                  },
                  {                                      
                    type: 'text',
                    text: '专柜地址',
                    css: {
                      top: '320rpx',
                      left: '59rpx',
                      height: '30rpx',
                      fontSize: '36rpx',
                      fontWeight: '500',
                      align: 'left',
                      color: '#140f4b'
                    }
                  },
                  {                                      
                    type: 'text',
                    text: that.data.storeAddress,
                    css: {
                      top: '380rpx',
                      left: '59rpx',
                      width: '570rpx',
                      maxLines: 2,
                      fontSize: '28rpx',
                      align: 'left',
                      color: '#140f4b',
                      lineHeight: '38rpx'
                    }
                  },
                  {
                    type: 'rect',
                    css: {
                      top: '470rpx',
                      left: '59rpx',
                      width: '570rpx',
                      height: '1rpx',
                      background: '#140f4b'
                    }
                  },
                  {                                       
                    type: 'text',
                    text: '特价核销二维码',
                    css: {
                      top: '490rpx',
                      left: '59rpx',
                      height: '30rpx',
                      fontSize: '36rpx',
                      fontWeight: '500',
                      align: 'left',
                      color: '#140f4b'
                    }
                  },
                  {                                      
                    type: 'text',
                    text: '凭此码到店领取',
                    css: {
                      top: '550rpx',
                      left: '59rpx',
                      width: '570rpx',
                      fontSize: '28rpx',
                      align: 'left',
                      color: '#140f4b'
                    }
                  }, 
                  {
                    type: 'rect',
                    css: {
                      top: '600rpx',
                      left: '59rpx',
                      width: '570rpx',
                      height: '1rpx',
                      background: '#140f4b'
                    }
                  },
                  {                                       
                    type: 'image',
                    url: that.data.qrCode,
                    css: {
                      top: '630rpx',
                      left: '228rpx',
                      width: '230rpx',
                      height: '230rpx'
                    }
                  }
                ]
              }
            })
          },500)
        },
        fail(err){
          app.myShowToast(err);
        }
      })
    },
    onImgOK(e) {
      wx.hideLoading();
      this.store.data.showStore = false;
      this.setData({
        showPosterLayer: true,
        posterResutl: e.detail.path
      })
      this.triggerEvent('changeList', {});
    },
    
    //保存图片
    savePoster() {
      let that = this;
      wx.getSetting({
        success: res => {
          let authSetting = res.authSetting
          if (!authSetting['scope.writePhotosAlbum']) {
            wx.authorize({
              scope: 'scope.writePhotosAlbum',
              success() {
                that.downloadImg()
              },
              fail() {
                that.store.data.settingBtnshow = true
              }
            })
          } else {
            that.downloadImg()
          }
        }
      })
    },
    downloadImg() {
      let that = this;
      if (!that.data.saveKey) { return };
      wx.showLoading({
        title: '正在保存...',
        mask: true
      })
      that.data.saveKey = false;
      wx.getImageInfo({
        src: that.data.posterResutl,
        success(res){
          wx.saveImageToPhotosAlbum({
            filePath: res.path,
            success: function () {
              app.myShowToast('保存成功');
              wx.hideLoading();
              that.data.saveKey = true;
              that.store.data.settingBtnshow = false
              that.setData({
                showPosterLayer: false
              })
            },
            fail: function () {
              app.myShowToast('保存失败');
              wx.hideLoading();
              that.data.saveKey = true;
            }
          })
        }
      })
    },

    //再次询问是否下载按钮
    openSetting() {
      var that = this;
      wx.openSetting({
        success() {
          that.downloadImg();
        }
      })
    },

    //关闭浮层
    closeLayer(){
      this.store.data.showStore = false;
      this.setData({
        showPosterLayer: false
      })
    },
  },
  ready(){
    app.checksetting();
  }
})
