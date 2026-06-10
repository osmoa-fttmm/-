import create from '../../utils/create'
import store from '../../store/index'
import subapi from '../../api/subapi'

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
    'isGuide'
  ],

  /**
   * 页面的初始数据
   */
  data: {
    pageTitle: '选择门店',
    provinces: [],
    provinceIndex: 0,
    allCitys: [],
    citys: [],
    cityIndex: 0,
    allAreas: [],
    areas: [],
    areaIndex: 0,
    stores: [],
    storeIndex: 0,
    mystore: '',
    storeProvince: '',
    storeCity: '',
    storeArea: '',
    subKey: true,
    fromType: 1,            //跳转来源  1 默认   2 礼品兑换   3 奖品兑换
    prizeLogId: '',         //中奖记录id
  },
  
  //获取省市区
  getCitys(){
    let that = this;
    subapi.personal.getCitys({}).then(function(res){
      if(res.err == 0){
        let arr = [];
        let arr2 = [];
        let arr3 = [];
        for(let i in res.data[0]){
          arr.push({
            id: i,
            name: res.data[0][i] 
          })
        }
        for (let j in res.data[1].childs) {
          arr2.push({
            id: j,
            name: res.data[1].childs[j]
          })
        }
        for (let k in res.data[2].areaChilds) {
          arr3.push({
            id: k,
            name: res.data[2].areaChilds[k]
          })
        }
        arr.unshift({
          id: '000000',
          name: '请选择'
        })
        that.setData({
          provinces: arr
        })
        that.data.allCitys = arr2;
        that.data.allAreas = arr3;
        if(that.data.storeProvince){
          for (let i = 0; i < arr.length; i++) {
            if (arr[i].name == that.data.storeProvince) {
              that.setData({
                provinceIndex: i
              })
              break;
            }
          }
          that.getMycity(that.data.provinceIndex);
        }
        if(that.data.storeCity){
          for (let i = 0; i < that.data.citys.length; i++) {
            if (that.data.citys[i].name == that.data.storeCity) {
              that.setData({
                cityIndex: i
              })
              break;
            }
          }
          that.getMyarea(that.data.cityIndex);
          if (!that.data.storeArea){that.getStores()};
        }
        if(that.data.storeArea){
          for (let i = 0; i < that.data.areas.length; i++) {
            if (that.data.areas[i].name == that.data.storeArea) {
              that.setData({
                areaIndex: i
              })
              break;
            }
          }
          that.getStores();
        }
      }else{
        app.myShowToast(res.msg);
      }
    })
  },

  //获取门店
  getStores(){
    let that = this;
    let odata = {};
    odata.province = that.data.provinces[that.data.provinceIndex].name;
    odata.city = that.data.citys[that.data.cityIndex].name;
    if(that.data.areaIndex > 0){ odata.area = that.data.areas[that.data.areaIndex].name};
    subapi.personal.getStoresByCity(odata).then(function(res){
      if(res.err == 0){
        let arr = [];
        if(res.data.list.length>0){
          for(let i=0;i<res.data.list.length;i++){
            arr.push({
              id: res.data.list[i].id,
              name: res.data.list[i].name
            })
          }
        }else{
          arr.push({
            id: '111111',
            name: '未找到门店'
          })
        }
        that.setData({
          stores: arr
        })
        if(that.data.mystore){
          for (let i = 0; i < arr.length; i++) {
            if (arr[i].name == that.data.mystore) {
              that.setData({
                storeIndex: i
              })
              break;
            }
          }
        }
      }else{
        app.myShowToast(res.msg);
      }
    })
  },

  //点击选择城市
  clickCity(){
    app.myShowToast('请先选择省份');
  },

  //点击选择区
  clickArea() {
    app.myShowToast('请先选择城市');
  },

  //点击选择门店
  clickStore(){
    app.myShowToast('请先选择省市');
  },

  //选择省份
  provinceChange(e){
    this.setData({
      provinceIndex: e.detail.value,
      storeProvince: '',
      cityIndex: 0,
      areaIndex: 0,
      storeIndex: 0,
      stores: []
    })
    this.getMycity(e.detail.value);
  },

  //根据省份筛选
  getMycity(provinceIndex) {
    let _city = [];
    for (let i = 0; i < this.data.allCitys.length; i++) {
      if (this.data.allCitys[i].id.substr(0, 2) == this.data.provinces[provinceIndex].id.substr(0, 2)) {
        _city.push({
          id: this.data.allCitys[i].id,
          name: this.data.allCitys[i].name
        })
      }
    }
    _city.unshift({
      id: '000000',
      name: '请选择'
    })
    this.setData({
      citys: _city
    })
  },

  //选择城市
  cityChange(e){
    this.setData({
      cityIndex: e.detail.value,
      storeCity: '',
      areaIndex: 0,
      storeIndex: 0
    })
    this.getMyarea(e.detail.value);
    this.getStores();
  },

  //根据城市筛选区
  getMyarea(cityIndex) {
    let _area = [];
    for (let i = 0; i < this.data.allAreas.length; i++) {
      if (this.data.allAreas[i].id.substr(0, 4) == this.data.citys[cityIndex].id.substr(0, 4)) {
        _area.push({
          id: this.data.allAreas[i].id,
          name: this.data.allAreas[i].name
        })
      }
    }
    _area.unshift({
      id: '000000',
      name: '请选择'
    })
    this.setData({
      areas: _area
    })
  },

  //选择区
  areaChange(e){
    this.setData({
      areaIndex: e.detail.value,
      storeArea: '',
      storeIndex: 0
    })
    this.getStores();
  },

  //选择门店
  storeChange(e){
    this.setData({
      storeIndex: e.detail.value,
      mystore: ''
    })
  },

  //确定
  submit(){
    let that = this;
    if (!that.data.subKey){return}
    if(that.data.provinceIndex<0){
      app.myShowToast('请选择省份');
      return
    }
    if (that.data.cityIndex < 0) {
      app.myShowToast('请选择城市');
      return
    }
    if (that.data.storeIndex < 0 || that.data.stores[that.data.storeIndex].id == '111111') {
      app.myShowToast('请选择门店');
      return
    }
    let odata = {};
    odata.id = that.store.data.userInfo.id,
    odata.storeProvince = that.data.provinces[that.data.provinceIndex].name;
    odata.storeCity = that.data.citys[that.data.cityIndex].name;
    if (that.data.areaIndex > 0) { odata.storeArea = that.data.areas[that.data.areaIndex].name };
    odata.csStore = that.data.stores[that.data.storeIndex].name;
    odata.storeId = that.data.stores[that.data.storeIndex].id;
    let odata2 = {};
    odata2.id = that.data.prizeLogId,
    odata2.fansStoreId = that.data.stores[that.data.storeIndex].id;
    that.data.subKey = false;
    if(that.data.fromType == 2){
      that.updateFans(odata);
    } else if (that.data.fromType == 3){
      that.updateFans(odata);
      that.updateAwarded(odata2);
    } else if(that.data.fromType == 4){
      that.updateFans(odata,function(){
        that.store.data.showStore = true
      });
    } else {
      wx.setStorageSync('my_store_info', odata);
      wx.navigateBack({});
    }
  },

  //更新fans信息
  updateFans(odata,cb){
    let that = this;
    subapi.personal.updateFans(odata).then(function (res) {
      if (res.err == 0) {
        that.store.data.userInfo = res.data;
        app.setUserPower(res.data);
        if(that.data.fromType != 3){
          app.myShowToast('绑定门店成功', 'success');
        }
        wx.navigateBack({
          success: function(){
            if(cb){cb()}
          }
        });
      } else {
        app.myShowToast(res.msg);
      }
      that.data.subKey = true;
    })
  },

  //更新中奖信息
  updateAwarded(odata2){
    let that = this;
    subapi.activitys.updateAwarded(odata2).then(function(res){
      if(res.err == 0){
        app.myShowToast('绑定门店成功', 'success');
      }else{
        app.myShowToast(res.msg);
      }
    })
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    let that = this;
    if(options){
      that.setData({
        prizeLogId: options.prizeLogId || '',
        fromType: options.fromType ? options.fromType : 1,
        mystore: options.store || '',
        storeProvince: options.province || '',
        storeCity: options.city || '',
        storeArea: options.area || '',
      })
    }
    app.checkLogin(function(){
      that.getCitys()
    })
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage: function () {

  }
})