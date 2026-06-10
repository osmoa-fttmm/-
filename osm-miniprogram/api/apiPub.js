const {config,isTest,isDebug} = require('../config.js')
const {HTTP} = require('http.js')

var subapi={}

// 内存缓存 token，避免每次请求同步读 Storage 阻塞主线程
var _tokenCache = null;
subapi.getToken = function () {
  if (!_tokenCache) {
    _tokenCache = wx.getStorageSync('token');
  }
  return _tokenCache;
}
subapi.setToken = function (token) {
  _tokenCache = token;
  wx.setStorageSync('token', token);
}
subapi.clearToken = function () {
  _tokenCache = null;
}

subapi.getAjax = function (method, url, params) {
  var token = subapi.getToken();
  // 如果Params为空或未定义，则将空对象分配给Params。
  params = params || {}
  params.token = token
  var header={Authorization:'Bearer '+token}
  return new Promise(function (resolve, reject) {
    if(isDebug){
    }
    HTTP.request({
      url: url,
      data: params,
      method: method,
      header: header
    }).then(function(res){
      resolve(res)
    },function(res){
      if (res && res.err == -1) {//约定code为-1时表示需要登录(比如token过期)
        subapi.clearToken();
        subapi.login().then(function () {
          subapi.getAjax(method, url, params).then(resolve, reject);
        }, function(loginErr) {
          reject(loginErr || res);
        })
      } else {
        reject(res);
      }
    })
  })
}

subapi.login = function () {
  return new Promise(function (resolve, reject) {
    if (isTest) {
      return resolve({
        code: 200,
        data: {
          isGuest: true,
          headimgurl:"",
          nickname:""
        }
      });
    } else {
      wx.login({
        success: function (res1) {
          if (res1.code) {
            var params = { code: res1.code };
            subapi.getAjax("post", "wx/fans/infoLogin", params).then(function (res) {
              if(res.err == 0){
                if (res.data) {
                  subapi.setToken(res.data.token);
                  wx.setStorageSync('openid', res.data.openid);
                  // 静默同步 unionid 到 PHP 后端 fans 表
                  if (res.data.unionid && res.data.openid) {
                    wx.request({
                      url: 'https://mrzz.osmyxy.com/api/fans/updateUnionid',
                      method: 'POST',
                      header: { 'content-type': 'application/x-www-form-urlencoded' },
                      data: { openid: res.data.openid, unionid: res.data.unionid },
                      enableHttp2: true,
                    })
                  }
                }
                resolve(res);
              }
              else {
                wx.showToast({
                  title: res.errMsg || '登录失败！',
                  icon: 'none',
                  duration: 2000
                })
                reject(res);
              }
            }, reject);
          } else {
            wx.showToast({
              title: res1.errMsg || '登录失败！',
              icon: 'none',
              duration: 2000
            })
            reject(res1);
          }
        }
      })
    }
  });
}
subapi.post = function (url,params,testData) {
  return new Promise(function (resolve, reject) {
    if (isTest) {
      resolve(testData);
    } else {
      subapi.getAjax("post", url, params).then(resolve, reject);
    }
  });
}
subapi.get = function (url,params,testData) {
  return new Promise(function (resolve, reject) {
    if (isTest) {
      resolve(testData);
    } else {
      subapi.getAjax("get", url, params).then(resolve, reject);
    }
  });
}

module.exports=subapi