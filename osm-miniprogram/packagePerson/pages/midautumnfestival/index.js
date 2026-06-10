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
    // init
    id:"",

    // 页面图片
    topImageUrl: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/71e4c6dd-40f8-4055-b328-bfd0c5b8d83b.png",

    // 上传情况
    isUpload: false,
    imgsList: [],
    uploadImageUrl: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/71e4c6dd-40f8-4055-b328-bfd0c5b8d83b.png",
    originalImage: "",
    currentImage: "",
    isHeic: "",

    // 礼品id
    gift_id: "ac131850a8f14f62a519bce797a5147c",

    // 是否可以参与
    isCanJoin: false,
    // 是否已经是百货门店的用户
    isBHuser:true,
    // 如果已经确定门店（如果是百货门店的用户，则自动确定门店）
    isChooseStore: false,
    // 选择的门店id
    chooseStoreId: "",
    // 选择的门店名称
    chooseStoreName: "",
    // 是否成功发放奖品
    isExchange: false,

    // 分享
    showShare: false,
    options: [
      { name: '微信', icon: 'wechat', openType: 'share' },
      { name: '分享海报', icon: 'poster' },
    ],
    posterImageUrl: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/1a0422be-74c5-4809-b383-2add1f2d63a2.jpeg',
    posterTitle: '中秋送好礼',
  },

  onShow() {
    let that = this;
    app.checkLogin(function () {
      if (app.showDialog('百货240913-中秋活动')) { return };
      // that.canJoinCheck();
      that.initRecord()
    });
  },

  onShareAppMessage: function () {
    let that = this;
    var imageUrl = "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/03344098-0dd9-48ca-88e8-230a24b92baa.jpg";
    var _path = '/pages/home/index?redirectUrl=' + encodeURIComponent("/packagePerson/pages/midautumnfestival/index") + '&id=' + that.data.currentShareId + '&inviteOpenid=' + that.store.data.userInfo.openid + (that.store.data.userInfo.storeId ? '&storeId=' + that.store.data.userInfo.storeId : '');
    var title = '中秋送好礼';
    return {
      title: title,
      path: _path,
      imageUrl: imageUrl
    }
  },


  /**
   * 页面逻辑函数
   * 
   * 1、显示分享
   * 2、关闭分享
   * 3、选择分享方式
   * 4、生成海报
   * 5、图片上传前检查
   * 6、上传图片过程1
   * 7、上传图片过程2
   * 8、检查是否为百货门店用户
   */
  showShare() {
    this.setData({
      showShare: true
    })
  },
  onCloseShowShareBox() {
    this.setData({
      showShare: false
    })
  },
  onSelectOption(e) {
    if (e.detail.name == '分享海报') {
      this.creatPoster()
    }
  },
  creatPoster() {
    const child = this.selectComponent('#creatSharePoster');
    child.creatPoster(1, 27);
  },
  beforeReadImage(event) {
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
      if (res2.err == 0) {
        const imgsList = that.data.imgsList;
        imgsList.push({ ...file, url: res2.data + '' });
        that.setData({
          imgsList,
          isUpload: true,
          originalImage: res2.data,
          currentImage: res2.data,
          isHeic: false,
        });
        if (idx < file.length - 1) {
          idx++;
          that.setUpload(type, file, idx);
        } else {
          wx.hideLoading();
        }
        that.updataRecordUpload()
        that.checkIsBHuser()
      } else if (res2.err == 87014) {
        app.myShowToast('内容含有违法违规内容');
      } else {
        app.myShowToast(res2.msg);
      }
    })
  },
  checkIsBHuser(){
    let that = this 
    // 获取是否是百货门店会员
    if(that.store.data.userInfo.storeId != ''){
      // 判断门店是否属于百货门店

      if(that.data.isBHuser){
        that.setData({
          isChooseStore:true,
          chooseStoreId:that.store.data.userInfo.storeId,
          chooseStoreName:that.store.data.userInfo.csStore
        })
  
        // 更新进度
        that.updataRecordUpload();
        that.updataRecordStore();
        // 发放礼品
        that.sendGift(that.data.gift_id);
        that.sendpoint();
      }else{
        // 等待变更门店
      }
      // 等待变更门店
    }


  },
  goExchange(){
    wx.navigateTo({
      url: '/pages/coupon/index?tab=gift',
    })
  },


  /**
   * api函数
   * 1、礼品发放
   * 2、珍珠币发放
   * 3、更新数据进度
   */
  sendGift(giftId) {
    let that = this;
    exchangeGiftsApi.addExchangeGifts(that.store.data.openid, giftId).then(res => {
      if (res.code === 1) {
      }
    }).catch(() => {})
  },
  initRecord(){
    let that = this;
    let params = {
      openid: that.store.data.openid
    }
    mrzzapi.tfzq.initRecord(params).then(res => {
      if (res.code == 200) {
        that.setData({
          id:res.data.id,
          isUpload: res.data.isupload == 'yes' ? true : false,
          currentImage:res.data.isupload == 'yes' ? res.data.uploadurl : '',
          isBHuser: res.data.isbhuser == 'yes' ? true : false,
          isChooseStore: res.data.ischoosestore == 'yes' ? true : false,
          chooseStoreId: res.data.ischoosestore == 'yes' ? res.data.choosestoreid : '',
          chooseStoreName: res.data.ischoosestore == 'yes' ? res.data.choosestorename : '',
        })

        if(res.data.isupload == 'yes' && res.data.ischoosestore == 'yes'){
          that.checkIsBHuser()
        } 
      }
    })
  },
  updataRecordUpload(){
    let that = this;
    let params = {
      id: that.data.id,
      isupload:'yes',
      uploadurl:that.data.currentImage
    }
    mrzzapi.tfzq.updataRecord(params).then(res => {
      if (res.code == 200) {

      }
    })
  },
  updataRecordStore(){
    let that = this;
    let params = {
      id: that.data.id,
      chooseStoreId:that.store.data.userInfo.storeId,
      chooseStoreName:that.store.data.userInfo.csStore
    }
    mrzzapi.tfzq.updataRecord(params).then(res => {
      if (res.code == 200) {

      }
    })
  },
  sendpoint(){
    let that = this;
    let params = {
      id: that.data.id,
      openid: that.store.data.openid
    }
    mrzzapi.tfzq.finishRecord(params).then(res => {})
  },

})