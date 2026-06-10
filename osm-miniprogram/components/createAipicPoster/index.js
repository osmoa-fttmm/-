import create from '../../utils/create'
import subapi from '../../api/subapi'

//获取应用实例
const app = getApp()

create.Component({
  use: [
    'userInfo',
    'settingBtnshow',
    'siteResources',
    'openid'
  ],

  /**
   * 组件的属性列表
   */
  properties: {
    showSharePoster: {
      type: Boolean,
      value: false,
      observer(val){
        this.setData({
          showPosterLayer: val
        })
      }
    },
    shareImage: {
      type: String,
      value: '',
      observer(val){
        this.setData({
          shareImg: val
        })
      }
    },
    decorateImg: {
      type: String,
      value: '',
      observer(val){
        this.setData({
          decorateImage: val
        })
      }
    },
    isDecorateSome: {
      type: Boolean,
      value: false,
      observer(val){
        this.setData({
          isDecorate: val
        })
      }
    },
    posterTitle: {
      type: String,
      value: '',
      observer(val){
        this.setData({
          title: val
        })
      }
    }
  },

  /**
   * 组件的初始数据
   */
  data: {
    showPosterLayer: false,    //显示海报浮层
    id: '',                    //记录id
    shareImg: '',              //海报主图
    decorateImage: '',         //海报装饰图
    isDecorate: false,         //是否有装饰图
    posterHeight: '',          //海报图展示高度
    imgDraw: {},               //绘图对象
    sharePath: '',             //最终海报图
    title: '',                 //海报标题
    qrCode: '',                //海报二维码
    creatKey: true,            //生成海报开关
    saveKey: true,             //保存海报开关
    imgMaxH: false,            //海报图太高
  },

  /**
   * 组件的方法列表
   */
  methods: {
    //生成海报
    creatPoster(recordId,posterType,collageOpenid){
      console.log('生成海报')
      console.log(this.data.isDecorate)
      console.log(this.data.decorateImage)
      let that = this;
      if(!that.data.creatKey){return}
      let odata= {
        openid: that.store.data.openid,
        storeId: that.store.data.userInfo.storeId,
        recordId: recordId,
        type: posterType
      };
      if(collageOpenid){ odata.collageOpenid = collageOpenid}
      wx.showLoading({
        title: '海报生成中',
        mask: true
      })
      that.data.creatKey = false;
      subapi.home.creatQrScene(odata).then(function(res){
        if(res.err == 0){
          console.log(posterType)
          let page_source = '未定义来源';
          let shared_page_type = '未定义类型';
          if (posterType == '1'){             //稿件海报
            shared_page_type = '笔记海报'
            page_source = '笔记详情'
          } else if (posterType == '2'){      //拉新海报
            shared_page_type = '拉新海报'
            page_source = '拉新活动'
          } else if (posterType == '3') {     //砍价广场海报
            shared_page_type = '砍价广场海报'
            page_source = '砍价广场'
          } else if (posterType == '4') {     //砍价发起页海报
            shared_page_type = '砍价发起页海报'
            page_source = '砍价发起'
          } else if (posterType == '5') {     //拼团广场海报
            shared_page_type = '拼团广场海报'
            page_source = '拼团广场'
          } else if (posterType == '6') {     //拼团发起页海报
            shared_page_type = '拼团发起页海报'
            page_source = '拼团发起'
          } else if (posterType == '7') {     //盲盒海报
            shared_page_type = '盲盒海报'
            page_source = '盲盒活动'
          } else if (posterType == '8') {     //抽奖海报
            shared_page_type = '抽奖海报'
            page_source = '抽奖活动'
          } else if (posterType == '9') {     //游戏中心海报
            shared_page_type = '游戏中心海报'
            page_source = '游戏中心'
          } else if (posterType == '10') {     //任务中心海报
            shared_page_type = '任务中心海报'
            page_source = '任务中心'
          } else if (posterType == '11') {     //推广中心海报
            shared_page_type = '推广中心海报'
            page_source = '推广中心'
          } else if(posterType == '12'){       //积分兑换海报
            shared_page_type = '积分兑换海报'
            page_source = '积分专区'
          } else if(posterType == '13'){       //新品预约海报
            shared_page_type = '新品预约海报'
            page_source = '新品预约'
          } else if(posterType == '14'){       //护理预约海报
            shared_page_type = '护理预约海报'
            page_source = '护理预约'
          }else if(posterType == '16'){       //话题中心海报
            shared_page_type = '话题中心海报'
            page_source = '话题中心'
          }else if(posterType == '15'){       //渠道进入小程序
            shared_page_type = '渠道进入小程序'
            page_source = '渠道二维码'
          }else if(posterType == '17'){       //嘉伦小百科进入小程序
            shared_page_type = '嘉伦小百科二维码'
            page_source = '门店通'
          }else if(posterType == '18'){       //养蚌游戏进入小程序
            shared_page_type = '养蚌游戏海报'
            page_source = '养蚌游戏'
          }else if(posterType == 24 || posterType == '24'){       //养蚌游戏进入小程序
            shared_page_type = '我敲蚌首页海报'
            page_source = '我敲蚌游戏'
          }else if(posterType == 25 || posterType == '25'){       //养蚌游戏进入小程序
            shared_page_type = '肌肤测试海报'
            page_source = '肌肤测试'
          }else if(posterType == 40 || posterType == '40'){       //AI图片生成进入小程序
            shared_page_type = '母亲节AI绘图海报'
            page_source = '母亲节AI绘图'
          }
          if(res.data){
            that.data.id = recordId;
            that.getQrcode(res.data.id);
          }
        }else{
          app.myShowToast(res.msg);
        }
        that.data.creatKey = true;
      })
    },
    onImgOK(e){
      console.log('onImgOK')
      let that = this;
      app.uploadMyFile(e.detail.path,'video').then(function(res){
        let res2 = JSON.parse(res.data);
        if(res2.err == 0){
          let odata = {
            recordId: that.data.id,
            openid: that.store.data.openid,
            type: 2,
            imgs: res2.data
          };
          app.addForward(odata,function(res3){
            wx.hideLoading();
            wx.getImageInfo({
              src: res3.data.imgs,
              success(res4){
                // let _posterHeight = res4.height / (res4.width / 560);

                // if(that.data.isDecorate && that.data.decorateImage != ''){
                //   _posterHeight += 50;

                // }
                
                that.setData({
                  posterHeight: res4.height / (res4.width / 560),
                  sharePath: res3.data.imgs,
                  showPosterLayer: true
                })
              }
            })
          });
        } else {
          app.myShowToast(res2.msg);
        }
      })
    },

    //获取太阳码并合图
    getQrcode(scene){
      let that = this;
      let odata = {
        path: 'pages/share/index',
        scene: scene
      };
      subapi.home.createQrCode(odata).then(function(res){
        console.log('获取太阳码并合图')
        console.log(res)         
        that.setData({
          qrCode: res.data ? ('data:image/png;base64,' + res.data) : that.store.data.siteResources.qrcode
        })
        wx.getImageInfo({
          src: that.data.shareImg ? that.data.shareImg : that.store.data.siteResources.shareImg,
          success(res) {
            let _scale = (res.width / res.height).toFixed(2);
            let imgH = Math.ceil(520 / _scale);
            let boxH = imgH + 330;
            if(that.data.isDecorate && that.data.decorateImage != ''){
              // boxH += Math.ceil(250 / _scale);
              that.setData({
                imgMaxH: imgH > 900 ? true : false,
                imgDraw: {
                  width: '560rpx',
                  height: boxH + 'rpx',
                  background: '#ffffff',
                  borderRadius: '16rpx',
                  views: [
                    {                                       //大图
                      type: 'image',
                      url: that.data.shareImg ? that.data.shareImg : that.store.data.siteResources.shareImg,
                      css: {
                        top: '20rpx',
                        left: '20rpx',
                        right: '20rpx',
                        width: '520rpx',
                        height: imgH + 'rpx',
                      }
                    },
                    {                                       //装饰图
                      type: 'image',
                      url: that.data.decorateImage,
                      css: {
                        top: imgH + 44 + 'rpx',
                        left: '135rpx',
                        width: '250rpx',
                        height: '100rpx',
                      }
                    },
                    {                                       //标题
                      type: 'text',
                      text: that.data.title,
                      css: {
                        top: imgH + 184 + 'rpx',
                        left: '20rpx',
                        width: '380rpx',
                        height: '84rpx',
                        maxLines: 2,
                        fontSize: '28rpx',
                        align: 'left',
                        color: '#333333',
                        lineHeight: '36rpx'
                      }
                    },
                    {                                       //头像
                      type: 'image',
                      url: that.store.data.userInfo.headimgurl,
                      css: {
                        top: imgH + 264 + 'rpx',
                        left: '20rpx',
                        width: '36rpx',
                        height: '36rpx',
                        borderRadius: '50%'
                      }
                    },
                    {                                        //昵称
                      type: 'text',
                      text: that.store.data.userInfo.nickName,
                      css: {
                        top: imgH + 264 + 'rpx',
                        left: '76rpx',
                        align: 'left',
                        fontSize: '24rpx',
                        color: '#999999'
                      }
                    },
                    {                                        //二维码
                      type: 'image',
                      url: that.data.qrCode,
                      css: {
                        top: imgH + 204 + 'rpx',
                        right: '20rpx',
                        width: '120rpx',
                        height: '120rpx'
                      }
                    },
                  ]
                }
              })
 
            }else{
              that.setData({
                imgMaxH: imgH > 900 ? true : false,
                imgDraw: {
                  width: '560rpx',
                  height: boxH + 'rpx',
                  background: '#ffffff',
                  borderRadius: '16rpx',
                  views: [
                    {                                       //大图
                      type: 'image',
                      url: that.data.shareImg ? that.data.shareImg : that.store.data.siteResources.shareImg,
                      css: {
                        top: '20rpx',
                        left: '20rpx',
                        right: '20rpx',
                        width: '520rpx',
                        height: imgH + 'rpx',
                      }
                    },
                    {                                       //标题
                      type: 'text',
                      text: that.data.title,
                      css: {
                        top: imgH + 40 + 'rpx',
                        left: '20rpx',
                        width: '380rpx',
                        height: '84rpx',
                        maxLines: 2,
                        fontSize: '28rpx',
                        align: 'left',
                        color: '#333333',
                        lineHeight: '36rpx'
                      }
                    },
                    {                                       //头像
                      type: 'image',
                      url: that.store.data.userInfo.headimgurl,
                      css: {
                        top: imgH + 144 + 'rpx',
                        left: '20rpx',
                        width: '36rpx',
                        height: '36rpx',
                        borderRadius: '50%'
                      }
                    },
                    {                                        //昵称
                      type: 'text',
                      text: that.store.data.userInfo.nickName,
                      css: {
                        top: imgH + 144 + 'rpx',
                        left: '76rpx',
                        align: 'left',
                        fontSize: '24rpx',
                        color: '#999999'
                      }
                    },
                    {                                        //二维码
                      type: 'image',
                      url: that.data.qrCode,
                      css: {
                        top: imgH + 60 + 'rpx',
                        right: '20rpx',
                        width: '120rpx',
                        height: '120rpx'
                      }
                    },
                  ]
                }
              })
              
            }
      
          }
        })
      })
    },

    //再次询问是否下载按钮
    openSetting() {
      var that = this;
      wx.openSetting({
        success() {
          that.downloadPoster();
        }
      })
    },
  
    //保存海报
    savePoster(){
      let that = this;
      wx.getSetting({
        success: res => {
          let authSetting = res.authSetting
          if (!authSetting['scope.writePhotosAlbum']) {
            wx.authorize({
              scope: 'scope.writePhotosAlbum',
              success() {
                that.downloadPoster()
              },
              fail(){
                that.store.data.settingBtnshow = true
              }
            })
          }else{
            that.downloadPoster()
          }
        }
      })
    },
    downloadPoster(){
      let that = this;
      if(!that.data.saveKey){return};
      wx.showLoading({
        title: '正在保存...',
        mask: true
      })
      that.data.saveKey = false;
      wx.downloadFile({
        url: that.data.sharePath,
        success: function (res) {
          wx.saveImageToPhotosAlbum({
            filePath: res.tempFilePath,
            success: function () {
              app.myShowToast('保存成功', 'success');
              wx.hideLoading();
              that.data.saveKey = true;
              that.store.data.settingBtnshow = false;
              that.setData({
                showPosterLayer: false
              })
            },
            fail: function () {
              app.myShowToast('保存失败', 'error');
              wx.hideLoading();
              that.data.saveKey = true;
            }
          })
        },
        fail: function () {
          app.myShowToast('保存失败', 'error');
          wx.hideLoading();
          that.data.saveKey = true;
        }
      })
    },

    //关闭浮层
    closePoster(){
      this.setData({
        showPosterLayer: false
      })
    },

  },
  ready(){
    app.checksetting();
  }
})