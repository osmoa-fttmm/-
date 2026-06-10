import create from '../../../utils/create'
import store from '../../../store/index'
import mrzzapi from '../../../apimrzz/mrzzapi'
const exchangeGiftsApi = require('../../../apimrzz/modules/exchangeGifts')
const mrzzApiPub = require('../../../apimrzz/apiPub')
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
    'userIdentity',   //用户身份
    'isGuide',        //是否导购
    'inviteOpenid',   //邀请人openid
    'openid',
    'deviceModel',     //设备型号
    'isTapShare',
  ],
  /**
   * 页面的初始数据
   */
  data: {
    tab_id: 0,
    showRule: false,
    isUpload: false,
    isCreate: false,
    isDecorate: false,
    showShare: false,
    decorateImageOne: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/e41e91e4-0f11-4fe6-9099-df6c3e417549.png",
    decorateImageTwo: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/e2ad3a84-1370-45bc-8893-ffead9197cce.png",
    decorateImageThree: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/262557bb-8b19-4944-bcd4-eb1f192f362e.png",
    decorateImageFour: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/0a6b9512-26f8-400c-8d44-1c7521bb69f0.png",
    decorateImageFive: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/976447c9-2226-4d90-9393-20ca44ae4b01.png",
    decorateImageSix: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/d3e443c7-f89c-4fdf-8e1e-647f5188d76b.png",
    currentDecorateImage: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/d3e443c7-f89c-4fdf-8e1e-647f5188d76b.png",
    currentImage: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/ee28f9f1-cf00-4c40-889e-e20aafd320f9.png",
    originalImage: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/ee28f9f1-cf00-4c40-889e-e20aafd320f9.png",
    actions: [
      {
        name: '日漫',
        subname: '日漫全图漫画风',
        actionType: 'jpcartoon'
      },
      {
        name: '国潮漫',
        subname: '国潮漫画风',
        actionType: 'hkcartoon'

      },
      {
        name: '复古漫',
        subname: '复古漫画全图漫画风',
        actionType: 'classic_cartoon'
      },
      {
        name: '萌漫',
        subname: '萌漫',
        actionType: 'tccartoon'
      },
    ],
    currentAction: '日漫',
    currentActionType: 'jpcartoon',
    showChange: false,
    isSkeleton: false,
    platform: {
      isIos: false,
    },
    isHeic: false,
    baseHeicUrl: '',
    newHeicTmpUrl: '',
    imgsList: [],
    hisList: [],
    hisPage: 1,
    hisPages: 1,
    hisTotal: 0,
    noticeLoadText: '没有更多了~',
    shareImage: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/ee28f9f1-cf00-4c40-889e-e20aafd320f9.png',
    title: '母亲节AI合照',
    clickurl: '',
    gift_id: 'eb9dcfa03fc34ca3824168e0cabf5fdc',
    isGetGift: true,
    isShareActionDone: false,
    showPrice: false,
  },

  // if (app.showDialog('稿件详情页')) { return };

  /**
 * 生命周期函数--监听页面加载
 */
  onLoad(options) {
    
  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady() {
    let that = this;
    app.checkLogin(function () {
      if (app.showDialog('百货母亲节活动')) { return };
      that.getIsExchaneg();
    });
  },

  onShow(){
    let that = this;
    if(!that.data.isGetGift && that.data.isShareActionDone){
      that.setData({
        showPrice: true
      })
      // 发放奖励
      // that.sendGift(that.data.gift_id);

    }
  },
  savaPic(){
    let that = this;
    if(that.data.isDecorate){

      const child2 = this.selectComponent('#creatSharePoster2');
      console.log(child2)
      child2.creatPoster('1', 40);
    }else{
      that.downloadPic(that.data.currentImage);
    }
  },
  downloadPic(url){
    wx.showLoading({
      title: '正在保存...',
      mask: true
    })
    wx.downloadFile({
      url: url,
      success: function (res) {
        wx.saveImageToPhotosAlbum({
          filePath: res.tempFilePath,
          success: function () {
            app.myShowToast('保存成功', 'success');
            wx.hideLoading();
          },
          fail: function () {
            app.myShowToast('保存失败', 'error');
          }
        })
      },
      fail: function () {
        app.myShowToast('保存失败', 'error');
        wx.hideLoading();
      }
    })
  },

  sendGift(giftId) {
    console.log('发放奖励')
    let that = this;
    exchangeGiftsApi.addExchangeGifts(that.store.data.openid, giftId).then(res => {
      if (res.code === 1) {
      } else {
        app.myShowToast(res.msg || '领取失败，请重试')
        that.setData({
          showPrice: false,
          isShareActionDone: false,
          isGetGift: true
        })
      }
    }).catch(() => {
      app.myShowToast('网络异常，请稍后再试')
    })
  },

  onCloseShare() {
    let that = this;
    if(!that.data.isGetGift && that.data.isShareActionDone){
      that.setData({
        showPrice: true,
        showShare: false
      })
      // 发放奖励
      // that.sendGift(that.data.gift_id);

    }else{
      that.setData({
        showShare: false
      })
    }
  },

  /** 
   * 是否已经获得过活动奖励 
   * @param fans_id 用户openid
   * @param gift_id 奖品id
   */
  getIsExchaneg() {
    let that = this;
    let params = {
      fans_id: that.store.data.openid,
      gift_id: that.data.gift_id
    }
    mrzzapi.ai.getIsExchaneg(params).then(res => {
      if (res.code == 200) {
        that.setData({
          isGetGift: res.data
        })
        if(!that.data.isGetGift && that.data.isShareActionDone){
          that.setData({
            showPrice: true
          })
          // 发放奖励
          // that.sendGift(that.data.gift_id);
    
        }
      } else {
        that.setData({
          isGetGift: false
        })
      }
    })
  },

  onClosePrice(){
    let that = this;
    that.setData({
      showPrice: false,
      isShareActionDone: false
    })
    that.getIsExchaneg();

  },

  getMore() {
    let that = this;
    if (that.data.hisPages > that.data.hisPage) {
      that.setData({
        hisPage: that.data.hisPage + 1
      })
      that.getPicTurnHisList();
    } else {
      that.setData({
        noticeLoadText: '没有更多了~'
      })
    }
  },
  turnShare() {
    this.setData({
      showShare: true
    })
  },

  changeTab(event) {
    let tab_id = event.currentTarget.dataset.tabid;
    if (tab_id == 1 || tab_id == "1") {
      if (this.data.tab_id != tab_id) {
        if (this.data.hisList.length == 0) {
          this.getPicTurnHisList();
        }
      }
      this.setData({
        tab_id
      })
    } else {
      this.setData({
        hisList: [],
        tab_id,
        clickurl: '',
        hisPage: 1,
        hisPages: 1,
      })
    }
  },

  getPicTurnHisList() {
    let that = this;
    let params = {
      openid: that.store.data.openid,
      page: that.data.hisPage,
      limit: 10
    }
    mrzzapi.ai.getPicTurnHisList(params).then(res => {
      if (res.code == 200) {
        let hisList = that.data.hisList;
        that.setData({
          hisList: hisList.concat(res.data.list),
          hisPages: res.data.totalPage,
          hisTotal: res.data.total,
          noticeLoadText: res.data.totalPage > that.data.hisPage ? '点击加载更多' : '没有更多了~'
        })

      } else {
        that.setData({
          isSkeleton: false
        })
        app.myShowToast("生成失败，请重新生成或者更换图片");
      }
    })
  },

  // 上传图片前
  beforeReadImage(event) {
    console.log(event)
    let that = this;
    // 拿到上传的图片类型
    // detail.file[0].thumb
    let thumb = event.detail.file.thumb;
    // 获取thumb的文件后缀
    let thumbType = thumb.split('.')[1];
    if (thumbType == 'heic') {

      app.uploadMyFile(event.detail.file.url, thumbType).then(function (res) {
        let res2 = JSON.parse(res.data);
        if (res2.err == 0) {

          that.setData({
            isHeic: true,
            baseHeicUrl: res2.data
          })
          // 转成jpg后，再上传
          let odata = {
            heicImageUrl: res2.data
          }
          mrzzApiPub.getAjax('post', 'api/heic/heicChangeToJpg', odata).then(result1 => {
            // 下载文件到本地
            wx.downloadFile({
              url: result1.data,
              success: (result) => {
                that.setData({
                  currentImage: result1.data,
                  originalImage: result1.data,
                  newHeicTmpUrl: result.tempFilePath
                })
                const { callback } = event.detail;
                callback(true)
              }
            });
          }).catch(() => {
            app.myShowToast('图片上传失败');
          });
        }
      })
    } else {
      const { callback } = event.detail;
      callback(true)
    }

  },
  //上传稿件图片\视频
  uploadFiles(event) {
    let that = this;
    let _type = event.currentTarget.dataset.type;
    if (that.data.isHeic) {
      _type = 'heic';
    }
    const { file } = event.detail;
    let idx = 0;
    that.setUpload(_type, file, idx);
  },


  setUpload(type, file, idx) {
    let that = this;
    wx.showLoading({
      title: '上传中',
      mask: true
    })
    let _path = file.url;
    if (type == 'heic') {
      _path = that.data.newHeicTmpUrl;
      type = 'img'
    }
    app.uploadMyFile(_path, type).then(function (res) {
      let res2 = JSON.parse(res.data);
      // let res2 = res.data;
      if (res2.err == 0) {
        if (type == 'video') {
          wx.hideLoading();
        } else {
          const imgsList = that.data.imgsList;
          imgsList.push({ ...file, url: res2.data + '' });
          that.setData({
            imgsList,
            isUpload: true,
            originalImage: res2.data,
            currentImage: res2.data,
            isCreate: false,
            isHeic: false,
          });
          if (idx < file.length - 1) {
            idx++;
            that.setUpload(type, file, idx);
          } else {
            wx.hideLoading();
          }
        }
      } else if (res2.err == 87014) {
        app.myShowToast('内容含有违法违规内容');
      } else {
        app.myShowToast(res2.msg);
      }
    })
  },


  getAiResult() {
    let that = this;
    let params = {
      image_url: that.data.originalImage,
      cartoon_type: that.data.currentActionType,
      openid: that.store.data.openid
    }
    that.setData({
      isSkeleton: true
    })
    mrzzapi.ai.getPicTurn(params).then(res => {
      if (res.code == 200 && res.msg == "生成成功") {

        that.setData({
          currentImage: res.data,
          isCreate: true,
          isSkeleton: false
        })

      } else {
        that.setData({
          isSkeleton: false
        })
        app.myShowToast("生成失败，请重新生成或者更换尺寸较小的图片");
      }
    })
  },

  showChangeAction() {
    this.setData({
      showChange: true
    })
  },

  onCloseChange() {
    this.setData({
      showChange: false
    })
  },

  onSelectChange(e) {
    let currentAction = e.detail.name;
    let currentActionType = ''
    // 拿着当前的action去actions里面找到对应的actionType
    this.data.actions.forEach(item => {
      if (item.name == currentAction) {
        currentActionType = item.actionType
      }
    })
    this.setData({
      currentAction,
      showChange: false,
      currentActionType
    })
  },



  // getIsExchaneg

  cleanDecorate() {
    this.setData({
      isDecorate: false
    })
  },

  selectDecorate(e) {
    let url = e.currentTarget.dataset.url;
    this.setData({
      currentDecorateImage: url,
      isDecorate: true
    })
  },

  showRule() {
    this.setData({
      showRule: true
    })
  },
  onCloseRule() {
    this.setData({
      showRule: false
    })
  },
  hisClick(e) {
    let clickurl = e.currentTarget.dataset.clickurl;
    this.setData({
      clickurl,
      showShare: true,
      isCreate: true,
      isUpload: true,
      currentImage: clickurl
    })
  },
  creatPoster() {
    const child = this.selectComponent('#creatSharePoster');
    child.creatPoster('1', 40);
    let that = this;
    if (that.data.isCreate) {
      // 发放奖励
      that.setData({
        sharePicker: false,
        isShareActionDone: true
      })
    }else{
      that.setData({
        sharePicker: false,
        
      })
    }

  },

  goExchange() {
    wx.navigateTo({
      url: '/pages/coupon/index?tab=gift',
    })
  },
  /**
 * 用户点击右上角分享
 */
  onShareAppMessage: function () {
    let that = this;
    if (that.data.isCreate) {
      // 发放奖励
      that.setData({
        isShareActionDone: true,
        
      })
    }
    var _path = '/pages/home/index?redirectUrl=' + encodeURIComponent("/packagePerson/pages/ai/picturn") + '&inviteOpenid=' + that.store.data.openid + (that.store.data.userInfo.storeId ? '&storeId=' + that.store.data.userInfo.storeId : '');
    return {
      title: that.data.title,
      path: _path,
      imageUrl: that.data.isUpload ? that.data.currentImage : that.data.shareImage
    }

  }
})