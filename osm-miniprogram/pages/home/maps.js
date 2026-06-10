// pages/home/maps.js
import create from '../../utils/create'
import store from '../../store/index'
const mrzzapi = require('../../apimrzz/mrzzapi')

//获取应用实例
const app = getApp()

// GCJ-02 转 WGS84（天地图使用 WGS84/CGCS2000 坐标系）
var _pi = Math.PI;
var _a = 6378245.0;
var _ee = 0.00669342162296594323;
function _transformLat(x, y) {
  var ret = -100.0 + 2.0 * x + 3.0 * y + 0.2 * y * y + 0.1 * x * y + 0.2 * Math.sqrt(Math.abs(x));
  ret += (20.0 * Math.sin(6.0 * x * _pi) + 20.0 * Math.sin(2.0 * x * _pi)) * 2.0 / 3.0;
  ret += (20.0 * Math.sin(y * _pi) + 40.0 * Math.sin(y / 3.0 * _pi)) * 2.0 / 3.0;
  ret += (160.0 * Math.sin(y / 12.0 * _pi) + 320.0 * Math.sin(y * _pi / 30.0)) * 2.0 / 3.0;
  return ret;
}
function _transformLng(x, y) {
  var ret = 300.0 + x + 2.0 * y + 0.1 * x * x + 0.1 * x * y + 0.1 * Math.sqrt(Math.abs(x));
  ret += (20.0 * Math.sin(6.0 * x * _pi) + 20.0 * Math.sin(2.0 * x * _pi)) * 2.0 / 3.0;
  ret += (20.0 * Math.sin(x * _pi) + 40.0 * Math.sin(x / 3.0 * _pi)) * 2.0 / 3.0;
  ret += (150.0 * Math.sin(x / 12.0 * _pi) + 300.0 * Math.sin(x / 30.0 * _pi)) * 2.0 / 3.0;
  return ret;
}
function gcj02ToWgs84(lat, lng) {
  var dLat = _transformLat(lng - 105.0, lat - 35.0);
  var dLng = _transformLng(lng - 105.0, lat - 35.0);
  var radLat = lat / 180.0 * _pi;
  var magic = Math.sin(radLat);
  magic = 1 - _ee * magic * magic;
  var sqrtMagic = Math.sqrt(magic);
  dLat = (dLat * 180.0) / ((_a * (1 - _ee)) / (magic * sqrtMagic) * _pi);
  dLng = (dLng * 180.0) / (_a / sqrtMagic * Math.cos(radLat) * _pi);
  return { lat: lat - dLat, lng: lng - dLng };
}

create.Page(store, {
  use: [
    'screenWidth',
    'screenHeight',
    'topLift',
    'bottomLift', //底部需要提升高度
    'isBan', //是否封禁
    'isVip', //是否会员
    'isLogin', //成功获取个人信息
    'userInfo', //个人信息
    'inviteOpenid', //邀请人openid
    'openid',
    'siteResources',
    'settingBtnshow'
  ],
  data: {
    latitude: 31.1704,  //维度（默认上海，已下移补偿）
    longitude: 121.4737, //经度（默认上海）
    isAuthorization: true, //是否打开授权页面
    locationDenied: false, //是否已被拒绝过位置授权（决定按钮走 openSetting）
    cityName: "上海市",
    storeList: [],
    multiArray: [
      [],
      []
    ],

    // 骨架屏 & 入场动画
    isSkeleton: true,
    pageReady: false,
    // 地图缩放
    mapScale: 10,
    // 导购弹窗
    showBAPopup: false,
    currentStoreId: '',
    // 地图/列表模式（默认列表）
    viewMode: 'list',
    // 空城市状态
    isEmptyCity: false,
    // 城市选择器
    showCityPicker: false,
    pickerProvinceIdx: 0,
    // 全国/全省/城市 查看范围
    viewScope: 'city',        // 'national' | 'province' | 'city'
    // [perf] currentProvince 未绑定 WXML, 改为 this.data.currentProvince 直接赋值
    totalStoreCount: 0,       // 全国门店总数
    // 省份/城市门店数量映射（用于选择器显示）
    provinceStoreCount: {},   // { '浙江省': 19, ... }
    cityStoreCount: {},       // { '杭州市': 3, ... }
    // 搜索面板
    showSearchPanel: false,
    searchValue: '',
    searchResults: [],
    searchHistory: [],
    searchLoading: false,
  },

  // 切换地图/列表模式
  onSwitchView: function(e) {
    this.setData({ viewMode: e.currentTarget.dataset.mode });
  },

  // 加载省市数据（V2 带门店数量）
  showSchemaArray() {
    var that = this;
    mrzzapi.nearbyStore.getSchemaArrayV2().then(function(res) {
      if (res.code == 200) {
        var v2Data = res.data;
        var provinces = v2Data.provinces || [];
        // 构建兼容 _SchemaArray 结构，保留门店数量
        var schemaData = [];
        var provinceCountMap = {};
        provinces.forEach(function(p) {
          var cityNames = [];
          var cityCountMap = {};
          (p.cities || []).forEach(function(c) {
            cityNames.push(c.name);
            cityCountMap[c.name] = c.store_count || 0;
          });
          schemaData.push({
            province: p.province,
            cities: cityNames,
            store_count: p.store_count || 0,
            cityStoreCount: cityCountMap
          });
          provinceCountMap[p.province] = p.store_count || 0;
        });
        // 按拼音排序省份
        schemaData.sort(function(a, b) { return a.province.localeCompare(b.province, 'zh') });
        // 各省内城市也按拼音排序
        schemaData.forEach(function(s) { s.cities.sort(function(a, b) { return a.localeCompare(b, 'zh') }) });
        that._SchemaArray = schemaData;
        // 省份列表：在最前面插入"全国"
        var provinceNames = schemaData.map(function(item) { return item.province; });
        provinceNames.unshift('全国');
        var multiArray = that.data.multiArray;
        multiArray[0] = provinceNames;
        // 默认选中"全国"（index=0），右栏为空
        multiArray[1] = [];
        that.setData({
          multiArray: multiArray,
          totalStoreCount: v2Data.total_store_count || 0,
          provinceStoreCount: provinceCountMap,
          pickerProvinceIdx: 0
        });
      }
    }).catch(function(err) {
      console.error('[门店地图] 省市数据加载失败', err);
      that._SchemaArray = []; // 防御性赋值，避免后续访问崩溃
    });
  },

  // 绘制门店 marker 图标（购物袋风格）
  _drawMarkerIcon: function(cb) {
    var that = this;
    var dpr = wx.getWindowInfo().pixelRatio || 2;
    var w = 36 * dpr;
    var h = 48 * dpr;
    var query = that.createSelectorQuery();
    query.select('#markerCanvas')
      .fields({ node: true, size: true })
      .exec(function(res) {
        if (!res || !res[0] || !res[0].node) {
          cb(null);
          return;
        }
        var canvas = res[0].node;
        var ctx = canvas.getContext('2d');
        canvas.width = w;
        canvas.height = h;

        var s = dpr;
        // 投影
        ctx.shadowColor = 'rgba(10,36,99,0.30)';
        ctx.shadowBlur = 3 * s;
        ctx.shadowOffsetY = 2 * s;

        // 底部尖角
        ctx.beginPath();
        ctx.moveTo(14 * s, 30 * s);
        ctx.lineTo(18 * s, 43 * s);
        ctx.lineTo(22 * s, 30 * s);
        ctx.fillStyle = '#0A2463';
        ctx.fill();

        // 圆角矩形主体
        var rx = 3 * s, ry = 2 * s, rw = 30 * s, rh = 30 * s, r = 7 * s;
        ctx.beginPath();
        ctx.moveTo(rx + r, ry);
        ctx.lineTo(rx + rw - r, ry);
        ctx.arcTo(rx + rw, ry, rx + rw, ry + r, r);
        ctx.lineTo(rx + rw, ry + rh - r);
        ctx.arcTo(rx + rw, ry + rh, rx + rw - r, ry + rh, r);
        ctx.lineTo(rx + r, ry + rh);
        ctx.arcTo(rx, ry + rh, rx, ry + rh - r, r);
        ctx.lineTo(rx, ry + r);
        ctx.arcTo(rx, ry, rx + r, ry, r);
        ctx.closePath();
        ctx.fillStyle = '#0A2463';
        ctx.fill();

        ctx.shadowColor = 'transparent';

        // 白色内圆角矩形
        var ix = 5 * s, iy = 4 * s, iw = 26 * s, ih = 26 * s, ir = 5 * s;
        ctx.beginPath();
        ctx.moveTo(ix + ir, iy);
        ctx.lineTo(ix + iw - ir, iy);
        ctx.arcTo(ix + iw, iy, ix + iw, iy + ir, ir);
        ctx.lineTo(ix + iw, iy + ih - ir);
        ctx.arcTo(ix + iw, iy + ih, ix + iw - ir, iy + ih, ir);
        ctx.lineTo(ix + ir, iy + ih);
        ctx.arcTo(ix, iy + ih, ix, iy + ih - ir, ir);
        ctx.lineTo(ix, iy + ir);
        ctx.arcTo(ix, iy, ix + ir, iy, ir);
        ctx.closePath();
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();

        // 购物袋图形
        ctx.fillStyle = '#0A2463';
        // 袋身
        ctx.beginPath();
        ctx.moveTo(12 * s, 14 * s);
        ctx.lineTo(11 * s, 26 * s);
        ctx.lineTo(25 * s, 26 * s);
        ctx.lineTo(24 * s, 14 * s);
        ctx.closePath();
        ctx.fill();
        // 提手
        ctx.strokeStyle = '#0A2463';
        ctx.lineWidth = 1.6 * s;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(18 * s, 14 * s, 4 * s, Math.PI, 0, false);
        ctx.stroke();
        // 袋身白色横线装饰
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 1 * s;
        ctx.beginPath();
        ctx.moveTo(12 * s, 17 * s);
        ctx.lineTo(24 * s, 17 * s);
        ctx.stroke();

        wx.canvasToTempFilePath({
          canvas: canvas,
          x: 0, y: 0,
          width: w, height: h,
          destWidth: w, destHeight: h,
          success: function(res) { cb(res.tempFilePath); },
          fail: function() { cb(null); }
        }, that);
      });
  },

  onZoomIn: function() {
    var s = Math.min(this.data.mapScale + 1, 20);
    this.setData({ mapScale: s });
  },
  onZoomOut: function() {
    var s = Math.max(this.data.mapScale - 1, 3);
    this.setData({ mapScale: s });
  },

  // 加载门店（根据 viewScope 传不同参数）
  //
  // [perf] 优化 setData 调用:
  //   原: 4 处 setData + setTimeout setData(pageReady) = 8 次 setData
  //   优化后: 每个分支 setData 1 次 + pageReady 延迟 1 次 = 最多 2 次
  //   pageReady 延迟 80ms 是为了让骨架屏过渡动画流畅
  showStoreList() {
    var that = this;
    var scope = that.data.viewScope;
    var params = { openid: that.store.data.openid };

    if (scope === 'national') {
      params.scope = 'national';
    } else if (scope === 'province') {
      params.provinceName = that.data.currentProvince;
    } else {
      params.cityName = that.data.cityName;
    }

    mrzzapi.nearbyStore.getStoreList(params).then(function(res) {
      if (res.code == 200) {
        var storeList = (res.data && res.data.data) || [];
        // 门店按名称拼音排序
        storeList.sort(function(a, b) { return (a.name || '').localeCompare(b.name || '', 'zh') });

        // 无门店 -> 显示空状态
        if (storeList.length === 0) {
          that._citySwitched = false;
          var emptyUpdate = { storeList: [], isEmptyCity: true, isSkeleton: false, pageReady: true };
          if (that._pendingCityName) {
            emptyUpdate.cityName = that._pendingCityName;
            that._pendingCityName = null;
          }
          that.setData(emptyUpdate);
          return;
        }

        var map = {};
        var iconPath = that._markerIconPath || '';
        // 全国模式门店多，callout 点击才显示避免卡顿；全省/城市模式正常显示
        var calloutDisplay = scope === 'national' ? 'BYCLICK' : 'ALWAYS';
        // [perf] 只保留渲染和业务所需字段，原始数据存 _markerIdToStore 内存 map
        // 原全量 364 家门店 setData 616KB → 精简后约 100KB
        var slimList = new Array(storeList.length);
        storeList.forEach(function(el, idx) {
          var origId = el.id;
          var lat = parseFloat(el.lat) || 0;
          var lng = parseFloat(el.lng) || 0;
          // 完整数据存内存, setData 只传精简版
          el.id = idx;
          el.storeId = origId;
          el.latitude = lat;
          el.longitude = lng;
          map[idx] = el;
          // 精简对象：只含 marker 渲染 + 列表展示需要的字段
          // 全国模式省略 callout (节省 ~91KB)，点击 marker 走 onMarkerTap
          var slim = {
            id: idx,
            storeId: origId,
            latitude: lat,
            longitude: lng,
            iconPath: iconPath,
            width: 36,
            height: 48,
            anchor: { x: 0.5, y: 1 },
            name: el.name,
            area: el.area,
            address: el.address,
            thumbimage: el.thumbimage,
            hasConsumed: el.hasConsumed,
            isMyStore: el.isMyStore,
            counter_code: el.counter_code
          };
          if (scope !== 'national') {
            slim.callout = {
              content: el.name,
              display: calloutDisplay,
              color: '#0A2463', bgColor: '#FFFFFF',
              borderRadius: 10, borderWidth: 0.5,
              borderColor: 'rgba(10,36,99,0.12)',
              padding: 10, fontSize: 13,
              textAlign: 'center'
            };
          }
          slimList[idx] = slim;
        });
        that._markerIdToStore = map;
        var update = { storeList: slimList, isSkeleton: false, isEmptyCity: false };

        // [perf] 合并 _pendingCityName 到同一次 setData
        if (that._pendingCityName) {
          update.cityName = that._pendingCityName;
          that._pendingCityName = null;
        }

        // 地图中心点和缩放级别
        if (scope === 'national') {
          // 全国模式：固定中心点，小缩放
          update.latitude = 35.86;
          update.longitude = 104.19;
          update.mapScale = 5;
        } else if (scope === 'province') {
          // 全省模式：用第一个门店坐标作为中心
          if (storeList.length > 0) {
            update.latitude = storeList[0].latitude - 0.5;
            update.longitude = storeList[0].longitude;
          }
          update.mapScale = 7;
        } else {
          // 城市模式：保持现有逻辑
          if ((that._citySwitched || !that._isLocationAuthorized) && storeList.length > 0) {
            update.latitude = storeList[0].latitude - 0.06;
            update.longitude = storeList[0].longitude;
          }
          // 从全国/全省切回城市时恢复缩放级别
          if (that._citySwitched) {
            update.mapScale = 10;
          }
        }

        that._citySwitched = false;
        that.setData(update);
        that._applyMyStoreTag();
        // [perf] pageReady 延迟设置，确保骨架屏过渡流畅
        setTimeout(function() { that.setData({ pageReady: true }); }, 80);
      } else {
        // 接口返回非 200 -> 按空状态处理（合并 isSkeleton + pageReady）
        var errUpdate = { storeList: [], isEmptyCity: true, isSkeleton: false, pageReady: true };
        if (that._pendingCityName) {
          errUpdate.cityName = that._pendingCityName;
          that._pendingCityName = null;
        }
        that.setData(errUpdate);
      }
    }).catch(function(err) {
      // 网络请求失败 -> 按空状态处理（合并 isSkeleton + pageReady）
      console.error('[门店地图] 门店列表请求失败', err);
      var catchUpdate = { storeList: [], isEmptyCity: true, isSkeleton: false, pageReady: true };
      if (that._pendingCityName) {
        catchUpdate.cityName = that._pendingCityName;
        that._pendingCityName = null;
      }
      that.setData(catchUpdate);
    });
  },

  // 城市选择器
  onOpenCityPicker: function() {
    this.setData({ showCityPicker: true });
  },
  onCloseCityPicker: function() {
    this.setData({ showCityPicker: false });
  },
  onPickProvince: function(e) {
    var idx = e.currentTarget.dataset.idx;

    if (idx === 0) {
      // 选中"全国" -> 关闭弹窗，加载全国门店
      this.data.currentProvince = '';
      this.setData({
        pickerProvinceIdx: 0,
        viewScope: 'national',
        cityName: '全国',
        showCityPicker: false
      });
      this._citySwitched = true;
      this.showStoreList();
      return;
    }

    // 选中某个省份 -> 右栏显示该省城市
    var schemaIdx = idx - 1; // _SchemaArray 无"全国"项，索引偏移
    if (!this._SchemaArray || !this._SchemaArray[schemaIdx]) return;
    var schemaItem = this._SchemaArray[schemaIdx];
    var multiArray = this.data.multiArray;
    var cityList = (schemaItem.cities || []).slice();
    // 直辖市不插入"全省/全自治区"（只有一个同名城市）
    var municipalities = ['北京市', '天津市', '上海市', '重庆市'];
    var isMunicipality = municipalities.indexOf(schemaItem.province) !== -1;
    if (!isMunicipality) {
      var pName = schemaItem.province;
      var allLabel = '全省';
      if (pName.indexOf('自治区') !== -1) allLabel = '全自治区';
      else if (pName.indexOf('特别行政区') !== -1) allLabel = '全区';
      cityList.unshift(allLabel);
    }
    multiArray[1] = cityList;
    // 更新当前城市门店数量映射
    this.setData({
      pickerProvinceIdx: idx,
      multiArray: multiArray,
      cityStoreCount: schemaItem.cityStoreCount || {}
    });
  },
  onPickCity: function(e) {
    var city = e.currentTarget.dataset.city;

    if (city === '全省' || city === '全自治区' || city === '全区') {
      // 选中"全省" -> 关闭弹窗，加载全省门店
      var schemaIdx = this.data.pickerProvinceIdx - 1;
      if (!this._SchemaArray || !this._SchemaArray[schemaIdx]) return;
      var provinceName = this._SchemaArray[schemaIdx].province;
      this.data.currentProvince = provinceName;
      this.setData({
        viewScope: 'province',
        cityName: provinceName,
        showCityPicker: false
      });
      this._citySwitched = true;
      this.showStoreList();
      return;
    }

    // 选中具体城市
    this.data.currentProvince = '';
    this.setData({
      viewScope: 'city',
      cityName: city,
      showCityPicker: false
    });
    this._citySwitched = true;
    this.showStoreList();
  },

  /**
   * 获取用户当前的地址位置
   * https://developers.weixin.qq.com/miniprogram/dev/api/location/wx.getLocation.html
   */
  goAdd() {
    var that = this;
    wx.getLocation({
      type: 'gcj02',
      isHighAccuracy: true,
      highAccuracyExpireTime: 4000,
      success(res) {
        that._userLat = res.latitude;
        that._userLng = res.longitude;
        var offsetLat = res.latitude - 0.06;
        that._isLocationAuthorized = true;
        that.setData({
          latitude: offsetLat,
          longitude: res.longitude,
          isAuthorization: false,
          isSkeleton: false
        });
        that._reverseGeocode(res.latitude, res.longitude);
      },
      fail(err) {
        console.warn('[门店地图] 定位失败', err);
        // 用户拒绝授权后 wx.getLocation 不会再弹原生框，标记 denied 让按钮切到 openSetting
        var denied = !!(err && typeof err.errMsg === 'string' && err.errMsg.indexOf('deny') !== -1);
        var failUpdate = { isSkeleton: false };
        if (denied) failUpdate.locationDenied = true;
        that.setData(failUpdate);
        that.showStoreList();
      }
    });
  },

  // 用户在系统设置页操作位置权限后回调（open-type="openSetting"）
  onLocationSettingResult: function(e) {
    var auth = e && e.detail && e.detail.authSetting;
    if (auth && auth['scope.userLocation']) {
      // 用户在设置页打开了位置授权 -> 重新走定位流程
      this.setData({ locationDenied: false });
      this.goAdd();
    } else {
      wx.showToast({ title: '未开启位置权限', icon: 'none' });
    }
  },

  // 天地图逆地理编码：坐标 -> 城市名
  //
  // [perf] 通过 _pendingCityName 暂存城市名，在 showStoreList 的 setData 中一并设置，
  //   避免单独的 setData({ cityName }) 调用
  _reverseGeocode: function(lat, lng) {
    var that = this;
    // GCJ-02 -> WGS84，天地图使用 WGS84 坐标系
    var wgs = gcj02ToWgs84(lat, lng);
    var postStr = JSON.stringify({ lon: wgs.lng, lat: wgs.lat, ver: 1 });
    var url = 'https://api.tianditu.gov.cn/geocoder?postStr=' + encodeURIComponent(postStr) + '&type=geocode&tk=464cd46e6830b66dfd7d5fac5398513f';
    wx.request({
      url: url,
      method: 'GET',
      success: function(res) {
        var city = '';
        if (res.data && res.data.result && res.data.result.addressComponent) {
          var comp = res.data.result.addressComponent;
          city = comp.city;
        }
        if (city) {
          that._pendingCityName = city;
          // 同步更新 data 供 showStoreList 的 API 参数读取
          that.data.cityName = city;
        }
        that.showStoreList();
      },
      fail: function(err) {
        console.warn('[门店地图] 逆地理编码请求失败', err);
        that.showStoreList();
      }
    });
  },

  // ===== 搜索面板 =====
  onOpenSearch: function () {
    var cache = this._loadSearchCache();
    this.setData({
      showSearchPanel: true,
      searchValue: cache.keyword || '',
      searchResults: cache.results || [],
      searchLoading: false
    });
    if (!cache.keyword) {
      this._loadSearchHistory();
    }
  },
  onSearchClose: function () {
    this.setData({ showSearchPanel: false, searchLoading: false });
  },
  onSearchInput: function (e) {
    var that = this;
    var value = e.detail.value;
    that.setData({ searchValue: value });
    if (!value || value.length < 2) {
      that._clearSearchCache();
      that.setData({ searchResults: [], searchLoading: false });
      that._loadSearchHistory();
      return;
    }
    if (that._searchTimer) clearTimeout(that._searchTimer);
    that._searchTimer = setTimeout(function () {
      that.setData({ searchLoading: true });
      mrzzapi.nearbyStore.searchStore({ keyword: value }).then(function (res) {
        if (res.code == 200) {
          var results = res.data || [];
          that.setData({ searchResults: results, searchLoading: false });
          that._saveSearchCache(value, results);
        } else {
          that.setData({ searchLoading: false });
        }
      }).catch(function () { that.setData({ searchLoading: false }); });
    }, 300);
  },
  onSearchClear: function () {
    this._clearSearchCache();
    this.setData({ searchValue: '', searchResults: [], searchLoading: false });
    this._loadSearchHistory();
  },
  onTapSearchResult: function (e) {
    var that = this;
    var dataset = e.currentTarget.dataset;
    that._saveSearchCache(that.data.searchValue, that.data.searchResults);
    // 记录历史
    mrzzapi.nearbyStore.addSearchHistory({
      openid: that.store.data.openid,
      storeId: dataset.id,
      storeName: dataset.name
    }).catch(function () {});
    // 关闭搜索并打开门店详情
    that.setData({ showSearchPanel: false });
    that._openStorePopup(dataset.id);
  },
  _getSearchCacheKey: function () {
    return 'home_maps_search_cache';
  },
  _saveSearchCache: function (keyword, results) {
    if (!keyword || keyword.length < 2) {
      return;
    }
    wx.setStorageSync(this._getSearchCacheKey(), {
      keyword: keyword,
      results: results || []
    });
  },
  _loadSearchCache: function () {
    var cache = wx.getStorageSync(this._getSearchCacheKey());
    if (!cache || typeof cache !== 'object') {
      return { keyword: '', results: [] };
    }
    return {
      keyword: cache.keyword || '',
      results: Array.isArray(cache.results) ? cache.results : []
    };
  },
  _clearSearchCache: function () {
    wx.removeStorageSync(this._getSearchCacheKey());
  },
  onTapHistory: function (e) {
    var that = this;
    var dataset = e.currentTarget.dataset;
    that.setData({ showSearchPanel: false, searchValue: '', searchResults: [] });
    that._openStorePopup(dataset.id);
  },
  _loadSearchHistory: function () {
    var that = this;
    mrzzapi.nearbyStore.getSearchHistory({
      openid: that.store.data.openid
    }).then(function (res) {
      if (res.code == 200) {
        var list = (res.data || []).map(function (item) {
          return { id: item.id, storeId: item.store_id, storeName: item.store_name };
        });
        that.setData({ searchHistory: list });
      }
    }).catch(function () {});
  },
  onDelHistory: function (e) {
    var that = this;
    var index = e.currentTarget.dataset.index;
    var id = e.currentTarget.dataset.id;
    var list = that.data.searchHistory;
    list.splice(index, 1);
    that.setData({ searchHistory: list });
    mrzzapi.nearbyStore.deleteSearchHistory({ openid: that.store.data.openid, id: id }).catch(function () {});
  },
  onClearHistory: function () {
    this.setData({ searchHistory: [] });
    mrzzapi.nearbyStore.clearSearchHistory({ openid: this.store.data.openid }).catch(function () {});
  },
  toStore: function (event) {
    var id = event.currentTarget.dataset.id;
    this._openStorePopup(id);
  },

  // 点击 marker / callout -> 打开门店详情弹窗
  onMarkerTap(e) {
    if (this.data.showBAPopup || this.data.showCityPicker) return;
    var markerId = e.detail.markerId;
    var storeData = this._markerIdToStore[markerId];
    if (!storeData) return;
    this._openStorePopup(storeData.storeId);
  },

  onCallouttap(e) {
    if (this.data.showBAPopup || this.data.showCityPicker) return;
    this.onMarkerTap(e);
  },

  // 打开门店详情弹窗（统一入口）
  _openStorePopup: function(storeId) {
    this._doOpenPopup(storeId);
  },

  _doOpenPopup: function(storeId) {
    this.setData({
      showBAPopup: true,
      currentStoreId: storeId,
    });
  },

  onCloseBAPopup: function() {
    this.setData({ showBAPopup: false });
  },

  // 阻止触摸事件冒泡（弹窗用）
  noop: function() {},

  onLoad: function (options) {
    var that = this;
    that._markerIdToStore = {};
    that._markerIconPath = '';
    that._myStoreMatch = null; // { type: 'counter_code' | 'storeId', value: '' }
    app.checkLogin(function(){
      wx.getSetting({
        success(res) {
          var scope = res.authSetting['scope.userLocation'];
          if (scope === true) {
            that.setData({ isAuthorization: false });
          } else if (scope === false) {
            // 之前已被拒绝过 -> 直接切到 openSetting 按钮，不再调 wx.getLocation（会静默 fail）
            that.setData({ locationDenied: true, isSkeleton: false });
            that.showStoreList();
            return;
          }
          // scope === undefined（首次）或 true（已授权）-> 走正常 getLocation 流程
          that.goAdd();
        }
      });
      // showSchemaArray V2 同时加载省份列表和城市列表（带门店数量）
      that.showSchemaArray();
      // 查询"我的门店"：POS会员用 belongCounterCode，非POS用 userInfo.storeId
      that._loadMyStore();
    });

  },

  // 查询"我的门店"匹配条件
  _loadMyStore: function() {
    var that = this;
    var phone = that.store.data.userInfo && that.store.data.userInfo.phone;
    if (phone) {
      // 有手机号 -> 尝试查 POS 会员
      mrzzapi.posProxy.memberFindOne({ mobilePhone: phone }).then(function(res) {
        if (res && res.err === 0 && res.data && res.data.belongCounterCode) {
          that._myStoreMatch = { type: 'counter_code', value: res.data.belongCounterCode };
        } else {
          // 非POS会员，用 fans storeId
          that._fallbackFansStore();
        }
        that._applyMyStoreTag();
      }).catch(function() {
        that._fallbackFansStore();
        that._applyMyStoreTag();
      });
    } else {
      that._fallbackFansStore();
    }
  },

  _fallbackFansStore: function() {
    var storeId = this.store.data.userInfo && this.store.data.userInfo.storeId;
    if (storeId) {
      this._myStoreMatch = { type: 'storeId', value: storeId };
    }
  },

  // 给已加载的门店列表打"我的门店"标签
  _applyMyStoreTag: function() {
    var match = this._myStoreMatch;
    if (!match) return;
    var list = this.data.storeList;
    if (!list || list.length === 0) return;
    var changed = false;
    list.forEach(function(item) {
      var isMatch = false;
      if (match.type === 'counter_code') {
        isMatch = item.counter_code && item.counter_code === match.value;
      } else {
        isMatch = item.storeId === match.value;
      }
      if (isMatch && !item.isMyStore) {
        item.isMyStore = true;
        changed = true;
      }
    });
    if (changed) {
      this.setData({ storeList: list });
    }
  },

  onShow: function () {
    var that = this;
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({ selected: 3 })
    }
    // 从搜索页返回，定位到选中门店并打开弹窗
    if (that._pendingStore) {
      var ps = that._pendingStore;
      that._pendingStore = null;
      if (ps.lat && ps.lng) {
        // [perf] 合并 latitude/longitude/viewMode 为一次 setData
        that.setData({
          latitude: parseFloat(ps.lat) - 0.06,
          longitude: parseFloat(ps.lng),
          viewMode: 'map'
        });
      }
      setTimeout(function() {
        that._openStorePopup(ps.id);
      }, 300);
    }
  },

  // 回到当前位置
  onLocateMe: function() {
    var that = this;
    if (that._userLat && that._userLng) {
      that.setData({ latitude: that._userLat, longitude: that._userLng });
    }
    if (that._mapCtx) {
      that._mapCtx.moveToLocation();
    }
  },

  onReady: function () {
    var that = this;
    that._mapCtx = wx.createMapContext('storeMap', that);
    that._drawMarkerIcon(function(path) {
      if (path) {
        that._markerIconPath = path;
        // 如果门店已加载过，刷新 marker 图标
        if (that.data.storeList.length > 0) {
          var list = that.data.storeList;
          list.forEach(function(el) {
            el.iconPath = path;
            el.width = 36;
            el.height = 48;
            el.anchor = { x: 0.5, y: 1 };
          });
          that.setData({ storeList: list });
        }
      }
    });
  },

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide: function () {

  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload: function () {
    this.data.isNavigator = false
  },

  //分享
  onShareAppMessage: function () {

  },
})