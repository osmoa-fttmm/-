import axios from 'axios'
import baseSetting from '@/settings'

let mrzzapi = {};
mrzzapi.isTest = false;
mrzzapi.ajax = axios.create({
  baseURL: baseSetting.mrzzUrl,
  timeout: 100000,
});

mrzzapi.login = function (params) {
  mrzzapi.ajax.defaults.headers.common["token"] = null;
  return new Promise(function (resolve, reject) {
    return mrzzapi.getAjax("post", "user/login", params).then(function (res) {
      if (res.code == 1) {
        mrzzapi.ajax.defaults.headers.common["token"] = res.data.userinfo.token;
        resolve(res)
      } else {
        reject(res)
      }
    }, reject);
  })
},
mrzzapi.getAjax = function (method, url, params, responseTypes) {
  // 从cookie获得Mrzz-Token
  var token = document.cookie.replace(/(?:(?:^|.*;\s*)Mrzz-Token\s*\=\s*([^;]*).*$)|^.*$/, "$1");
  // console.log("Extracted token from cookie:", token); // 检查提取的token

  params = params || {};
  // 将 token 添加到请求参数中 (作为备选方案)
  params.token = token;
  // console.log("Request params (including token):", params);

  // 正确设置 HTTP 请求头，键名为 'Token'
  // var header = { "HTTP_TOKEN": token }; // 错误的键名
  var header = { "Token": token }; // 正确的键名
  // Token header 已设置（生产环境不输出）

  return new Promise(function (resolve, reject) {
      let subUrl = url;
      if (method == "get" && params) {
          var arr = [];
          for (let s in params) {
              // 注意：如果 token 已经在 header 中发送，通常不需要再放在 URL 参数里。
              // 但如果后端也需要从参数获取，可以保留。
              arr.push([encodeURIComponent(s), encodeURIComponent(params[s])].join("=")); // 对参数进行编码是好习惯
          }
          if (arr.length > 0) {
              subUrl += "?" + arr.join("&");
          }
      }
      mrzzapi.ajax({
          method: method,
          url: subUrl, // 对于 GET 请求，URL 已经包含了参数
          data: method.toLowerCase() !== 'get' ? params : undefined, // 对于非 GET 请求，发送 data
          responseType: responseTypes || "",
          headers: header // 使用修正后的 header
      }).then(function (res) {
          // console.log("AJAX Success Response:", res);
          resolve(res.data);
      }, function (err) {
          // console.error("AJAX Error:", err); // 使用 console.error 更合适
          if (err.toString().indexOf('401') > -1) { // 检查字符串 '401'
               // resolve({ err: 0 }); // 通常 401 应该 reject 或特殊处理，而不是 resolve 成功对象
               reject(new Error('Unauthorized (401)')); // 建议 reject
          } else {
              reject(err);
          }
      });
  });
};





export default mrzzapi;
