import create from '../../utils/create'
import store from '../../store/index'
import subapi from '../../api/subapi'
import mrzzapi from '../../apimrzz/mrzzapi';
const moment = require('../../utils/moment.min.js');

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
    'userIdentity',   //用户身份
    'inviteOpenid',   //邀请人openid
    'openid',
    'siteResources',
    'deviceModel',     //设备型号
    'isTapShare',
    'settingBtnshow',
    'isWxChat'
  ],

  /**
   * 页面的初始数据
   */
  data: {
    templateId: '', //模板id
    pageTitle: '拉新有礼',
    showDiv: false,               //显示页面
    activityId: '',               //活动id
    actTitle: '',                 //活动标题
    pullNumBg: '',                //活动图片
    pullAllNum: 0,                //需要拉新人数
    pullNum: 0,                   //成功拉新人数
    actTime: '',                  //活动时间
    posterBg: '',                 //海报背景图
    isLayer: false,               //显示活动规则浮层
    ruleTexts: '',                //活动规则
    showPoster: false,            //显示海报浮层
    imgDraw: {},                  //绘制图片的大对象
    qrcode: '',                   //海报二维码
    posterPath: '',               //生成的海报
    saveKey: true,                //保存海报开关
    isAddJoin: false,
    isSuccess: false,             //完成拉新
    showSucLayer: false,          //完成拉新浮层
    myAward: 0,                   //完成活动奖励
    newChoice: '',                //活动类型  1 限时拉新   2 日常拉新 
    shareImage: '',
    intoTime: '',                  //进入页面时间
    showLayerText: false,          //显示完成浮层文案
    guidePartake: 1,               //导购是否可参与    1 可参与   2 不可参与
    showIconMask: false,
    noCanJoin: false,          //不满足千人前面
    tag: {
      in: '2309dd7e039f40f3a30b7deb81d29aad',
      register: '07f07005eded4e9e928d6487c2c77184'
    },
    baseUrl: 'https://mrzz.osmyxy.com',
    route: {
      insertFansTag: '/zfs/fans_tag/insertFansTag',
      isExistFansTag: '/zfs/fans_tag/isExistFansTag'
    },
    showQrcode: false,        //显示二维码
    qrcode: '',               //二维码
    isHaveTag: false,         //是否打过标签
    steps: [
      {
        text: '无',
        desc: '邀请0人',
      },
      {
        text: '柜台护理券',
        desc: '邀请1人',
      },
      {
        text: '云朵面膜券',
        desc: '邀请2人',
      },
      {
        text: '黄金面膜券',
        desc: '邀请3人',
      }
    ],
    active: 0,
    isDZPullNewActivity: false, //是否是德州0919拉新活动
    isSendStepOTwoPrice: false,     //是否发送过第二步的奖励
    isWriteOffSteptwoPrice: false, //是否核销过第二步的奖励 如果核销过则不再发送第三步的奖励
    gift_ids: [
      '352a29c10f2f474c9353b25e991df222'
    ],
    gift_ids_two: [
      '352a29c10f2f474c9353b25e991df222',
      '75f96724611143a0a6cde6ea4cae493e'
    ],
    gift_ids_all: [
      '352a29c10f2f474c9353b25e991df222',
      '75f96724611143a0a6cde6ea4cae493e',
      'd542e8938e5f40bb83297829471203c5'
    ],
    subActivityText: "邀好友 得好礼",
    sharePullNewList: [
      {
        'headimgurl': 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/89d1a761-d073-4703-8a36-e64591a2bbcd.png'
      },
      { 'headimgurl': 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/89d1a761-d073-4703-8a36-e64591a2bbcd.png' },
      { 'headimgurl': 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/89d1a761-d073-4703-8a36-e64591a2bbcd.png' }
    ],
    dZPullNewNums: 0,
    isTime: false
  },
  // 打标签
  addTag(user_tag_id) {
    let that = this;
    let _url = that.data.baseUrl + that.data.route.insertFansTag;
    wx.request({
      url: _url,
      data: {
        user_tag_id: user_tag_id,
        openid: that.store.data.userInfo.openid
      },
      header: { 'content-type': 'application/json' },
      method: 'POST',
      enableHttp2: true,
      dataType: 'json',
      responseType: 'text',
      success: (result) => {

      }
    });
  },
  //显示规则浮层
  showLayer() {
    if (app.showDialog('拉新活动页')) { return };
    this.setData({
      isLayer: true
    })
  },

  //查看奖励
  goAward() {
    this.setData({
      showSucLayer: false
    })
    wx.navigateTo({
      url: '/pages/personal/myPrize?tabidx=0',
    })
  },

  //统计参与人数
  addActJoinNum() {
    let that = this;
    if (that.data.isAddJoin) { return }
    app.addActJoinNum(that.data.activityId, that.store.data.openid, function () {
      that.data.isAddJoin = true
    })
  },

  //获取活动详情
  getActDetail() {
    let that = this;
    subapi.activitys.getActDetail({ id: that.data.activityId }).then(function (res) {
      if (res.err == 0) {
        if (res.data) {
          let isDZPullNewActivity = false;
          let subActivityText = "邀好友 得好礼"
          if (that.data.activityId == '9652f4701e9a484ba238a55ddcbc92b0') {
            isDZPullNewActivity = true;
            subActivityText = "到店任意消费享好礼"
          }
          // 9da7088ecc874f5fbe0c6827e85ffebd
          that.setData({
            guidePartake: res.data.guidePartake,
            actTitle: res.data.title,
            pullNumBg: res.data.insideChart,
            posterBg: res.data.praiseImage,
            actTime: res.data.newChoice == 1 ? moment(res.data.startTime).format('YYYY.M.D') + '-' + moment(res.data.endTime).format('YYYY.M.D') : '',
            myAward: res.data.integralValue,
            newChoice: res.data.newChoice,
            ruleTexts: res.data.activityRule || '',
            templateId: res.data.templateId || '',
            isDZPullNewActivity: isDZPullNewActivity,
            subActivityText: subActivityText
          })

          // 埋点
          mrzzapi.template.getTemplateName({ templateId: res.data.templateId }).catch(function() {})
          that.data.shareImage = res.data.shareImage;
          that.data.pullAllNum = res.data.activityValue;
          app.checkTime(res.data);           //判断下线、开始、结束
          if (app.checkJoinAct(res.data, 1)) { that.data.noCanJoin = true };      //判断是否有权限参与
          that.store.data.isJumpWxChat = res.data.isJumpWechatQrCode == 1 ? true : false;
          app.checkCustomer(res.data, 1, function (res) {
            !res && (that.data.noCanJoin = true);
          })
          if (app.showIconMask(res.data)) {
            that.setData({
              showIconMask: true
            })
          }
          that.getPullNewNum();
          that.getActIsComplete();

          if (that.data.isDZPullNewActivity) {
            that.getSharePullNewList()
          }
        }
      } else {
        if (res.msg.indexOf('限专属会员参与') != -1) {
          if (res.err == '601') {
            app.getWxChatDetail(that.data.activityId, 1, function (back) {
              if (back == 1) {
                that.store.data.isWxChat = false;
                that.store.data.isJumpWxChat = true;
              }
              app.noJoinDialog()
            })
          } else {
            app.noJoinDialog()
          }
        } else {
          app.myShowToast(res.msg);
        }
      }
      let createAt = that.store.data.userInfo.createAt
      // 是否大于2024年5月25日0点
      // 2024-05-11T09:05:01 是否大于2024年5月25日0点
      let isTime = moment(createAt).isAfter('2024-05-25T00:00:00')
      console.log(isTime)
      if (isTime) {
        that.setData({
          isTime: true
        })
        console.log('大于2024年5月25日0点')
      } else {
        that.setData({
          isTime: false
        })
        console.log('小于2024年5月25日0点')
      }

      if(isTime && that.data.activityId == '9652f4701e9a484ba238a55ddcbc92b0'){
        // 禁用右上角分享
        wx.hideShareMenu()
      }
      console.log(that.store.data.userInfo.createAt)
    })
  },

  getSharePullNewList() {
    let that = this;
    let odata = {
      activity_id: that.data.activityId,
      openid: that.store.data.openid
    }
    mrzzapi.tmp.getSharePullNewList(odata).then(function (res) {
      console.log(res)
      console.log('拉新列表')
      if (res.code == 200) {
        if (res.data.length > 0) {
          // 根据length的长度判断替换的头像
          let sharePullNewList = res.data.length;
          let arr = [];
          for (let i = 0; i < sharePullNewList; i++) {
            arr.push({ 'headimgurl': res.data[i].headimgurl })
          }
          // 不足3个的用默认头像补齐
          if (sharePullNewList < 3) {
            for (let i = 0; i < 3 - sharePullNewList; i++) {
              arr.push({ 'headimgurl': 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/89d1a761-d073-4703-8a36-e64591a2bbcd.png' })
            }
          }

          if (sharePullNewList == 1) {
            console.log('给被拉新的用户发送奖励 1个人')
            // 给第一个用户发送奖励 352a29c10f2f474c9353b25e991df222
            let gift_id = '352a29c10f2f474c9353b25e991df222';
            let fansId = res.data[0].openid;
            let odata = {
              fansId: fansId,
              giftId: gift_id,
              exchangeStatus: '1',
            }
            subapi.integral.addExchangeGift(odata).then(function (res) {

            })
          }
          if (sharePullNewList == 2) {
            console.log('给被拉新的用户发送奖励 2个人')
            // 给第一个用户发送奖励 352a29c10f2f474c9353b25e991df222
            let gift_id = '352a29c10f2f474c9353b25e991df222';
            let fansId = res.data[0].openid;
            let odata = {
              fansId: fansId,
              giftId: gift_id,
              exchangeStatus: '1',
            }
            subapi.integral.addExchangeGift(odata).then(function (res) {

            })
            // 给第二个用户发送奖励 75f96724611143a0a6cde6ea4cae493e
            let gift_id_two = '75f96724611143a0a6cde6ea4cae493e';
            let fansId_two = res.data[1].openid;
            let odata_two = {
              fansId: fansId_two,
              giftId: gift_id_two,
              exchangeStatus: '1',
            }
            subapi.integral.addExchangeGift(odata_two).then(function (res) {

            })
          }
          if (sharePullNewList == 3) {
            console.log('给被拉新的用户发送奖励 3个人')
            // 给第一个用户发送奖励 352a29c10f2f474c9353b25e991df222
            let gift_id = '352a29c10f2f474c9353b25e991df222';
            let fansId = res.data[0].openid;
            let odata = {
              fansId: fansId,
              giftId: gift_id,
              exchangeStatus: '1',
            }
            subapi.integral.addExchangeGift(odata).then(function (res) {

            })
            // 给第二个用户发送奖励 75f96724611143a0a6cde6ea4cae493e
            let gift_id_two = '75f96724611143a0a6cde6ea4cae493e';
            let fansId_two = res.data[1].openid;
            let odata_two = {
              fansId: fansId_two,
              giftId: gift_id_two,
              exchangeStatus: '1',
            }
            subapi.integral.addExchangeGift(odata_two).then(function (res) {

            })
            // 给第三个用户发送奖励 d542e8938e5f40bb83297829471203c5
            let gift_id_all = 'd542e8938e5f40bb83297829471203c5';
            let fansId_all = res.data[2].openid;
            let odata_all = {
              fansId: fansId_all,
              giftId: gift_id_all,
              exchangeStatus: '1',
            }
            subapi.integral.addExchangeGift(odata_all).then(function (res) {

            })
          }
          that.setData({
            sharePullNewList: arr,
            dZPullNewNums: sharePullNewList
          })
        } else {
        }
      }
    }
    )
  },

  //新增活动完成记录
  addActComplete() {
    let that = this;
    subapi.activitys.addActComplete({
      openid: that.store.data.openid,
      activityId: that.data.activityId,
      type: 3
    }).then(function (res) {
      if (res.err == 0) {
        if (that.data.isDZPullNewActivity == true) {
          that.setData({
            showSucLayer: false
          })
        } else {
          that.setData({
            showSucLayer: (that.store.data.userIdentity && that.store.data.userIdentity != 2 && that.data.guidePartake == 2) ? false : true
          })
        }

      } else {
        app.myShowToast(res.msg);
      }
    })
  },

  //获取活动是否已完成
  getActIsComplete() {
    let that = this;
    subapi.activitys.getActIsComplete({
      openid: that.store.data.openid,
      activityId: that.data.activityId,
      type: 3
    }).then(function (res) {
      if (res.err == 0) {
        that.setData({
          isSuccess: res.data,
          showSucLayer: false,
        })
        if (that.data.isDZPullNewActivity == true) {
          if (that.data.pullNum == 1) {
            that.setData({
              active: 1
            })
          }
          if (that.data.pullNum == 2) {
            that.setData({
              active: 2
            })
          }
          if (that.data.pullNum >= 3) {
            that.setData({
              active: 3
            })
            that.addActComplete()
          }
        } else {
          if (that.data.pullNum >= that.data.pullAllNum && !res.data) {
            that.addActComplete()
          }
        }

      } else {
        app.myShowToast(res.msg);
      }
    })
  },

  //显示完成浮层内容
  showLayerText() {
    let active = this.data.active;
    this.setData({
      showLayerText: true,
      active: 2
    })
  },

  //获取当前拉新数量
  getPullNewNum() {
    console.log('获取当前拉新数量')
    let that = this;
    let odata = {
      activityId: that.data.activityId,
      invitePeople: that.store.data.openid
    };
    subapi.activitys.getPullNewNum(odata).then(function (res) {
      console.log(res)
      if (res.err == 0) {
        that.setData({
          pullNum: res.data || 0,
          active: res.data == 0 ? 0 : res.data == 1 || res.data == 2 ? 1 : 2,
          isSuccess: res.data >= that.data.pullAllNum ? true : false,
          showDiv: true
        })
        // res.data = 4;
        if (that.data.isDZPullNewActivity == true) {
          console.log('执行逻辑')

          if (res.data == 0) {
            console.log('拉新0人，不发奖励')
          } else if (res.data == 1) {
            // 拉新一人
            console.log('拉新1人，发奖励')

            // 发送第二步的奖励
            let gift_ids = that.data.gift_ids;
            // 循环发送
            gift_ids.forEach(element => {
              let odata = {
                fansId: that.store.data.openid,
                giftId: element,
                exchangeStatus: '1',
              }
              subapi.integral.addExchangeGift(odata).then(function (res) {

              })
            });
            that.setData({
              active: 1
            })
          } else if (res.data == 2) {
            // 发送第二步的奖励
            let gift_ids = that.data.gift_ids_two;
            // 循环发送
            gift_ids.forEach(element => {
              let odata = {
                fansId: that.store.data.openid,
                giftId: element,
                exchangeStatus: '1',
              }
              subapi.integral.addExchangeGift(odata).then(function (res) {

              })
            });
            that.setData({
              active: 2
            })
          } else {
            // 发送第二步的奖励
            let gift_ids = that.data.gift_ids_all;
            // 循环发送
            gift_ids.forEach(element => {
              let odata = {
                fansId: that.store.data.openid,
                giftId: element,
                exchangeStatus: '1',
              }
              subapi.integral.addExchangeGift(odata).then(function (res) {

              })
            });
            let steps = [
              {
                text: '无',
                desc: '邀请0人',
              },
              {
                text: '柜台护理券',
                desc: '邀请1人',
              },
              {
                text: '云朵面膜券',
                desc: '邀请2人',
              },
              {
                text: '黄金面膜券',
                desc: '已完成',
              }
            ]
            that.setData({
              active: 3,
              steps: steps
            })
            that.getActIsComplete();

          }
        }
      } else {
        app.myShowToast(res.msg);
      }
    })
  },

  //生成scene短码
  creatQrScene() {
    let that = this;
    let odata = {
      openid: that.store.data.openid,
      recordId: that.data.activityId,
      storeId: that.store.data.userInfo.storeId,
      type: 2
    };
    subapi.home.creatQrScene(odata).then(function (res) {
      if (res.err == 0) {
        if (res.data) {
          that.getQrcode(res.data.id);
        }
      } else {
        app.myShowToast(res.msg);
      }
    })
  },

  //获取二维码
  getQrcode(scene) {
    let that = this;
    let odata = {
      path: 'pages/share/index',
      scene: scene
    };
    subapi.home.createQrCode(odata).then(function (res) {
      let qr = res.data ? ('data:image/png;base64,' + res.data) : that.store.data.siteResources.qrcode;
      that.setData({
        qrcode: qr
      })
      wx.getImageInfo({
        src: that.data.posterBg,
        success(res) {
          let _scale = (res.width / res.height).toFixed(2);
          let imgH = Math.ceil(520 / _scale);
          let boxH = imgH + 310;
          that.setData({
            imgDraw: {
              width: '560rpx',
              height: boxH + 'rpx',
              background: '#ffffff',
              borderRadius: '28rpx',
              views: [
                {                                       //大图
                  type: 'image',
                  url: that.data.posterBg,
                  css: {
                    top: '20rpx',
                    left: '20rpx',
                    right: '20rpx',
                    width: '520rpx',
                    height: imgH + 'rpx',
                    borderRadius: '28rpx',
                  }
                },
                {                                       //头像
                  type: 'image',
                  url: that.store.data.userInfo.headimgurl,
                  css: {
                    top: (imgH - 60) + 'rpx',
                    left: '44rpx',
                    width: '60rpx',
                    height: '60rpx',
                    borderRadius: '50%',
                  }
                },
                {                                        //昵称
                  type: 'text',
                  text: that.store.data.userInfo.nickName,
                  css: {
                    top: (imgH - 44) + 'rpx',
                    left: '128rpx',
                    height: '60rpx',
                    align: 'left',
                    fontSize: '24rpx',
                    color: '#ffffff'
                  }
                },
                {                                        //# 欧诗漫
                  type: 'text',
                  text: '# 欧诗漫',
                  css: {
                    top: (imgH + 68) + 'rpx',
                    left: '20rpx',
                    width: '330rpx',
                    maxLines: 1,
                    fontSize: '24rpx',
                    color: '#52627D',
                    textAlign: 'center'
                  }
                },
                {                                        //主题
                  type: 'text',
                  text: that.data.actTitle,
                  css: {
                    top: (imgH + 101) + 'rpx',
                    left: '20rpx',
                    width: '330rpx',
                    maxLines: 1,
                    fontSize: '46rpx',
                    color: '#52627D',
                    textAlign: 'center'
                  }
                },
                {                                        //线条
                  type: 'rect',
                  css: {
                    top: (imgH + 165) + 'rpx',
                    left: '175rpx',
                    width: '30rpx',
                    height: '2rpx',
                    backgroundColor: '#52627D',
                  }
                },
                {                                        //拉新得好礼
                  type: 'text',
                  text: '拉新得好礼',
                  css: {
                    top: (imgH + 181) + 'rpx',
                    left: '20rpx',
                    width: '330rpx',
                    maxLines: 1,
                    height: '46rpx',
                    lineHeight: '46rpx',
                    fontSize: '24rpx',
                    color: '#52627D',
                    textAlign: 'center'
                  }
                },
                {                                        //活动时间
                  type: 'text',
                  text: that.data.actTime ? '活动时间：' + that.data.actTime : '',
                  css: {
                    top: (imgH + 243) + 'rpx',
                    left: '20rpx',
                    height: '46rpx',
                    fontSize: '24rpx',
                    lineHeight: '46rpx',
                    color: '#52627D'
                  }
                },
                {                                        //二维码
                  type: 'image',
                  url: that.data.qrcode,
                  css: {
                    top: (imgH + 81) + 'rpx',
                    right: '20rpx',
                    width: '140rpx',
                    height: '140rpx'
                  }
                },
              ]
            }
          })
        }
      })
    })
  },

  //生成海报
  creatPoster() {
    let that = this;
    wx.showLoading({
      title: '海报生成中',
      mask: true
    })
    that.creatQrScene();
    that.addActJoinNum();
  },

  onImgOK(e) {
    let that = this;
    app.uploadMyFile(e.detail.path).then(function (res) {
      let res2 = JSON.parse(res.data);
      if (res2.err == 0) {
        let odata = {
          recordId: that.data.activityId,
          openid: that.store.data.openid,
          type: 2,
          imgs: res2.data
        };
        app.addForward(odata, function (res3) {
          wx.hideLoading();
          that.setData({
            posterPath: res3.data.imgs,
            showPoster: true
          })
        });
      } else if (res2.err == 87014) {
        app.myShowToast('内容含有违法违规内容');
      } else {
        app.myShowToast(res2.msg);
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

  //关闭保存海报浮层
  closePoster(e) {
    if (!e.target.dataset.name) {
      this.setData({
        showPoster: false,
      })
    }
  },

  //保存图片
  saveImg() {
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
      src: that.data.posterPath,
      success(res) {
        wx.saveImageToPhotosAlbum({
          filePath: res.path,
          success: function () {
            app.myShowToast('保存成功', 'success');
            wx.hideLoading();
            that.data.saveKey = true;
            that.store.data.settingBtnshow = false;
            that.setData({
              showPoster: false
            })
          },
          fail: function () {
            app.myShowToast('保存失败', 'error');
            wx.hideLoading();
            that.data.saveKey = true;
          }
        })
      }
    })
  },

  //停留时长监测
  stopTime() {
    let _time = Math.ceil((moment(new Date()).valueOf() - this.data.intoTime) / 1000);
    app.addDurationForward(this.data.activityId, this.store.data.openid, _time, 2);
  },

  clickMask() {
    if (app.showDialog('拉新活动页')) { return };

    if (this.data.noCanJoin) { app.noJoinDialog(); return };
    if (this.store.data.userIdentity && this.store.data.userIdentity != 2 && this.data.guidePartake == 2) {
      app.myShowToast('抱歉，该活动工作人员不可参与')
    }
  },

  // 是否具备某标签
  hasTag(tag) {
    let that = this;
    let _data = {
      openid: wx.getStorageSync('openid'),
      user_tag_id: tag
    }
    wx.request({
      url: that.data.baseUrl + that.data.route.isExistFansTag,
      data: _data,
      header: { 'content-type': 'application/json' },
      method: 'POST',
      dataType: 'json',
      responseType: 'text',
      success: (result) => {

        if (result.data.data) {
          that.setData({
            isHaveTag: true
          })

          that.showQrcode(that.store.data.userInfo.storeId);
        }
      },
      fail: () => { },
      complete: () => { }
    });
  },

  //关闭结果浮层
  closeResult() {
    this.setData({
      showResult: false
    })
  },

  // 关闭选择门店弹窗
  onCloseStorePopup() {
    let that = this;
    that.setData({
      showQrcode: false
    });
  },

  // 展示二维码弹窗
  showQrcode(storeid) {
    // 获取对应门店的二维码
    let that = this;
    let _url = that.data.baseUrl + '/api/tmp/getQrcodeByStoreId/store_id/' + storeid;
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
          showQrcode: true
        });
      }
    });
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    let that = this;
    app.checkLogin(function () {
      // 登录成功后，打上登录标签
      let _user_tag_id = that.data.tag.in;
      that.addTag(_user_tag_id);
      if (options) {
        if (options.source == 'login') {
          // 登录成功后，打上登录标签
          if (
            that.store.data.userInfo.storeId == '8e91afe2b80049f896c271d50bf55a3f' ||
            that.store.data.userInfo.storeId == 'cf329e7cd8f3463c9df2ed547a923268' ||
            that.store.data.userInfo.storeId == 'e48ffa72de1f4858bd4b48c839552285' ||
            that.store.data.userInfo.storeId == '8f3e1295ad104b649e3aec6bebd09eb5'
          ) {
            let _user_tag_id = that.data.tag.register;

            that.addTag(_user_tag_id);
          }
        }
        that.hasTag('07f07005eded4e9e928d6487c2c77184');
      }
    });
    app.checksetting();


  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow: function () {
    let that = this;
    let pages = getCurrentPages();
    let currPage = pages[pages.length - 1];
    that.data.intoTime = moment(new Date()).valueOf();
    that.data.activityId = (currPage.options && currPage.options.id) || '';
    that.store.data.activityId = (currPage.options && currPage.options.id) || that.store.data.activityId;
    that.store.data.inviteOpenid = (currPage.options && currPage.options.inviteOpenid) || that.store.data.inviteOpenid;
    app.checkLogin(function () {
      that.getActDetail();
      app.addActVisit(that.data.activityId, that.store.data.openid);
      // 判断是否含有07f07005eded4e9e928d6487c2c77184标签
      // if(that.hasTag('07f07005eded4e9e928d6487c2c77184')){
      //   that.showQrcode(that.store.data.userInfo.storeId);
      // }
    })

  },

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide: function () {
    this.stopTime();
  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload: function () {
    this.stopTime();
  },

  notAllowShare() {
    app.myShowToast('抱歉，新用户不可参与')
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage: function (res) {
    let that = this;

      that.store.data.isTapShare = true;
      that.addActJoinNum();
      app.addActivityForward(that.data.activityId, that.store.data.openid);
      var _path = '/pages/home/index?redirectUrl=' + encodeURIComponent("/pages/activity/pullNew") + '&inviteOpenid=' + that.store.data.openid + '&id=' + that.data.activityId + (that.store.data.userInfo.storeId ? '&storeId=' + that.store.data.userInfo.storeId : '');
      return {
        title: that.data.actTitle,
        path: _path,
        imageUrl: that.data.shareImage || that.store.data.siteResources.shareImg
      }
    
  }

})