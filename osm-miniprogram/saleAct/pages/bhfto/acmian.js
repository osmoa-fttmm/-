import create from '../../../utils/create'
import store from '../../../store/index'
import mrzzapi from '../../../apimrzz/mrzzapi'
const exchangeGiftsApi = require('../../../apimrzz/modules/exchangeGifts')
const app = getApp()

create.Page(store, {
  use: [
    'isVip',          //是否会员
    'isLogin',        //成功获取个人信息
    'userInfo',       //个人信息
    'openid',
    'isTapShare',

  ],

  /**
   * 页面的初始数据
   */
  data: {
    // image
    bgUrl: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhfto/infoput/bg.png',
    logoUrl: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhfto/acmain/logo.png',
    titleUrl: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhfto/acmain/title.png',
    peopleUrl: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhfto/acmain/people.png',
    downUrl: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhfto/acmain/down.png',

    card1Url: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhfto/infoput/card1.png',
    card2Url: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhfto/infoput/card2.png',
    shanziUrl: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhfto/infoput/shanzi.png',
    bxt1Url: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhfto/infoput/bxt1.png',
    bxt2Url: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhfto/infoput/bxt2.png',

    isfromSend: false,
    scene: '',
    qrDetail: {},         // 二维码详情
    sendDetail: {},       // 订单详情

    isHaveNums: false,
    nums: 0,
    orderMode: '', // 2 已被领取 3部分领取 4 领取成功 5 未找到赠送记录

    // 库存
    gift1Nums: 1,
    gift2Nums: 1,
    gift3Nums: 1,
    gift4Nums: 1,
    gift5Nums: 1,
    giftNumsList: [],

    lotteryGift: {},

    showAn: false,
    // 控制防抖
    clickFlag: false,
    showgift: true,
    showcard: false,
    // 抽卡动画详情
    giftBoxClass1: '',
    giftBoxClass2: '',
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
    // 4.结算结果
    showFinal: false,

    exchangeId: '',

    subKey:false
  },

  onLoad(options) {
    let that = this;
    if (options) {
      if (!options.scene) {
        that.setData({
          isfromSend: false
        });
      } else {
        that.setData({
          scene: options.scene,
          isfromSend: true
        });
      }

    }
  },

  onShow() {
    let that = this;
    app.checkLogin(function () {
      if (app.showDialog('百货2025年3月周边抽奖活动')) { return };
      // 获取二维码详情
      that.getQrDetail();
      that.checkNums();
    });
  },

  toinfoput() {
    let that = this;
    wx.navigateTo({
      url: '/saleAct/pages/bhfto/infoput'
    })
  },

  // 获得二维码信息详情
  getQrDetail() {
    let that = this
    if (that.data.scene == '' || that.data.scene == null || that.data.isfromSend == false) {
      return;
    }
    // 检查是否为vip
    if (that.store.data.isVip == false) {
      wx.showModal({
        title: '提示',
        content: '尚未成为小程序粉丝，无法参与活动，请先注册',
        showCancel: false,
        success(res) {
          if (res.confirm) {
            wx.switchTab({
              url: '/pages/home/index'
            });
            return
          }
        }
      })
      return
    }
    let odata = {
      id: that.data.scene
    }
    mrzzapi.qr.getQrDetail(odata).then(res => {
      if (res.code == 200) {
        that.setData({
          qrDetail: res.data
        })

        // 去更新订单
        that.updateOrder(res.data.record_id)
        console.log('qrDetail:', res.data)
      } else {
        wx.showModal({
          title: '提示',
          content: '服务器开小差了，请稍后再试~',
          showCancel: false,
          success(res) {
            if (res.confirm) {
              wx.switchTab({
                url: '/pages/home/index'
              });
            }
          }
        })
      }
    })
  },


  updateOrder(order_id) {
    let that = this;
    let odata = {
      order_id: order_id,
      getphone: that.store.data.userInfo.phone
    }
    mrzzapi.bhfto.updateSendRecord(odata).then(res => {
      if (res.code == 200) {
        that.setData({
          orderMode: res.data
        })

        wx.showToast({
          title: res.data == '2' ? '次数已领取' : res.data == '3' ? '次数部分领取' : res.data == '4' ? '领取成功' : '未找到赠送记录',
          icon: 'none',
          duration: 2000
        })

        that.checkNums();

      } else {
        wx.showModal({
          title: '提示',
          content: '服务器开小差了，请稍后再试~',
          showCancel: false,
          success(res) {
            if (res.confirm) {
              wx.switchTab({
                url: '/pages/home/index'
              });
            }
          }
        })
      }
    })
  },


  checkNums() {
    let that = this;
    let odata = {
      getphone: that.store.data.userInfo.phone
    }
    mrzzapi.bhfto.isHaveNums(odata).then(res => {
      if (res.code == 200) {

        if (res.data) {
          that.setData({
            isHaveNums: true,
            nums: res.data
          })
        }
        that.numsRelationCity();
      }
    })
  },

  numsRelationCity() {
    let that = this;
    let odata = {
      getphone: that.store.data.userInfo.phone
    }
    mrzzapi.bhfto.numsRelationCity(odata).then(res => {
      if (res.code == 200) {
        that.setData({
          giftNumsList: res.data,
        })
      }
    })
  },

  startLottery(e) {
    let that = this;
    let nums = e.currentTarget.dataset.nums;
    console.log(that.data.subKey)
    if(that.data.subKey){
      return
    }
    if (nums == 0) {
      wx.showToast({
        title: '次数不足',
        icon: 'none',
        duration: 2000
      })
      return;
    }
    let relaitonid = e.currentTarget.dataset.relaitonid;
    let storeid = e.currentTarget.dataset.storeid;
    let phone = e.currentTarget.dataset.phone;
    let odata = {}
    odata.relaiton_id = relaitonid;
    odata.phone = phone;
    odata.openid = that.store.data.openid;
    odata.store_id = storeid;
    that.setData({
      subKey:true
    })
    // 获得中奖结果
    mrzzapi.bhfto.initLotteryRecord(odata).then(res => {
      
      if (res.code == 200) {
        if(res.data.init && res.data.lottery){

          // 去发放礼品
          that.setData({
            lotteryGift: res.data.giftDetail,
          })

          that.sendGift(res.data.giftDetail.id, res.data.record_id)
        }else{
          that.setData({
            subKey:false
          })
          app.myShowToast('抽奖订单生成失败，请稍后再试');
          return
        }

      } else {
        wx.showModal({
          title: '提示',
          content: '服务器开小差了，请稍后再试~',
          showCancel: false,
          success(res) {
            if (res.confirm) {
         
            }
          }
        })
      }
    })
  },
  sendGift(giftId, record_id) {
    let that = this;
    exchangeGiftsApi.addExchangeGifts(that.store.data.openid, giftId).then(res => {
      if (res.code === 1) {
        // 更新抽卡记录
        that.updateGiftStatus(record_id, res.data.id, '2')
        // 执行动画
        that.beforeShartLottery()
        that.numsRelationCity();

        that.setData({
          exchangeId: res.data.id
        })
      } else {
        // 更新抽卡记录异常为4
        that.updateGiftStatus(record_id, '1', '4')
        if (res.code === 0) {
          app.myShowToast('工作人员无法参与抽奖')
        } else {
          app.myShowToast('抽取失败，如有次数扣除请联系客服')
        }
        that.setData({
          subKey: true
        })
      }
    }).catch(() => {
      app.myShowToast('网络异常，请稍后再试')
    })
  },

    updateGiftStatus(record_id, exchange_id, status) {
      let data = {
        record_id: record_id,
        exchange_id: exchange_id,
        status: status
      }
      mrzzapi.bhfto.updateGiftStatus(data).then(res => {
  
      })
    },
  

  // 抽卡
  beforeShartLottery: function () {
    setTimeout(function () {
      this.setData({
        showAn: true
      }, () => {
        this.setData({
          clickFlag: false,
            subKey:false
        })
        this.shartLottery()
      })
    }.bind(this), 300)
  },
  // 动画2 摇动盲盒
  shartLottery: function () {
    // 在1秒后为gift-box添加css样式shakr-box
    setTimeout(function () {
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
  closeFinal: function () {

    this.setData({
      clickFlag: false,
      subKey:false,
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
  moreClick: function () {
    this.setData({
      showAn: false,
      showFinal: false,
      cardResult: {},
      clickFlag: false,
      subKey:false,
    }, () => {
      this.setData({
        showCheck: true,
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
    })
  },

  toVerification() {
    wx.navigateTo({
      url: '/pages/integral/changeDetail?id='+this.data.exchangeId,
    })
  },
})