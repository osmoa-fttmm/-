// 定义了一个封装了 axios HTTP 请求的自定义模块 subapi
// 用于简化 API 调用和统一处理全局设置（如令牌管理）

import axios from 'axios'
import baseSetting from '@/settings'

let subapi = {};

// 测试模式开关
subapi.isTest = false;

// **baseSetting.baseUrl**: 全局配置的 API 根路径（如 https://api.example.com）
// 创建 axios 实例​：复用配置，避免重复代码
subapi.ajax = axios.create({
  baseURL: baseSetting.baseUrl, // API 基础地址（从 settings 配置获取）
  timeout: 100000, // 请求超时时间（100 秒）
});


// ​流程​：
// 发送登录请求到 permission/account/login
// 成功时：将返回的 token 添加到后续所有请求的 Authorization 请求头
// 失败时：拒绝 Promise
// ​用途​：登录后自动管理认证令牌。
subapi.login = function (params) {

  // 清空历史令牌
  subapi.ajax.defaults.headers.common["Authorization"] = null;
  return new Promise(function (resolve, reject) {
    return subapi.getAjax("post", "permission/account/login", params).then(function (res) {
      if (res.err == 0) {   
        // 成功登录 

        // 设置全局请求头：添加 Bearer Token
        subapi.ajax.defaults.headers.common["Authorization"] = "Bearer " + res.data.token;
        
        // 返回登录结果
        resolve(res)
      } else {
        // 登录失败

        reject(res)
      }
    }, reject);
  })
},


// ​参数处理​：
// ​GET 请求​：自动将 params 对象转换为 URL 查询字符串（如 ?name=John&age=20）
// ​非 GET 请求​：params 作为请求体发送
// ​响应处理​：
// 成功时返回 res.data（剥离 Axios 包装层）
// 401 错误时静默处理，返回 { err: 0 }（可能用于跳过登录拦截）
// 其他错误直接抛出
subapi.getAjax = function (method, url, params, responseTypes) {
  return new Promise(function (resolve, reject) {
    let subUrl = url;

    // GET 请求拼接参数到 URL
    if (method == "get" && params) {
      var arr = [];
      for (let s in params) {
        // 转换参数为 key=value 格式
        arr.push([s, params[s]].join("="))
      }
      subUrl += "?" + arr.join("&");
    }

    // 发送请求
    subapi.ajax({
      method: method,
      url: subUrl,
      data: params, // POST/PUT 请求体
      responseType: responseTypes || ""  // 响应数据类型（如 "blob" 用于文件下载）
    }).then(function (res) { 
      // 提取响应中的 data 字段
      resolve(res.data);
    }, function (err) {
      if (err.toString().indexOf(401) > -1) {
        // 特殊处理 401 未授权错误

        // 返回模拟成功响应
        resolve({
          err: 0
        })
      } else {

        // 其他错误直接拒绝
        reject(err)
      }
    });
  });
}


// 导出封装对象
export default subapi;
