import create from '../../../utils/create'
import store from '../../../store/index'
import mrzzapi from '../../../apimrzz/mrzzapi'
const fansApi = require('../../../apimrzz/modules/fans')
const exchangeGiftsApi = require('../../../apimrzz/modules/exchangeGifts')

const app = getApp()

create.Page(store, {

  use: [
    'isVip',          //是否会员
    'isGuide',        //是否导购
    'openid',
    'userInfo',
  ],

  /**
   * 页面的初始数据
   */
  data: {
    scene: '',
    qrDetail: {},         // 二维码详情
    activityId: '',       // 活动id
    mpAuthorization: '',  // token
    isNeedBind: false,    // 是否需要绑定门店
    isDownBind: false,    // 是否已经绑定门店
    customer_get_list: '',// 礼品列表

    // ===== 新增：礼品展示 & 手动领取 =====
    pageReady: false,     // 页面就绪（展示内容）
    pageLoading: true,    // 加载中
    giftList: [],         // [{ giftId, title, coverImage, receiveStatus, receiveType, claiming,
                          //    status, startTime, endTime, isFillAddress, giftNumber, claimDisabledReason }]
                          // receiveStatus: 'not_found' | 'unreceived' | 'received'
                          // receiveType:   'none' | 'self' | 'other'
                          // claimDisabledReason: '' | 'not_started' | 'expired' | 'disabled' | 'sold_out' | 'guide_forbidden'
    allClaimed: false,    // 所有礼品不可再领取（自己领完或被他人领走）
    showAddressDialog: false, // 领取后显示地址提醒弹窗
  },

  /**
   * 生命周期函数--监听页面加载
   * 提取options.scene
   */
  onLoad(options) {
    let that = this;
    if (options) {
      if (!options.scene) {
        wx.showModal({
          title: '提示',
          content: '请扫码参与活动',
          showCancel: false,
          success(res) {
            if (res.confirm) {
              wx.switchTab({
                url: '/pages/home/index'
              });
            }
          }
        })
      } else {
        that.setData({
          scene: options.scene
        });
      }

    }
  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady() {
    let that = this;
    // 防止 scene 为空时继续执行
    if (!that.data.scene) { return; }
    app.checkLogin(function () {
      if (app.showDialog('门店活动扫码抽奖落地页')) { return };
      let isNeedBind = that.store.data.userInfo.storeId == null || that.store.data.userInfo.storeId == '' ? true : false
      let isDownBind = that.store.data.userInfo.storeId == null || that.store.data.userInfo.storeId == '' ? false : true
      that.setData({
        isNeedBind: isNeedBind,
        isDownBind: isDownBind
      })
      // 获取二维码详情
      that.getQrDetail();
    });
  },

  // 绑定门店（返回 Promise，供调用方等待绑定完成）
  setFanStore(store_id) {
    let that = this;
    return fansApi.updateStore(that.store.data.openid, store_id).then(res => {
      if (res.code === 1) {
        that.setData({
          isDownBind: true
        })
      }
    }).catch(err => {
      console.error('绑定门店失败', err);
      // 不阻塞主流程
    });
  },

  // 获得二维码信息详情
  getQrDetail() {
    let that = this
    let odata = {
      id: that.data.scene
    }
    mrzzapi.qr.getQrDetail(odata).then(res => {
      if (res.code == 200) {
        // let sceneId = activityObj.id + '_' + util.uuid(19, 62);
        // that.creatQrScene(21, 'packagePerson/pages/activity/dzcj', sceneId);

        // 如果type 是 21，qrDetail的 record_id 是 aa_bb 的aa，然后随机数是 bb
        // 使用 lastIndexOf 拆分，防止 id 本身含 '_' 时丢失 uuid
        if (res.data && res.data.type == 21 && res.data.record_id) {
          let raw = res.data.record_id;
          let lastIdx = raw.lastIndexOf('_');
          if (lastIdx > 0 && lastIdx < raw.length - 1) {
            res.data.record_id = raw.substring(0, lastIdx);
            res.data.uuid = raw.substring(lastIdx + 1);
          } else {
            console.warn('record_id 格式异常，无法提取 uuid:', raw);
          }
        }
        
        that.setData({
          qrDetail: res.data
        })
        // 上报扫码记录
        that.addOneScanLog();
        // 检验基础资格
        that.checkQualification();
        // 绑定门店（保存 Promise 引用，供后续等待）
        if (that.data.isNeedBind) {
          that._bindStorePromise = that.setFanStore(that.data.qrDetail.store_id);
        }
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
    }).catch(err => {
      console.error('获取二维码详情失败', err);
      that.setData({ pageLoading: false });
      wx.showModal({
        title: '提示',
        content: '网络异常，请稍后再试',
        showCancel: false,
        success(res) {
          if (res.confirm) wx.switchTab({ url: '/pages/home/index' });
        }
      });
    })
  },

  // 检验基础资格（短路校验，任一条件不满足则中止后续流程）
  checkQualification() {
    let that = this;

    function showAndExit(content) {
      wx.showModal({
        title: '提示',
        content: content,
        showCancel: false,
        success(res) {
          if (res.confirm) {
            wx.switchTab({ url: '/pages/home/index' });
          }
        }
      });
    }

    if (!that.store.data.isVip) {
      showAndExit('尚未成为小程序粉丝，无法参与活动，请先注册');
      return; // 中止
    }
    if (!that.data.scene) {
      showAndExit('非门店导购分享，无法参与活动');
      return;
    }
    if (!that.data.qrDetail.openid) {
      showAndExit('无分享门店导购信息，无法参与活动');
      return;
    }
    if (!that.data.qrDetail.store_id) {
      showAndExit('无分享门店信息，无法参与活动');
      return;
    }
    // 全部校验通过，检验高级资格
    that.checkAct();
  },

  // 检查门店信息是否符合要求
  checkAct() {
    let that = this;
    let odata = {
      openid: that.store.data.userInfo.openid,
      phone: that.store.data.userInfo.phone,
      storeActivityId: that.data.qrDetail.record_id,
    }
    mrzzapi.store.checkAct(odata).then(res => {
      if (res.code == 200) {
        if (res.msg == '返回成功') {
          // 获取活动信息
          that.getActivityDetail()
        } else {
          wx.showModal({
            title: '提示',
            content: '无法参与该活动',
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
        }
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
              return
            }
          }
        })
      }
    }).catch(err => {
      console.error('checkAct 失败', err);
      that.setData({ pageLoading: false });
      wx.showModal({
        title: '提示',
        content: '网络异常，请稍后再试',
        showCancel: false,
        success(res) {
          if (res.confirm) wx.switchTab({ url: '/pages/home/index' });
        }
      });
    })
  },

  // 获取活动信息
  getActivityDetail() {
    let that = this;
    let odata = {
      id: that.data.qrDetail.record_id
    }
    mrzzapi.store.getActivityDetail(odata).then(res => {
      if (res.code == 200) {
        that.setData({
          activityId: res.data.activity_id,
          customer_get_list: res.data.customer_get_list
        })

        // ===== 改为：等待绑定完成后加载礼品列表，用户手动领取 =====
        const doLoad = () => that.loadGiftList();
        if (that.data.isDownBind) {
          doLoad();
        } else if (that._bindStorePromise) {
          that._bindStorePromise.then(doLoad);
        } else {
          doLoad();
        }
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
              return
            }
          }
        })
      }
    }).catch(err => {
      console.error('getActivityDetail 失败', err);
      that.setData({ pageLoading: false });
      wx.showModal({
        title: '提示',
        content: '网络异常，请稍后再试',
        showCancel: false,
        success(res) {
          if (res.confirm) wx.switchTab({ url: '/pages/home/index' });
        }
      });
    })
  },

  // ===== 新增：加载礼品列表（查详情 + 查领取记录） =====
  loadGiftList() {
    let that = this;
    let prizeListString = that.data.customer_get_list;

    // 空值保护（兼容后端返回数字类型）
    if (prizeListString !== null && prizeListString !== undefined && typeof prizeListString !== 'string') {
      prizeListString = String(prizeListString);
    }
    if (!prizeListString || typeof prizeListString !== 'string' || prizeListString.trim() === '') {
      console.warn('customer_get_list 为空，无礼品可发放');
      that.setData({ pageReady: true, pageLoading: false, allClaimed: true });
      return;
    }

    let giftIds = prizeListString.split(',').map(item => item.trim()).filter(item => item !== '');
    if (giftIds.length === 0) {
      that.setData({ pageReady: true, pageLoading: false, allClaimed: true });
      return;
    }

    // 防御：uuid 未成功提取时中止，避免 scene=undefined 导致防重领失效
    let sceneUuid = that.data.qrDetail.uuid;
    if (!sceneUuid) {
      console.error('uuid 为空，无法确保防重领，中止加载');
      that.setData({ pageReady: true, pageLoading: false });
      wx.showToast({ title: '活动数据异常，请重新扫码', icon: 'none', duration: 3000 });
      return;
    }

    // 1) 批量查询当前用户 + 当前 scene 是否已有领取记录（同一二维码只能领一次）
    let recordPromise = mrzzapi.tfexchangeRecord.getRecordList({
      openid: that.store.data.openid,
      gift_id: giftIds.join(','),
      scene: sceneUuid,
    }).catch(() => null);

    // 2) 批量查询每个礼品的详情
    let detailPromises = giftIds.map(id =>
      mrzzapi.tfexchangeRecord.getGiftInfo({ gift_id: id }).catch(() => null)
    );

    Promise.all([recordPromise, ...detailPromises]).then(results => {
      let recordRes = results[0];

      // ===== 按 giftId 构建每个礼品的领取状态映射 =====
      let statusMap = {}; // { giftId: { receiveStatus, receiveType } }
      if (recordRes && recordRes.code == 1 && recordRes.data) {
        if (!recordRes.data.exist) {
          // 场景1: 完全无记录 → 全部可领
          // statusMap 为空，后续默认 not_found
        } else if (recordRes.data.receive_status === 'received_by_others') {
          // 场景2: 有记录但全是别人的 → 全部标记 other
          giftIds.forEach(id => {
            statusMap[id] = { receiveStatus: 'received', receiveType: 'other' };
          });
        } else {
          // 场景3: 粉丝自己的记录，按 records 数组逐条解析
          let records = recordRes.data.records || [];
          records.forEach(r => {
            statusMap[r.gift_id] = {
              receiveStatus: r.receive_status || 'unreceived',
              receiveType: r.receive_type || 'none',
            };
          });
        }
      }

      // 解析每个礼品详情 + 合并领取状态
      let list = [];
      for (let i = 0; i < giftIds.length; i++) {
        let detailRes = results[i + 1]; // +1 因为 results[0] 是 recordRes
        let giftId = giftIds[i];
        let st = statusMap[giftId] || { receiveStatus: 'not_found', receiveType: 'none' };
        let item = {
          giftId: giftId,
          title: '礼品',
          coverImage: '',
          receiveStatus: st.receiveStatus,
          receiveType: st.receiveType,
          claiming: false,
          status: '1',          // 兑换开关：1可兑换 2不可
          startTime: '',        // 兑换开始时间
          endTime: '',          // 兑换结束时间
          isFillAddress: '2',   // 是否需填地址：1是 2否
          giftNumber: -1,       // 库存，-1 表示未知
          claimDisabledReason: '', // 不可领取原因
        };
        if (detailRes && detailRes.code == 1 && detailRes.data && detailRes.data.gift_detail) {
          let d = detailRes.data.gift_detail;
          item.title = d.title || d.name || '礼品';
          item.coverImage = d.cover_image || d.coverImage || '';
          item.status = d.status || '1';
          item.startTime = d.start_time || '';
          item.endTime = d.end_time || '';
          item.isFillAddress = d.is_fill_in_address || '2';
          item.giftNumber = (d.gift_number !== undefined && d.gift_number !== null) ? Number(d.gift_number) : -1;

          // 计算不可领取原因
          let now = new Date();
          if (item.status === '2') {
            item.claimDisabledReason = 'disabled';
          } else if (d.guide_partake === '2' && that.store.data.isGuide) {
            // 工作人员不可参与
            item.claimDisabledReason = 'guide_forbidden';
          } else if (item.startTime) {
            let start = new Date(item.startTime.replace(/-/g, '/'));
            if (now < start) {
              item.claimDisabledReason = 'not_started';
            }
          }
          if (!item.claimDisabledReason && item.endTime) {
            let end = new Date(item.endTime.replace(/-/g, '/'));
            if (now > end) {
              item.claimDisabledReason = 'expired';
            }
          }
          if (!item.claimDisabledReason && item.giftNumber === 0) {
            item.claimDisabledReason = 'sold_out';
          }
        }
        list.push(item);
      }

      // 不可再领取 = 每个礼品都不是 not_found
      let allDone = list.every(g => g.receiveStatus !== 'not_found');
      that.setData({
        giftList: list,
        allClaimed: allDone,
        pageReady: true,
        pageLoading: false,
      });
    }).catch(() => {
      that.setData({ pageReady: true, pageLoading: false });
      wx.showToast({ title: '加载礼品信息失败', icon: 'none' });
    });
  },

  // ===== 新增：用户点击领取单个礼品 =====
  onClaimGift(e) {
    let that = this;
    let index = e.currentTarget.dataset.index;
    let gift = that.data.giftList[index];
    // 只有 not_found 才允许领取（unreceived 表示已发放过，不可重复领）
    if (!gift || gift.claiming) return;
    if (gift.receiveStatus !== 'not_found') return;

    // ===== 兑换限制校验 =====
    if (gift.claimDisabledReason) {
      let tips = {
        'not_started': '该礼品兑换尚未开始（' + (gift.startTime || '') + ' 开始）',
        'expired': '该礼品兑换已结束',
        'disabled': '该礼品暂不可兑换',
        'sold_out': '该礼品已兑完',
        'guide_forbidden': '工作人员不可参与该礼品兑换',
      };
      wx.showToast({ title: tips[gift.claimDisabledReason] || '暂不可领取', icon: 'none', duration: 2500 });
      return;
    }
    // 实时二次校验时间（防止页面长时间停留后过期）
    let now = new Date();
    if (gift.startTime) {
      let s = new Date(gift.startTime.replace(/-/g, '/'));
      if (now < s) {
        wx.showToast({ title: '该礼品兑换尚未开始', icon: 'none' });
        that.setData({ [`giftList[${index}].claimDisabledReason`]: 'not_started' });
        return;
      }
    }
    if (gift.endTime) {
      let e = new Date(gift.endTime.replace(/-/g, '/'));
      if (now > e) {
        wx.showToast({ title: '该礼品兑换已结束', icon: 'none' });
        that.setData({ [`giftList[${index}].claimDisabledReason`]: 'expired' });
        return;
      }
    }

    // 标记为领取中
    that.setData({ [`giftList[${index}].claiming`]: true });

    that.sendGift(gift.giftId).then(res => {
      // sendGift 返回 err:0 表示成功，且 res.data.id 为新记录 id
      let success = res && res.data && res.data.err == 0;
      that.setData({
        [`giftList[${index}].claiming`]: false,
        [`giftList[${index}].receiveStatus`]: success ? 'received' : gift.receiveStatus,
        [`giftList[${index}].receiveType`]: success ? 'self' : gift.receiveType,
      });
      if (success) {
        // 需要填地址时弹提醒，否则普通 toast
        if (gift.isFillAddress === '1') {
          that.setData({ showAddressDialog: true });
        } else {
          app.myShowToast('领取成功');
        }
        // 将当前 uuid 回写到兑换记录，确保同一二维码不可重复领取
        let recordId = res.data.data ? res.data.data.id : (res.data.id || '');
        if (recordId) {
          mrzzapi.tfexchangeRecord.updateExchangeRecord({
            record_id: recordId,
            scene: that.data.qrDetail.uuid
          }).catch(err => console.error('回写 scene 失败', err));
        }
      } else {
        app.myShowToast('领取失败' + (res && res.data && res.data.msg ? res.data.msg : ''));
      }
      // 检查是否全部领完
      let allDone = that.data.giftList.every(g => g.receiveStatus !== 'not_found');
      if (allDone) {
        that.setData({ allClaimed: true });
      }
    }).catch(() => {
      that.setData({ [`giftList[${index}].claiming`]: false });
      app.myShowToast('网络异常，请稍后重试');
    });
  },

  // 上报扫码记录
  addOneScanLog() {
    let that = this;
    let odata = {
      storeActivityId: that.data.qrDetail.record_id,
      scanOpenid: that.store.data.userInfo.openid,
      openid: that.data.qrDetail.openid,
    }
    mrzzapi.store.addOneScanLog(odata).then(res => {
    }).catch(err => console.error('上报扫码记录失败', err))
  },

  // 跳转
  goPage() {
    wx.redirectTo({
      url: '/pages/coupon/index?tab=gift',
    })
  },

  sendGift(giftId) {
    let that = this;
    return exchangeGiftsApi.addExchangeGifts(that.store.data.openid, giftId).then(res => {
      console.log(res)
      // 保持与旧调用方兼容的返回格式
      return { data: { err: res.code === 1 ? 0 : res.code, msg: res.msg, data: res.data } };
    }).catch(err => {
      console.error('发放礼品请求失败', err);
      throw err;
    });
  },

  onShow(){
    // scene 为空不再重复弹 Modal（onLoad 已处理），仅打日志
    console.log('onShow scene:', this.data.scene)
  }

})