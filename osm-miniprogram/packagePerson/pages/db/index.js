import create from '../../../utils/create'
import store from '../../../store/index'
import mrzzapi from '../../../apimrzz/mrzzapi'
const exchangeGiftsApi = require('../../../apimrzz/modules/exchangeGifts')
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
  data: {
    // 页面数据
    // 1.活动数据
    getAcFail: false, // 获取活动详情失败
    emptyAc: false, // 活动为空
    acInfo: {},// 活动及盲盒信息
    // 2.当前选择得盲盒
    coastId: "",
    coastNums: 0,
    coastName: "",
    // 3.抽卡结果
    cardResult: {},

    // 页面结构控制
    // 1.显示或关闭活动规则
    showRule: false,
    // 2.显示或关闭盲盒兑换弹窗
    showCheck: false,
    // 3.抽卡动画
    showAn: false,
    // 4.结算结果
    showFinal: false,
    // 控制防抖
    clickFlag: false,

    // 抽卡动画详情
    giftBoxClass1: '',
    giftBoxClass2: '',
    showgift: true,
    showcard: false,
    card1: {
      top: 0,
      rotate: 0,
      left: 0,
      show: true,
      class: ''
    },
    card2: {
      top: 0,
      left: 0,
      rotate: 0,
      show: true,
      class: ''
    },
    card3: {
      top: 0,
      left: 0,
      rotate: 0,
      show: true,
      class: ''
    },
    card4: {
      top: 0,
      left: 0,
      rotate: 0,
      show: true,
      class: ''
    },
    clickCard: 0,
  },

  onLoad: function () {

  },

  onShow() {
    let that = this;
    app.checkLogin(function () {
      if (app.showDialog('百货双旦活动24年')) { return };
      // 活动详情
      that.getAcDetail();
    });
  },

  /**
   * 数据接口
   * 1.获得活动详情 dbActivity.getDetail
   * 2.检查是否满足兑换要求
   * 3.获取抽卡结果
   * 4.发放礼物
   * 5.更新抽奖记录的状态
   */
  // 1.获得活动详情
  getAcDetail() {
    let that = this;
    let data = {}
    mrzzapi.dbActivity.getDetail(data).then(res => {
      if (res.code == 200) {
        if (res.data == false) {
          that.setData({
            emptyAc: true
          })
        } else {
          that.setData({
            acInfo: res.data
          })
        }
      } else {
        that.setData({
          getAcFail: true,
        })
      }
    })
  },
  // 2.检查是否满足兑换要求
  checkScoreEnough() {
    let that = this;
    if (that.data.clickFlag) {
      return
    }
    that.setData({
      clickFlag: true
    })
    let data = {
      id: that.data.coastId,
      openid: that.store.data.openid,
      ac_id: that.data.acInfo.id
    }
    mrzzapi.dbActivity.checkScoreEnough(data).then(res => {
      if (res.code == 200) {
        if (res.data.status == 'role_not_match') {
          that.setData({
            clickFlag: false
          })
          app.myShowToast('不符合兑换条件')
        }
        if (res.data.status == 'sold_out') {
          that.setData({
            clickFlag: false
          })
          app.myShowToast('库存不足')
        }
        if (res.data.status == 'score_not_enough') {
          that.setData({
            clickFlag: false
          })
          app.myShowToast('积分不足，当前活动可用积分' + res.data.remark)
        }
        if (res.data.status == 'ok') {
          // 获取抽卡结果
          that.getCard()
        }
      } else {
        app.myShowToast('发生了一些问题，请稍后再试')
      }
    })
  },
  // 3.获取抽卡结果
  getCard() {
    let that = this;
    let data = {
      id: that.data.coastId,
      openid: that.store.data.openid,
      ac_id: that.data.acInfo.id,
      shopping: that.store.data.userInfo.shoppingGuide
    }
    mrzzapi.dbActivity.getLotteryResult(data).then(res => {
      if (res.code == 200) {
        if (res.data.status == 'error') {
          app.myShowToast('抽取失败，请稍后再试')
          that.setData({
            clickFlag: false
          })
        }
        if (res.data.status == 'ok') {
          // 获取抽卡结果
          that.setData({
            cardResult: res.data.prizeInfo
          }, () => {
            // 执行奖品发放
            console.log('奖品发放')
            console.log(res.data.prizeInfo)
            let gift_id = res.data.prizeInfo.gift_id
            let record_id = res.data.record_id
            that.sendGift(gift_id, record_id)
          })
        }
      } else {
        app.myShowToast('发生了一些问题，请稍后再试')
      }
    })
  },
  // 4.发放礼物
  sendGift(giftId, record_id) {
    let that = this;
    exchangeGiftsApi.addExchangeGifts(that.store.data.openid, giftId).then(res => {
      if (res.code === 1) {
        console.log("发放记录" + res.data.id)
        console.log("发放礼物成功" + giftId)

        // 更新抽卡记录
        that.updateGiftStatus(record_id, res.data.id)
        // 执行动画
        that.beforeShartLottery()
      } else {
        app.myShowToast('抽取失败，如有积分扣除联系客服处理')
      }
    }).catch(() => {
      app.myShowToast('网络异常，请稍后再试')
    })
  },
  // 5.更新抽奖记录的状态
  updateGiftStatus(record_id, exchange_id) {
    let data = {
      record_id: record_id,
      exchange_id: exchange_id
    }
    mrzzapi.dbActivity.updateGiftStatus(data).then(res => {

    })
  },


  /**
   * 页面函数
   * 1.返回上一页或者主页
   * 2.显示或关闭活动规则
   * 3.显示或关闭盲盒兑换弹窗
   * 4.执行抽卡动画
   * 5.关闭抽卡结果
   */
  // 1.返回上一页或者主页
  backPage() {
    console.log('backPage')
    wx.navigateBack({
      delta: 1,
      fail: () => {
        wx.switchTab({
          url: '/pages/home/index',
        });
      }
    });
  },
  // 2.显示或关闭活动规则
  showRule: function () {
    this.setData({
      showRule: true
    })
  },
  closeRule: function () {
    this.setData({
      showRule: false
    })
  },
  // 3.显示或关闭盲盒兑换弹窗
  exchangeGift: function (e) {
    let id = e.currentTarget.dataset.id
    let blingBoxList = this.data.acInfo.box_list
    let currPick = {}
    for (let i = 0; i < blingBoxList.length; i++) {
      if (blingBoxList[i].id == id) {
        currPick = blingBoxList[i]
      }
    }
    this.setData({
      showCheck: true,
      coastId: currPick.id,
      coastNums: currPick.score_limit,
      coastName: currPick.name
    })
  },
  closeCheck: function () {
    this.setData({
      showCheck: false
    })
  },
  // 4.执行抽卡动画
  // 动画1 关闭确认弹窗
  beforeShartLottery: function () {
    setTimeout(function () {
      this.setData({
        showAn: true,
        showCheck: false
      }, () => {
        this.setData({
          clickFlag: false
        })
        this.shartLottery()
      })
    }.bind(this), 300)
  },
  // 动画2 摇动盲盒
  shartLottery: function () {
    // 在1秒后为gift-box添加css样式shakr-box
    setTimeout(function () {
      console.log('rotate-box')
      this.setData({
        giftBoxClass1: 'rotate-box'
      }, function () {
        // 在1秒后为gift-box添加css样式shakr-box
        setTimeout(function () {
          this.setData({
            giftBoxClass2: 'fade-out',
            showgift: false,
            showcard: true,
          }, () => {
            setTimeout(function () {
              let card = ''
              // 从card1,card2,card3,card4中随机选取一个
              let random = Math.floor(Math.random() * 4)
              if (random == 0) {
                card = 'card1'
              }
              if (random == 1) {
                card = 'card2'
              }
              if (random == 2) {
                card = 'card3'
              }
              if (random == 3) {
                card = 'card4'
              }
              this.clickCard(card)
            }.bind(this), 1000)
          })
        }.bind(this), 2000)
      })
    }.bind(this), 1000)
  },
  // 动画3 抽取卡片
  clickCard: function (card) {
    // let card = e.currentTarget.dataset.id
    if (card == 'card1') {
      this.setData({
        card1: {
          top: 200,
          rotate: 45,
          show: true,
          left: 0,
          class: ''
        }
      }, function () {
        setTimeout(function () {
          this.setData({
            card2: {
              top: 0,
              rotate: 0,
              show: false,
              class: 'fade-out2',
              left: 0,
            },
            card3: {
              top: 0,
              rotate: 0,
              show: false,
              class: 'fade-out2',
              left: 0,
            },
            card4: {
              top: 0,
              rotate: 0,
              show: false,
              class: 'fade-out2',
              left: 0,
            },
            card1: {
              top: 400,
              rotate: 45,
              class: '',
              show: true,
              left: 0,
            }
          }, function () {
            setTimeout(function () {
              this.setData({
                card2: {
                  top: 0,
                  rotate: 0,
                  show: false,
                  class: '',
                  left: 0,
                },
                card3: {
                  top: 0,
                  rotate: 0,
                  show: false,
                  class: '',
                  left: 0,
                },
                card4: {
                  top: 0,
                  rotate: 0,
                  show: false,
                  class: '',
                  left: 0,
                },
                card1: {
                  top: 400,
                  rotate: 45,
                  class: 'fade-out2',
                  show: true,
                  left: 0,
                }
              }, () => {
                this.setData({
                  showcard: false,
                  showFinal: true
                })
              })
            }.bind(this), 1000)
          })
        }.bind(this), 1000)
      })
    }
    if (card == 'card2') {
      this.setData({
        card2: {
          top: 200,
          rotate: 15,
          show: true,
          left: 0,
          class: ''
        }
      }, function () {
        setTimeout(function () {
          this.setData({
            card1: {
              top: 0,
              rotate: 0,
              show: false,
              class: 'fade-out2',
              left: 0,
            },
            card3: {
              top: 0,
              rotate: 0,
              show: false,
              class: 'fade-out2',
              left: 0,
            },
            card4: {
              top: 0,
              rotate: 0,
              show: false,
              class: 'fade-out2',
              left: 0,
            },
            card2: {
              top: 400,
              rotate: 15,
              class: '',
              show: true,
              left: 50,
            }
          }, function () {
            setTimeout(function () {
              this.setData({
                card1: {
                  top: 0,
                  rotate: 0,
                  show: false,
                  class: '',
                  left: 0,
                },
                card3: {
                  top: 0,
                  rotate: 0,
                  show: false,
                  class: '',
                  left: 0,
                },
                card4: {
                  top: 0,
                  rotate: 0,
                  show: false,
                  class: '',
                  left: 0,
                },
                card2: {
                  top: 400,
                  rotate: 15,
                  class: 'fade-out2',
                  show: true,
                  left: 50,
                }
              }, () => {
                this.setData({
                  showcard: false,
                  showFinal: true
                })
              })
            }.bind(this), 1000)
          })
        }.bind(this), 1000)
      })
    }
    if (card == 'card3') {
      this.setData({
        card3: {
          top: 200,
          rotate: -15,
          show: true,
          left: 0,
          class: ''
        }
      }, function () {
        setTimeout(function () {
          this.setData({
            card1: {
              top: 0,
              rotate: 0,
              show: false,
              class: 'fade-out2',
              left: 0,
            },
            card2: {
              top: 0,
              rotate: 0,
              show: false,
              class: 'fade-out2',
              left: 0,
            },
            card4: {
              top: 0,
              rotate: 0,
              show: false,
              class: 'fade-out2',
              left: 0,
            },
            card3: {
              top: 400,
              rotate: -15,
              class: '',
              show: true,
              left: 40,
            }
          }, function () {
            setTimeout(function () {
              this.setData({
                card1: {
                  top: 0,
                  rotate: 0,
                  show: false,
                  class: '',
                  left: 0,
                },
                card2: {
                  top: 0,
                  rotate: 0,
                  show: false,
                  class: '',
                  left: 0,
                },
                card4: {
                  top: 0,
                  rotate: 0,
                  show: false,
                  class: '',
                  left: 0,
                },
                card3: {
                  top: 400,
                  rotate: -15,
                  class: 'fade-out2',
                  show: true,
                  left: 40,
                }
              }, () => {
                this.setData({
                  showcard: false,
                  showFinal: true
                })
              })
            }.bind(this), 1000)
          })
        }.bind(this), 1000)
      })
    }
    if (card == 'card4') {
      this.setData({
        card4: {
          top: 200,
          rotate: -45,
          show: true,
          left: 0,
          class: ''
        }
      }, function () {
        setTimeout(function () {
          this.setData({
            card1: {
              top: 0,
              rotate: 0,
              show: false,
              class: 'fade-out2',
              left: 0,
            },
            card3: {
              top: 0,
              rotate: 0,
              show: false,
              class: 'fade-out2',
              left: 0,
            },
            card2: {
              top: 0,
              rotate: 0,
              show: false,
              class: 'fade-out2',
              left: 0,
            },
            card4: {
              top: 400,
              rotate: -45,
              class: '',
              show: true,
              left: 20,
            }
          }, function () {
            setTimeout(function () {
              this.setData({
                card1: {
                  top: 0,
                  rotate: 0,
                  show: false,
                  class: '',
                  left: 0,
                },
                card3: {
                  top: 0,
                  rotate: 0,
                  show: false,
                  class: '',
                  left: 0,
                },
                card2: {
                  top: 0,
                  rotate: 0,
                  show: false,
                  class: '',
                  left: 0,
                },
                card4: {
                  top: 400,
                  rotate: -45,
                  class: 'fade-out2',
                  show: true,
                  left: 20,
                }
              }, () => {
                this.setData({
                  showcard: false,
                  showFinal: true
                })
              })
            }.bind(this), 1000)
          })
        }.bind(this), 1000)
      })
    }
  },
  // 5.关闭抽卡结果
  closeFinal: function () {

    this.setData({
      clickFlag: false,
      showAn: false,
      showFinal: false,
      cardResult: {},
      coastId: "",
      coastNums: 0,
      coastName: "",
      giftBoxClass1: '',
      giftBoxClass2: '',
      showgift: true,
      showcard: false,
      card1: {
        top: 0,
        rotate: 0,
        left: 0,
        show: true,
        class: ''
      },
      card2: {
        top: 0,
        left: 0,
        rotate: 0,
        show: true,
        class: ''
      },
      card3: {
        top: 0,
        left: 0,
        rotate: 0,
        show: true,
        class: ''
      },
      card4: {
        top: 0,
        left: 0,
        rotate: 0,
        show: true,
        class: ''
      },
      clickCard: 0,
    })
  },
  // 前往盲盒记录
  goRecord() {
    wx.navigateTo({
      url: '/packagePerson/pages/db/record',
    })
  },
})
