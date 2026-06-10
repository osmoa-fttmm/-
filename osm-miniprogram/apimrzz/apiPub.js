const { config, isTest, isDebug } = require('../config.js')
const { HTTP } = require('http.js')

var mrzzapi = {}

// 内存缓存 mrzztoken
var _mrzzTokenCache = null;
mrzzapi.getToken = function () {
  if (!_mrzzTokenCache) {
    _mrzzTokenCache = wx.getStorageSync('mrzztoken');
  }
  return _mrzzTokenCache;
}
mrzzapi.setToken = function (token) {
  _mrzzTokenCache = token;
  wx.setStorageSync('mrzztoken', token);
}
mrzzapi.clearToken = function () {
  _mrzzTokenCache = null;
}

mrzzapi.getAjax = function (method, url, params) {

  var token = mrzzapi.getToken();
  params = params || {}
  params.token = token
  var header = { token: token }
  return new Promise(function (resolve, reject) {
    HTTP.request({
      url: url,
      data: params,
      method: method,
      header: header
    }).then(function (res) {
      resolve(res)
    }, function (res) {
      if (res && res.code == 401) {//约定code为401时表示需要登录(比如token过期)
        mrzzapi.clearToken();
        mrzzapi.login().then(function () {
          mrzzapi.getAjax(method, url, params).then(resolve, reject);
        }, function(loginErr) {
          reject(loginErr || res);
        })
      } else {
        reject(res);
      }
    })
  })
}

mrzzapi.login = function () {
  return new Promise(function (resolve, reject) {
    let params = {}
    params.username = wx.getStorageSync('openid')
    mrzzapi.getAjax("post", "api/user/register", params).then(function (res) {
      if (res.code == 1) {
        if (res.data) {
          mrzzapi.setToken(res.data.userinfo.token);
        }
        resolve(res);
      }
      else {
        wx.showToast({
          title: res.errMsg || '登录失败！',
          icon: 'none',
          duration: 2000
        })
        reject(res)
      }
    }, reject);
  })
}

mrzzapi.post = function (url, params, testData) {
  return new Promise(function (resolve, reject) {
    if (isTest) {
      resolve(testData);
    } else {
      mrzzapi.getAjax("post", url, params).then(resolve, reject);
    }
  });
}

mrzzapi.get = function (url, params, testData) {
  return new Promise(function (resolve, reject) {
    if (isTest) {
      resolve(testData);
    } else {
      mrzzapi.getAjax("get", url, params).then(resolve, reject);
    }
  });
}

module.exports = mrzzapi