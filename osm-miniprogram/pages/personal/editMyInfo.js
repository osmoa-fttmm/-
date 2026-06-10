import create from '../../utils/create'
import store from '../../store/index'
import subapi from '../../api/subapi'
const vm = require('../../utils/util.js')
const moment = require('../../utils/moment.min.js')
import mrzzapi from '../../apimrzz/mrzzapi'
import { get } from '../../api/apiPub.js'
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
    'inviteOpenid',   //邀请人openid
    'openid',
    'isGuide',
    'siteResources'
  ],

  /**
   * 页面的初始数据
   */
  data: {
    pageTitle: '个人资料',
    phone: '',
    phoneLocked: false,      // 手机号已绑定 → 只读（一旦绑定只能联系客服修改）
    sexs: ['男', '女'],
    sexIndex: -1,
    birthday: '',
    showPhone: true,
    mystore: '',
    storeId: '',
    subKey: true,
    showDiv: false,
    modified_content: [],    //修改内容
    editingNickName: '',     //编辑中的昵称（未提交前不写入store）
    currentNickNameLength: 0, //当前昵称长度
    birthdayLocked: false, //生日已填则锁定
    csStoreName: '',
    showChooseStore: false, //是否显示门店列表
    filteredStoreList: [],    // 搜索过滤后的门店列表
    storeSearchValue: '',     // 门店搜索关键词
    storeListLoading: false,  // 门店加载中
    // POS 会员状态
    isPOSMember: false,
    posMemberCode: '',
    posChecking: true,
    posLocked: false, // POS会员锁定性别/生日/门店（兼容旧逻辑）
    // POS 逐字段锁定（信息补全模式）
    posNameLocked: false,     // 姓名已有有效值 → 锁定（用于 allLocked 计算）
    posName: '',              // POS 会员姓名（WXML 绑定）
    posNameEditable: false,   // 会员姓名是否可编辑
    currentPosNameLength: 0,  // 会员姓名字数计数器
    posSexLocked: false,      // 性别已有有效值 → 锁定
    posBirthdayLocked: false, // 生日已有有效值 → 锁定
    posStoreLocked: false,    // 门店来自POS归属 → 锁定
    posStoreName: '',         // POS 专柜门店名称（独立展示）
    // 自定义 picker 弹窗
    showSexPicker: false,
    showBirthdayPicker: false,
    birthdayTimestamp: new Date(new Date().getFullYear() - 18, 0, 1).getTime(),
    minDate: new Date(1950, 0, 1).getTime(),
    maxDate: new Date().getTime(),
  },

  // 账户失效入口
  goDeactivate() {
    // 如果有 pending 申请，跳转等待页
    if (store.data.isPendingDeactivate) {
      wx.navigateTo({ url: '/pages/personal/deactivate/pending' });
      return;
    }
    wx.navigateTo({ url: '/pages/personal/deactivate/index' });
  },

  // 更新用户门店（使用 nearbyStore 门店范围，与地图页一致）
  updateStore() {
    if (this.data.posChecking) return
    let that = this;
    wx.showLoading({ title: '加载中', mask: true })
    that.setData({ storeListLoading: true })
    mrzzapi.nearbyStore.getStoreList({
      openid: that.store.data.openid,
      scope: 'national'
    }).then(function (res) {
      wx.hideLoading()
      if (res.code == 200) {
        var list = (res.data && res.data.data) || []
        that._nearbyStoreList = list  // 实例属性，不走 setData
        that.setData({
          filteredStoreList: list,
          storeSearchValue: '',
          storeListLoading: false,
          showChooseStore: true,
        })
      } else {
        that.setData({ storeListLoading: false })
        app.myShowToast('门店列表加载失败')
      }
    }).catch(function () {
      wx.hideLoading()
      that.setData({ storeListLoading: false })
      app.myShowToast('门店列表加载失败')
    })
  },

  onClickHide() {
    this.setData({
      showChooseStore: false,
      storeSearchValue: '',
    })
  },

  // 门店搜索过滤（300ms 防抖）
  onStoreSearchInput(e) {
    var that = this
    that.setData({ storeSearchValue: e.detail.value || '' })
    clearTimeout(that._searchTimer)
    that._searchTimer = setTimeout(function () {
      var keyword = (that.data.storeSearchValue || '').trim().toLowerCase()
      var list = that._nearbyStoreList || []
      if (!keyword) {
        that.setData({ filteredStoreList: list })
        return
      }
      var filtered = list.filter(function (store) {
        return (store.name && store.name.toLowerCase().indexOf(keyword) !== -1) ||
          (store.address && store.address.toLowerCase().indexOf(keyword) !== -1) ||
          (store.city && store.city.toLowerCase().indexOf(keyword) !== -1)
      })
      that.setData({ filteredStoreList: filtered })
    }, 300)
  },

  // 从列表选择门店
  onPickStore(e) {
    var idx = e.currentTarget.dataset.idx
    var store = this.data.filteredStoreList[idx]
    if (!store) return
    this._storeProvince = store.province || ''
    this._storeCity = store.city || ''
    this._storeArea = store.area || ''
    this.setData({
      storeId: store.id,
      mystore: store.name,
      csStoreName: store.name,
      showChooseStore: false,
      storeSearchValue: '',
    })
    if (this.data.modified_content.indexOf('绑定店铺') == -1) {
      this.data.modified_content.push('绑定店铺')
    }
  },

  // 更新用户头像
  updateHead() {
    let that = this;
    let infoId = that._infoId;
    let headimgurl = that.store.data.userInfo.headimgurl;
    // 字符串拼接
    let url = "/pages/personal/updateHead?id=" + infoId + "&img=" + headimgurl;
    // 跳转
    wx.navigateTo({
      url: url
    })

  },

  //获取个人资料
  getMyInfo() {
    let that = this;
    subapi.personal.getFansDetail({ id: that.store.data.openid }).then(function (res) {
      // subapi.personal.getFansDetail({ id: that.store.data.openid }).then(function (res) {
      if (res.err == 0) {
        that.store.data.userInfo.headimgurl = res.data.headimgurl ? res.data.headimgurl : '';
        that.store.data.userInfo.nickName = res.data.nickName ? decodeURIComponent(res.data.nickName) : '';
        that._infoId = res.data.id;
        that._storeProvince = res.data.storeProvince || '';
        that._storeCity = res.data.storeCity || '';
        that._storeArea = res.data.storeArea || '';
        that._hobby = res.data.hobby;
        that._storeSwitch = res.data.storeSwitch == '1' ? true : false;
        // 手机号已绑定判定：非空 / 非 "0" / 非占位符 → 锁定不可编辑
        var rawPhone = res.data.phone || ''
        var phoneLocked = !!(rawPhone && String(rawPhone).trim() && String(rawPhone).trim() !== '0')
        that.setData({
          phone: rawPhone,
          phoneLocked: phoneLocked,
          sexIndex: res.data.sex > 0 ? res.data.sex - 1 : -1,
          birthday: res.data.birthday ? moment(String(res.data.birthday).replace(/\+(\d{2})(\d{2})$/, '+$1:$2')).format('YYYY-MM-DD') : '',
          birthdayLocked: !!res.data.birthday,
          birthdayTimestamp: res.data.birthday ? new Date(moment(String(res.data.birthday).replace(/\+(\d{2})(\d{2})$/, '+$1:$2')).format('YYYY/MM/DD')).getTime() : new Date(new Date().getFullYear() - 18, 0, 1).getTime(),
          storeId: res.data.storeId,
          mystore: res.data.csStore,
          csStoreName: res.data.csStore || '',
          signature: res.data.signature,
          showDiv: true,
          editingNickName: that.store.data.userInfo.nickName,
          currentNickNameLength: that.store.data.userInfo.nickName.length,
        })
        // [perf] 以下变量未在 WXML 中使用，改为实例属性
        that.zodiacIndex = res.data.zodiac ? (that.zodiaces || []).find(function (item) { return item.name == res.data.zodiac })?.id ?? -1 : -1
        that.starIndex = res.data.constellation ? (that.stars || []).find(function (item) { return item.name == res.data.constellation })?.id ?? -1 : -1
        that.skinIndex = res.data.skinTypeId ? (that.skinList || []).find(function (item) { return item.id == res.data.skinTypeId })?.index ?? -1 : -1
        that.email = res.data.email
        that.currentSignatureLength = that.store.data.userInfo.signature != null ? that.store.data.userInfo.signature.length : 0
        // 获取到手机号后查询 POS 会员状态
        if (res.data.phone) {
          that.checkPOSMemberStatus(res.data.phone)
        } else {
          that.setData({ posChecking: false })
        }
      } else {
        app.myShowToast(res.msg);
      }
    }).catch(function (err) {
      console.error('[editMyInfo] getMyInfo failed:', err)
      that.setData({ showDiv: true, posChecking: false })
      app.myShowToast('资料加载失败，请重试')
    })
  },

  /** 查询 POS 会员状态，逐字段判断锁定（支持信息补全模式） */
  async checkPOSMemberStatus(phone) {
    try {
      const result = await app.checkPOSMember(phone)
      const updateData = {
        isPOSMember: result.isMember,
        posMemberCode: result.memberCode || '',
        posChecking: false,
      }
      if (result.isMember && result.data) {
        // 保存原始数据，用于保存时判断哪些字段被编辑
        this._rawPOSData = result.data

        // 铭牌映射（兜底：上一页未传入时从 API 数据取）
        if (!this.data.memberLevelCode && result.data.levelName) {
          var _ln = result.data.levelName
          var _npKey = 'shell'
          if (_ln.indexOf('黑珍珠') >= 0) { _npKey = 'black-pearl' }
          else if (_ln.indexOf('金珍珠') >= 0) { _npKey = 'gold-pearl' }
          else if (_ln.indexOf('珍珠') >= 0) { _npKey = 'pearl' }
          else if (_ln.indexOf('蚌壳') >= 0) { _npKey = 'shell' }
          updateData.memberLevelCode = _npKey
          updateData.memberLevelName = result.data.levelName
        }

        // 逐字段判断锁定状态
        var nameLocked = !!(result.data.name && !/^珍粉/.test(result.data.name))
        var birthdayLocked = !!(result.data.birthYear && result.data.birthDay)
        var genderLocked = !!(result.data.gender && result.data.gender !== '0' && result.data.gender !== 0)

        // 如果所有字段都已有有效值，使用全局锁定（兼容原逻辑）
        var allLocked = nameLocked && birthdayLocked && genderLocked
        updateData.posLocked = allLocked
        updateData.posNameLocked = nameLocked
        updateData.posSexLocked = genderLocked
        updateData.posBirthdayLocked = birthdayLocked

        // 性别：gender "1"=男 "2"=女 → sexIndex 0=男 1=女
        if (result.data.gender === '1' || result.data.gender === 1) {
          updateData.sexIndex = 0
        } else if (result.data.gender === '2' || result.data.gender === 2) {
          updateData.sexIndex = 1
        } else if (result.data.gender === 'M' || result.data.gender === 'F') {
          // 兼容旧版 M/F 格式
          updateData.sexIndex = result.data.gender === 'M' ? 0 : 1
        }

        // 生日：birthYear(YYYY) + birthDay(MMDD) → YYYY-MM-DD
        if (birthdayLocked && result.data.birthDay.length >= 4) {
          var mm = result.data.birthDay.substring(0, 2)
          var dd = result.data.birthDay.substring(2, 4)
          var posBirthday = result.data.birthYear + '-' + mm + '-' + dd
          updateData.birthday = posBirthday
          updateData.birthdayLocked = true
          updateData.birthdayTimestamp = new Date(result.data.birthYear + '/' + mm + '/' + dd).getTime()
        }

        // 会员姓名数据绑定
        var posName = result.data.name || ''
        updateData.posName = posName
        updateData.posNameEditable = !nameLocked  // 珍粉开头或空 → 可编辑
        updateData.currentPosNameLength = posName.length

        // 专柜名称：直接取 POS 返回值
        var posCounterName = result.data.belongCounterName || result.data.openCardCounterName || ''
        if (posCounterName) {
          updateData.posStoreName = posCounterName
        }

        // 门店：通过柜台编码自动绑定小程序门店（仅当小程序门店为空时）
        var counterCode = result.data.belongCounterCode || result.data.openCardCounterCode || ''
        if (counterCode) {
          this._posCounterCode = counterCode
          this._tryBindPOSStore(counterCode)
        }
      }
      this.setData(updateData)
    } catch (err) {
      console.error('checkPOSMemberStatus:', err)
      this.setData({ posChecking: false })
    }
  },

  /** POS 会员柜台编码 → 自动绑定 OSM 小程序门店（仅当小程序门店为空时填入） */
  _tryBindPOSStore(counterCode) {
    var that = this
    mrzzapi.fans.autoBindStoreByCounter({
      counterCode: counterCode,
      openid: that.store.data.openid
    }).then(function(bindRes) {
      if (bindRes.code == 1 && bindRes.data) {
        that.setData({ posStoreLocked: true })
        // 如果小程序门店为空，同步填入
        if (!that.data.mystore && !that.data.csStoreName) {
          that._storeProvince = bindRes.data.storeProvince || ''
          that._storeCity = bindRes.data.storeCity || ''
          that._storeArea = bindRes.data.storeArea || ''
          that.setData({
            storeId: bindRes.data.storeId,
            mystore: bindRes.data.storeName,
            csStoreName: bindRes.data.storeName,
          })
        }
      }
    }).catch(function(err) {
      console.warn('[editMyInfo] POS门店绑定失败:', err)
    })
  },

  //输入昵称
  nameInput(e) {
    this.setData({
      editingNickName: e.detail.value,
      currentNickNameLength: e.detail.value.length
    })
    // 如果存在修改内容数组中，就不再添加
    if (this.data.modified_content.indexOf('昵称') == -1) {
      this.data.modified_content.push('昵称')
      // 将昵称的长度赋值给当前昵称长度
    }
  },

  // 输入会员姓名
  posNameInput(e) {
    this.setData({
      posName: e.detail.value,
      currentPosNameLength: e.detail.value.length
    })
    if (this.data.modified_content.indexOf('会员姓名') === -1) {
      this.data.modified_content.push('会员姓名')
    }
  },

  // 性别 picker 弹窗
  onShowSexPicker() {
    if (this.data.posSexLocked || this.data.posChecking) return
    this.setData({ showSexPicker: true })
  },
  onCloseSexPicker() {
    this.setData({ showSexPicker: false })
  },
  onConfirmSex(e) {
    var index = e.detail.index;
    this.setData({
      sexIndex: index,
      showSexPicker: false,
    })
    if (this.data.modified_content.indexOf('性别') == -1) {
      this.data.modified_content.push('性别')
    }
  },

  // 生日 picker 弹窗
  onShowBirthdayPicker() {
    if (this.data.birthdayLocked || this.data.posBirthdayLocked || this.data.posChecking) return;
    this.setData({ showBirthdayPicker: true })
  },
  onCloseBirthdayPicker() {
    this.setData({ showBirthdayPicker: false })
  },
  onConfirmBirthday(e) {
    var timestamp = e.detail;
    var date = new Date(timestamp);
    var y = date.getFullYear();
    var m = ('0' + (date.getMonth() + 1)).slice(-2);
    var d = ('0' + date.getDate()).slice(-2);
    var birthday = y + '-' + m + '-' + d;
    this.setData({
      birthday: birthday,
      birthdayTimestamp: timestamp,
      showBirthdayPicker: false,
    })
    if (this.data.modified_content.indexOf('生日') == -1) {
      this.data.modified_content.push('生日')
    }
  },

  //选择皮肤
  skinChange(e) {
    // [perf] skinIndex 未在 WXML 中使用，改为实例属性
    this.skinIndex = e.detail.value
    if (this.data.modified_content.indexOf('皮肤类型') == -1) {
      this.data.modified_content.push('皮肤类型')
    }
  },

  //输入爱好
  hobbyInput(e) {
    this._hobby = e.detail.value;
    if (this.data.modified_content.indexOf('爱好') == -1) {
      this.data.modified_content.push('爱好')
    }
  },

  //选择生肖
  zodiacChange(e) {
    // [perf] zodiacIndex 未在 WXML 中使用，改为实例属性
    this.zodiacIndex = e.detail.value
    if (this.data.modified_content.indexOf('生肖') == -1) {
      this.data.modified_content.push('生肖')
    }
  },

  //选择星座
  starChange(e) {
    // [perf] starIndex 未在 WXML 中使用，改为实例属性
    this.starIndex = e.detail.value
    if (this.data.modified_content.indexOf('星座') == -1) {
      this.data.modified_content.push('星座')
    }
  },

  //输入邮箱
  emailInput(e) {
    // [perf] email 未在 WXML 中使用，改为实例属性
    this.email = e.detail.value
    if (this.data.modified_content.indexOf('邮箱') == -1) {
      this.data.modified_content.push('邮箱')
    }
  },

  //输入个人签名
  signInput(e) {
    this.setData({
      signature: e.detail.value,
    });
    // [perf] currentSignatureLength 未在 WXML 中使用，改为实例属性
    this.currentSignatureLength = e.detail.value.length
    if (this.data.modified_content.indexOf('个人签名') == -1) {
      this.data.modified_content.push('个人签名')
    }
  },

  // 已绑定手机号点击 → 提示联系客服
  onTapLockedPhone() {
    wx.showToast({
      title: '手机号已绑定，如需修改请联系客服',
      icon: 'none',
      duration: 2500
    });
  },

  //点击授权获取手机号
  getPhoneNumber(e) {
    var that = this;
    // 手机号已绑定 → 拦截授权回调，提示联系客服
    if (that.data.phoneLocked) {
      wx.showToast({ title: '手机号已绑定，如需修改请联系客服', icon: 'none', duration: 2500 });
      return;
    }
    console.log(that.data.phoneCode)
    if (that.data.phoneCode) {
      that.getMyPhone(e);
    } else {
      console.log('重新获取code')
      wx.login({
        success: res => {
          that.data.phoneCode = res.code;
          that.getMyPhone(e);
        }
      })
    }
  },

  //获取手机号
  getMyPhone(e) {
    var that = this;
    // 二次防御：只读态禁止任何解密与回写
    if (that.data.phoneLocked) return;
    var odata = {
      "encryptedData": e.detail.encryptedData,
      "iv": e.detail.iv,
      "code": that.data.phoneCode
    };
    if (e.detail.iv) {
      subapi.personal.getPhone(odata).then(function (res) {
        that.data.phoneCode = '';
        if (res.err == 0) {
          if (!res.data) {
            app.myShowToast('新手机号获取失败，请刷新重试或直接提交');
          }
          if (that.data.modified_content.indexOf('手机号') == -1) {
            that.data.modified_content.push('手机号')
          }
          that.setData({
            phone: res.data ? res.data : that.data.phone
          })
          that.isGuide(that.data.phone);
        } else {
          app.myShowToast(res.msg);
        }
      })
    }
  },

  //判断是否导购
  isGuide(phone) {
    let that = this;
    let odata = {}
    odata.phone = phone;
    subapi.personal.isGuide(odata).then(function (res) {
      if (res.err == 0) {
        if (res.data) {
          that.store.data.isGuide = res.data.isGuide == '1' ? true : false;
          // POS 会员不覆盖门店
          if (!that.data.posLocked) {
            that.setData({
              mystore: res.data.name || that.data.mystore,
              storeId: res.data.id || that.data.storeId
            })
          }
        } else {
          that.store.data.isGuide = false;
        }
      } else {
        app.myShowToast(res.msg);
      }
    })
  },

  //提交
  clickSubmit() {
    let that = this;
    if (!that.data.subKey) { return };
    if (that.email && !vm.vform.isEmail(that.email)) {
      app.myShowToast('请输入有效邮箱');
      return
    }
    // 手机号只读时，phone 字段照原样回传（不允许被任何路径改写，避免误提交）
    // 后端以当前记录手机号为准，phone 字段仅作为幂等回填
    let odata = {
      id: that._infoId,
      headimgurl: that.store.data.userInfo.headimgurl,
      nickName: that.data.editingNickName,
      phone: that.data.phone,
      sex: parseInt(that.data.sexIndex) + 1,
      birthday: that.data.birthday,
      storeProvince: that._storeProvince || '',
      storeCity: that._storeCity || '',
      storeArea: that._storeArea || '',
      csStore: that.data.csStoreName,
      storeId: that.data.storeId,
      skinTypeId: that.skinIndex >= 0 ? ((that.skinList || [])[that.skinIndex] || {}).id || '' : '',
      skinTypeName: that.skinIndex >= 0 ? ((that.skinList || [])[that.skinIndex] || {}).name || '' : '',
      hobby: that._hobby || '',
      zodiac: that.zodiacIndex >= 0 ? (that.zodiaces || [])[that.zodiacIndex]?.name || '' : '',
      constellation: that.starIndex >= 0 ? (that.stars || [])[that.starIndex]?.name || '' : '',
      email: that.email || '',
      signature: that.data.signature || ''
    }
    that.data.subKey = false;
    wx.showLoading({
      title: '提交中',
      mask: true
    })

    // 构建 POS 更新请求（仅在有未锁定的POS字段被编辑时）
    var posUpdatePromise = that._buildPOSUpdatePromise()

    // 并行提交小程序资料 + POS 更新
    Promise.all([
      subapi.personal.updateFans(odata),
      posUpdatePromise
    ]).then(function (results) {
      var res = results[0]
      var posRes = results[1]
      if (res.err == 0) {
        wx.hideLoading();
        that.store.data.userInfo = res.data;
        app.setUserPower(res.data);
        var msg = '提交成功' + (res.data.score ? (' +' + res.data.score + '币') : '')
        if (posRes && posRes.err !== 0) {
          msg = '资料已保存，会员信息同步失败'
        }
        app.myShowToast(msg, 'success');
        setTimeout(function () { wx.navigateBack({}) }, 500)
      } else {
        wx.hideLoading();
        app.myShowToast(res.msg);
      }
      that.data.subKey = true;
    }).catch(function () {
      wx.hideLoading();
      that.data.subKey = true;
      app.myShowToast('提交失败，请重试');
    })
  },

  /** 构建 POS memberUpdate 请求（仅提交被编辑过的未锁定字段） */
  _buildPOSUpdatePromise() {
    var that = this
    // 非POS会员或无原始数据，跳过
    if (!that.data.isPOSMember || !that._rawPOSData || !that.data.posMemberCode) {
      return Promise.resolve(null)
    }

    var params = { memberCode: that.data.posMemberCode }
    var hasChange = false

    // 会员姓名：可编辑 且 被修改过
    if (that.data.posNameEditable && that.data.modified_content.indexOf('会员姓名') !== -1) {
      var newPosName = that.data.posName || ''
      if (newPosName && newPosName !== that._rawPOSData.name) {
        params.name = newPosName
        hasChange = true
      }
    }

    // 性别：未锁定 且 被修改过
    // editMyInfo sexIndex: 0=男 1=女 → POS gender: "1"=男 "2"=女
    if (!that.data.posSexLocked && that.data.modified_content.indexOf('性别') !== -1) {
      params.gender = String(parseInt(that.data.sexIndex) + 1)
      hasChange = true
    }

    // 生日：未锁定 且 被修改过
    // editMyInfo birthday: "1990-03-15" → POS birthYear: "1990", birthDay: "0315"
    if (!that.data.posBirthdayLocked && that.data.modified_content.indexOf('生日') !== -1 && that.data.birthday) {
      var parts = that.data.birthday.split('-')
      if (parts.length === 3) {
        params.birthYear = parts[0]
        params.birthDay = parts[1] + parts[2]
        hasChange = true
      }
    }

    if (!hasChange) return Promise.resolve(null)

    return mrzzapi.posProxy.memberUpdate(params).catch(function (err) {
      console.error('[editMyInfo] POS memberUpdate failed:', err)
      return { err: -1, msg: 'POS更新失败' }
    })
  },

  //获取皮肤类型列表
  getSkinTypeList() {
    let that = this;
    subapi.getSkinTypeList({}).then(function (res) {
      if (res.err == 0) {
        let arr = [];
        if (res.data.list.length > 0) {
          for (let i = 0; i < res.data.list.length; i++) {
            arr.push({
              index: i,
              id: res.data.list[i].id,
              name: res.data.list[i].skinTypeName
            })
          }
        }
        // [perf] skinList 未在 WXML 中使用，改为实例属性
        that.skinList = arr
      } else {
        app.myShowToast(res.msg)
      }
    })
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    let that = this;
    // 从上一页获取会员等级信息
    var pages = getCurrentPages()
    if (pages.length >= 2) {
      var prevPage = pages[pages.length - 2]
      var offInfo = prevPage.data && prevPage.data.offlineMemberInfo
      if (offInfo && offInfo.levelName) {
        // 模糊匹配，兼容"珍珠会员"等变体；先匹配长的避免"金珍珠"被"珍珠"截胡
        var _ln = offInfo.levelName
        var _npKey = 'shell'
        if (_ln.indexOf('黑珍珠') >= 0) { _npKey = 'black-pearl' }
        else if (_ln.indexOf('金珍珠') >= 0) { _npKey = 'gold-pearl' }
        else if (_ln.indexOf('珍珠') >= 0) { _npKey = 'pearl' }
        else if (_ln.indexOf('蚌壳') >= 0) { _npKey = 'shell' }
        that.setData({
          memberLevelCode: _npKey,
          memberLevelName: offInfo.levelName
        })
      }
    }
    wx.login({
      success: res => {
        that.data.phoneCode = res.code
      }
    })
    app.checkLogin(function () {
      // [perf] zodiaces/stars/skinList/zodiacIndex/starIndex/skinIndex/email 未在 WXML 中使用，改为实例属性
      that.zodiaces = that.store.data.siteResources.zodiaces
      that.stars = that.store.data.siteResources.stars
      that.zodiacIndex = -1
      that.starIndex = -1
      that.skinIndex = -1
      that.email = ''
      that.currentSignatureLength = 0
      that.getSkinTypeList();
      that.getMyInfo();
    })
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow: function () {
    if (this.data.posLocked) return
    if (wx.getStorageSync('my_store_info')) {
      var info = wx.getStorageSync('my_store_info');
      this._storeProvince = info.storeProvince;
      this._storeCity = info.storeCity;
      this._storeArea = info.storeArea;
      this.setData({
        mystore: info.csStore,
        storeId: info.storeId,
      });
    }
  },

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide: function () {
    this.setData({
      showSexPicker: false,
      showBirthdayPicker: false,
    })
  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload: function () {
    wx.removeStorageSync('my_store_info');
    this.setData({
      showSexPicker: false,
      showBirthdayPicker: false,
    })
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage: function () {

  }
})