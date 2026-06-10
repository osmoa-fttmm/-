import create from '../../../utils/create'
import store from '../../../store/index'
import mrzzapi from '../../../apimrzz/mrzzapi'
const fansApi = require('../../../apimrzz/modules/fans')
const exchangeGiftsApi = require('../../../apimrzz/modules/exchangeGifts')

const app = getApp()

create.Page(store, {

  /**
   * 页面的初始数据
   */
  data: {
    baseUrl: 'https://mrzz.osmyxy.com',
    route: {
      getQuestion: '/api/qa.question/getRandomOne',
      getChooseList: '/api/qa.choose/getAllByQuertionId',
      submitQA: '/api/qa.answerecord/save',
      getErrorCount: '/api/qa.answerecord/getWrongAnswerCount',
      getTrueAnswerCount: '/api/qa.answerecord/getTrueAnswerCount',
      getCityAndDistrictList: '/api/huanyang.Zfsstorehy/getCityAndDistrictListXbk',
    },
    question: {},
    chooseList: [],     // 选项列表
    checkboxResult: [], // 复选框显示结果
    checkboxValue: [],  // 复选框值
    radioResult: [],    // 单选结果
    isShow: true,       // 是否答对
    errorCount: 0,      // 已答错次数
    trueCount: 0,       // 已答对次数
    qatype: 0,          // 题库id
    options: {},        // 参数
    quertionbank: {},   // 题库
    priceList: [],      // 奖励列表
    mpAuthorization: '',// 小程序授权
    scanStoreInfo: {},  //扫码门店信息
    isBindStore: false, //是否绑定门店
    showBindStore: false, //是否显示绑定门店
    storeOptions: [],
    cascaderValue: '',
    fieldValue: '',
  },

  onFinish(e) {
    let that = this;
    const { selectedOptions, value } = e.detail;
    const fieldValue = selectedOptions
      .map((option) => option.text || option.name)
      .join('/');

    that.setData({
      fieldValue,
      cascaderValue: value,
    })
    that.setFanStore();
  },

  // 跳转到兑换专区
  toExchange() {
    // pages/integral/exchange
    wx.navigateTo({
      url: '/pages/coupon/index?tab=gift',
    });
  },
  // 获取已答对次数
  getTrueCount() {
    let that = this;
    let _url = that.data.baseUrl + that.data.route.getTrueAnswerCount;
    let _data = {
      openid: that.store.data.openid
    };
    wx.request({
      url: _url,
      data: _data,
      header: { 'content-type': 'application/json' },
      method: 'POST',
      dataType: 'json',
      responseType: 'text',
      success: (result) => {
        that.setData({
          trueCount: result.data.data
        });
        if (that.data.trueCount >= 1) {
          wx.showToast({
            title: '您已答对，无法再参与答题',
            icon: 'none',
            duration: 2000
          });
          that.setData({
            isShow: false
          });
        }
      },
      fail: () => { },
      complete: () => { }
    });
  },

  // 获取已答错次数
  getErrorCount() {
    let that = this;
    let _url = that.data.baseUrl + that.data.route.getErrorCount;
    let _data = {
      openid: that.store.data.openid
    };
    wx.request({
      url: _url,
      data: _data,
      header: { 'content-type': 'application/json' },
      method: 'POST',
      dataType: 'json',
      responseType: 'text',
      success: (result) => {
        that.setData({
          errorCount: result.data.data
        });
        if (that.data.errorCount >= 3) {
          wx.showToast({
            title: '您已答错3次，无法再参与答题',
            icon: 'none',
            duration: 2000
          });
          that.setData({
            isShow: false
          });
        }

      },
      fail: () => { },
      complete: () => { }
    });
  },

  // 计算是否正确
  isCorrect() {
    let that = this;
    let _type = that.data.question.type;
    let _checkresult = '2';
    // _type = 1 单选 _type = 2 多选
    // 如果是单选，判断radioResult是否为空，如果为空则提示尚未选择
    if (_type == 1) {
      let _radioResult = that.data.radioResult;
      if (_radioResult.length == 0) {
        wx.showToast({
          title: '尚未选择',
          icon: 'none',
          duration: 2000
        });
        return;
      } else if (_radioResult.length > 1) {
        wx.showToast({
          title: '只能选择一个',
          icon: 'none',
          duration: 2000
        });
        return;
      } else {
        // 如果不为空，则判断是否正确
        if (_radioResult[0].checklist == '1') {
          _checkresult = '1';
        }
      }
    } else if (_type == 2) {
      // 如果是多选，判断checkboxResult是否为空，如果为空则提示尚未选择
      let _checkboxResult = that.data.checkboxResult;
      if (_checkboxResult.length == 0) {
        wx.showToast({
          title: '请选择',
          icon: 'none',
          duration: 2000
        });
        return;
      } else if (_checkboxResult.length < that.data.question.minimum) {
        wx.showToast({
          title: '至少选择' + that.data.question.minimum + '个',
          icon: 'none',
          duration: 2000
        });
        return;
      } else if (_checkboxResult.length > that.data.question.maximum) {
        wx.showToast({
          title: '最多选择' + that.data.question.maximum + '个',
          icon: 'none',
          duration: 2000
        });
        return;
      } else {
        // 循环计算checkboxValue，只要有一个checklist=2，则为错误
        let _checkboxValue = that.data.checkboxValue;
        _checkresult = '1';
        for (let i = 0; i < _checkboxValue.length; i++) {
          if (_checkboxValue[i].checklist == '2') {
            _checkresult = '2';
            break;
          }
        }
      }
    }
    // 准备提交数据
    let openid = that.store.data.openid;
    let title = that.data.question.name;
    let titletype = that.data.question.type;
    let minimum = that.data.question.minimum;
    let maximum = that.data.question.maximum;
    let odata = {
      openid: openid,
      checkresult: _checkresult,
      title: title,
      titletype: titletype,
      minimum: minimum,
      maximum: maximum,
    };
    // 使用时间戳加4位随机数生成唯一的id
    let timestamp = (new Date()).valueOf();
    let random = Math.floor(Math.random() * 9000 + 1000);
    odata.qano = timestamp + '' + random;
    // 如果是单选，添加单选结果
    if (_type == 1) {
      let _radioResult = that.data.radioResult;
      odata.value = _radioResult[0].name;
      odata.valuetype = _radioResult[0].checklist;
      that.submitQA(odata, _checkresult);
    } else if (_type == 2) {
      // 循环多选结果
      let _checkboxValue = that.data.checkboxValue;
      odata.checkboxValue = _checkboxValue;
      that.submitQA(odata, _checkresult);
    }

  },

  // 提交答案
  submitQA(odata, _checkresult) {
    let that = this;
    if (that.store.data.userInfo.storeId == null && that.data.isBindStore == false) {
      wx.showToast({
        title: '请先绑定门店',
        icon: 'error',
        duration: 2000
      });
      // 未绑定门店，弹出绑定门店弹窗

      that.getCityAndDistrictList();
    } else {
      wx.request({
        url: that.data.baseUrl + that.data.route.submitQA,
        data: odata,
        header: { 'content-type': 'application/json' },
        method: 'POST',
        dataType: 'json',
        responseType: 'text',
        success: (result) => {
          if (result.data.code == 200) {
            if (_checkresult == '2') {
              wx.showToast({
                title: '答错了',
                icon: 'error',
                duration: 2000
              });
              // that.getErrorCount();
              that.getQuestion();
            } else {
              wx.showToast({
                title: '答对了',
                icon: 'success',
                duration: 2000
              });
              that.changeUserStore();
              // that.getErrorCount();
              that.setData({
                isShow: false,
              });
            }
          }
        },
        fail: () => { },
        complete: () => { }
      });
    }
  },

  onChangeCheckbox(event) {

    let that = this;
    that.setData({
      checkboxResult: event.detail,
    });
    // 将选中的值与chooseList中的值进行比较，如果没有则添加
    let _checkboxResult = that.data.checkboxResult;
    let _chooseList = that.data.chooseList;
    let _checkboxValue = [];
    for (let i = 0; i < _checkboxResult.length; i++) {
      for (let j = 0; j < _chooseList.length; j++) {
        if (_checkboxResult[i] == _chooseList[j].name) {
          // 如果_chooseList[j]不存在于_checkboxValue中，则添加
          if (_checkboxValue.length == 0) {
            _checkboxValue.push(_chooseList[j]);
          } else {
            for (let k = 0; k < _checkboxValue.length; k++) {
              if (_checkboxValue[k].name == _checkboxResult[i]) {
                break;
              }
              _checkboxValue.push(_chooseList[j]);
            }
          }
        }
      }
    }
    // checkboxValue赋值方法
    that.setCheckboxValue(_checkboxValue);
  },

  // checkboxValue赋值方法
  setCheckboxValue(checkboxValue) {
    let that = this;
    that.setData({
      checkboxValue: checkboxValue
    });
  },

  toggle(event) {
    const { id } = event.currentTarget.dataset;
    const checkbox = this.selectComponent(`.checkboxes-${id}`);
    checkbox.toggle();
  },

  noop() { },

  // 单选点击
  onChangeRadio(event) {
    let that = this;

    let _chooseList = that.data.chooseList;
    let _radioResult = [];
    for (let i = 0; i < _chooseList.length; i++) {
      if (_chooseList[i].name == event.detail) {
        _radioResult.push(_chooseList[i]);
      }
    }
    that.setData({
      radioResult: _radioResult
    });

  },

  // 获取问卷选择列表
  getChooseList(quertion_id) {
    let that = this;
    let _chooseList = [];
    wx.request({
      url: that.data.baseUrl + that.data.route.getChooseList,
      data: { quertion_id: quertion_id },
      header: { 'content-type': 'application/json' },
      method: 'POST',
      dataType: 'json',
      responseType: 'text',
      success: (result) => {

        if (result.data.code == 200) {
          if (result.data.data.count > 0) {
            _chooseList = result.data.data.list;
            that.setData({
              chooseList: _chooseList
            });
          } else {
            wx.showToast({
              title: '当前题目无选项',
              icon: 'none',
              duration: 2000,
              success: () => {
                setTimeout(() => {
                  wx.navigateBack({
                    delta: 1
                  });
                }, 2000);
              }
            });
          }
        } else {
          wx.showToast({
            title: '获取选项失败',
            icon: 'fail',
            duration: 2000,
            success: () => {
              setTimeout(() => {
                wx.navigateBack({
                  delta: 1
                });
              }, 2000);
            }
          });
        }
      },
      fail: () => { },
      complete: () => { }
    });

  },

  // 获取二维码详情
  getQrcodeInfo() {
    let that = this;
    if (!that.data.options.scene) {
      return;
    }
    let _odata = {
      id: that.data.options.scene
    }
    mrzzapi.qr.getGenerateQrCodeDetail(_odata).then(res => {
      if (res.code == 200) {
        console.log('获取二维码详情');
        console.log(res.data);
        that.setData({
          scanStoreInfo: res.data
        });
        // 如果消费者没有门店，则自动绑定门店
        that.setFanStore();
      }
    });
  },

  // 绑定门店
  setFanStore() {
    let that = this;
    let storeId = that.data.scanStoreInfo.store_id ? that.data.scanStoreInfo.store_id : that.data.cascaderValue;
    fansApi.updateStore(that.store.data.openid, storeId).then(res => {
      if (res.code === 1) {
        that.setData({
          isBindStore: true
        })
      }
    })
  },


  // 获取某个题库的一个随机问卷
  getQuestion() {
    let that = this;
    // 题库id
    let _qatype = that.data.qatype;
    let _odata = {
      quertionbank_id: _qatype
    };
    mrzzapi.fans.getRandomOneQuestion(_odata).then(res => {

      if (res.code == 200) {
        if (res.data.quertionInfo.count > 0 && res.data.qertionbankInfo.count > 0) {
          let priceList = res.data.qertionbankInfo.data.price;
          // 去除\符号
          priceList = priceList.replace(/\\/g, "");
          // 将字符串转换为数组
          priceList = JSON.parse(priceList);
          // 获取到一个题目
          that.setData({
            question: res.data.quertionInfo.data,
            quertionbank: res.data.qertionbankInfo.data,
            priceList: priceList
          });
          // 获取选项列表
          that.getChooseList(res.data.quertionInfo.data.id);
        } else {
          app.backToPage('当前题库下无题目或者未获取到题库信息，正在返回上一页')
        }
      } else {
        app.backToPage('获取题目失败，正在返回上一页，请稍后再试')
      }
    })
  },

  // 批量发放奖励
  // 变更用户门店,后自动发放奖品并跳转到奖品列表
  changeUserStore() {
    let that = this;
    let openid = wx.getStorageSync('openid');
    // 循环发放礼品
    that.data.priceList.forEach((item, index) => {
      that.autoExchangeGift(openid, item);
    });

  },

  // 自动兑换礼品
  autoExchangeGift(openid, giftId) {
    exchangeGiftsApi.addExchangeGifts(openid, giftId).then(res => {
    }).catch(() => {})
  },

  // 关闭选择门店弹窗
  onClose() {
    let that = this;
    that.setData({
      showBindStore: false
    });
  },

  // 获取可选门店列表
  getCityAndDistrictList() {
    let that = this;
    let _url = that.data.baseUrl + that.data.route.getCityAndDistrictList;
    wx.request({
      url: _url,
      data: {},
      header: { 'content-type': 'application/json' },
      method: 'GET',
      dataType: 'json',
      responseType: 'text',
      success: (result) => {

        let _options = result.data.data;
        that.setData({
          storeOptions: _options,
          showBindStore: true
        })
      }
    });
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    let that = this;
    // 将options赋值给data中的options
    that.setData({
      options: options
    });
  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady() {
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {
    let that = this;
    let _options = that.data.options;
    console.log(_options);
    _options.qatype = 2;
    // 获取问卷的题库type
    if (_options && _options.qatype) {
      // 存在题库值，则赋值
      that.setData({
        qatype: _options.qatype
      });
      // 根据题库值进行下一步
      app.checkLogin(function () {
        if (app.showDialog('小程序自定义问卷')) { return };
        // 判断用户当前是否绑定门店

        console.log(that.store.data.userInfo);
        // 获取二维码详情
        that.getQrcodeInfo();
        // 获取该题库已答对次数
        that.getTrueCount();
        // 获取已答错次数
        // that.getErrorCount();
        // 获取一个题库中的随机问卷
        that.getQuestion();
      });
    } else {
      // 不存在，说明该页面未携带参数进入，跳出
      app.backToPage('未能获取题库，正在返回上一页');
    }

  },

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide() {

  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload() {

  },

  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh() {

  },

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom() {

  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {

  }
})