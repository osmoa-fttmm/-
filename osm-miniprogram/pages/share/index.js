import create from '../../utils/create'
import store from '../../store/index'
import subapi from '../../api/subapi'

//获取应用实例
const app = getApp()

create.Page(store, {
  use: [
    'userInfo',       //个人信息
  ],

  /**
   * 页面的初始数据
   */
  data: {

  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    let that = this;
    if (options && options.scene) {
      app.checkLogin(function () {
        subapi.home.getappletsNo({ id: options.scene }).then(function (res) {
          if (res.err == 0 && res.data) {
            let redirectUrl;
            if (res.data.type == '1'){             //稿件海报
              redirectUrl = '/pages/home/detail'
            } else if (res.data.type == '2'){      //拉新海报
              redirectUrl = '/pages/activity/pullNew'
            } else if (res.data.type == '3') {     //砍价广场海报
              redirectUrl = '/saleAct/pages/bargain/index/index'
            } else if (res.data.type == '4') {     //砍价发起页海报
              redirectUrl = '/saleAct/pages/bargain/helper/index'
            } else if (res.data.type == '5') {     //拼团广场海报
              redirectUrl = '/saleAct/pages/collage/index/index'
            } else if (res.data.type == '6') {     //拼团发起页海报
              redirectUrl = (res.data.collageOpenid == that.store.data.userInfo.openid) ? '/saleAct/pages/collage/collageStart/index' : '/saleAct/pages/collage/joins/index'
            } else if (res.data.type == '7') {     //盲盒海报
              redirectUrl = '/saleAct/pages/blindBox/index/index'
            } else if (res.data.type == '8') {     //抽奖海报
              redirectUrl = '/pages/activity/lottery'
            } else if (res.data.type == '9') {     //游戏中心海报
              redirectUrl = '/pages/games/index'
            } else if (res.data.type == '10') {     //任务中心海报
              redirectUrl = '/pages/taskCenter/index/index'
            } else if (res.data.type == '11') {     //推广中心海报
              redirectUrl = '/saleAct/pages/promotion/index/index'
            } else if(res.data.type == '12'){       //积分兑换海报
              redirectUrl = '/pages/integral/prefecture'
            } else if(res.data.type == '13'){       //新品预约海报
              redirectUrl = '/pages/subscribe/newProduct/index'
            } else if(res.data.type == '14'){       //护理预约海报
              redirectUrl = '/pages/subscribe/nurse/index'
            }else if(res.data.type == '16'){       //话题中心海报
              redirectUrl = '/pages/home/themeHub/index'
            }else if(res.data.type == '15'){       //渠道进入小程序
              that.store.data.channelType = res.data.channelType;
              that.store.data.registerChannel = res.data.registerChannel;
              wx.switchTab({
                url: '/pages/home/index',
              })
              return
            }else if(res.data.type == '18'){       //话题中心海报
              redirectUrl = '/game/pages/game/index'
            }else if(res.data.type == '24'){       //我敲蚌游戏
              redirectUrl = '/packagePerson/pages/muyu/index'
            }else if(res.data.type == '25'){       //肌肤测试
              redirectUrl = '/skinTest/pages/skinTest/index'
            }else if(res.data.type == '26'){       //礼品赠送
              redirectUrl = '/packagePerson/pages/transfer/gift'
            }else if(res.data.type == '27'){       //24年中秋活动（已下线）
              wx.showToast({ title: '活动已结束', icon: 'none', duration: 2000 })
              setTimeout(function () { wx.switchTab({ url: '/pages/home/index' }) }, 1500)
              return
            }else if(res.data.type == '40'){       //肌肤测试
              redirectUrl = '/packagePerson/pages/ai/picturn'
            }else if(res.data.type == '28'){       //24年国庆活动（已下线）
              wx.showToast({ title: '活动已结束', icon: 'none', duration: 2000 })
              setTimeout(function () { wx.switchTab({ url: '/pages/home/index' }) }, 1500)
              return
            }else if(res.data.type == '29'){       //24年双十一活动（已下线）
              wx.showToast({ title: '活动已结束', icon: 'none', duration: 2000 })
              setTimeout(function () { wx.switchTab({ url: '/pages/home/index' }) }, 1500)
              return
            }else if(res.data.type == '50'){       //25年3月周边抽奖
              redirectUrl = '/saleAct/pages/bhfto/acmian'
            }else if(res.data.type == '51'){       //25年3月周边赠送（钥匙扣）
              redirectUrl = '/packagePerson/pages/activity/dzcjkey'
            }else if(res.data.type == '52'){       //25年3月签到礼
              redirectUrl = '/saleAct/pages/bhftsignin/acmain'
            }else if(res.data.type == '53'){       //25年美白季
              redirectUrl = '/saleAct/pages/bhembj/index'
            }else if(res.data.type == '54'){       //25年9月百货大中小促专属引流活动 
              redirectUrl = '/packagePerson/pages/activity/sweepCodeLottery'
            }
            if(!that.store.data.userInfo.storeId && res.data.storeId){ 
              that.store.data.userInfo.storeId = res.data.storeId
              that.store.data.inviteStoreId = res.data.storeId
            };
            app.globalData.linkParams = '?redirectUrl=' + encodeURIComponent(redirectUrl) +'&pageSource=SHARE'+ '&id=' + res.data.recordId + '&inviteOpenid=' + res.data.openid + (res.data.collageOpenid ? '&collageOpenid=' + res.data.collageOpenid : '');
            wx.switchTab({
              url: '/pages/home/index',
            })
          } else {
            app.myShowToast(res.msg);
          }
        })
      })
    }
  },

})