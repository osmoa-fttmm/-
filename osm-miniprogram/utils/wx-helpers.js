/**
 * 微信小程序通用 UI/导航工具函数
 * 从 app.js 提取的无状态封装函数
 */

/**
 * 接口错误提示（延迟 300ms 后显示）
 * @param {string} msg - 提示文本
 * @param {string} [icon] - 图标类型，默认 'none'
 * @param {Function} [callback] - 提示结束后的回调
 */
function myShowToast(msg, icon, callback) {
  setTimeout(function () {
    wx.showToast({
      title: msg,
      icon: icon || 'none',
      mask: true,
      duration: 2000
    })
    if (callback) {
      setTimeout(function () {
        callback();
      }, 2000)
    }
  }, 300)
}

/**
 * 复制文本到剪贴板
 * @param {string} text - 要复制的文本
 */
function copyText(text) {
  wx.setClipboardData({
    data: text,
    success: function (res) {}
  })
}

/**
 * 通用页面跳转（navigateTo 失败时降级 switchTab）
 * @param {string} url - 目标页面路径
 */
function goPage(url) {
  wx.navigateTo({
    url: url,
    fail: () => {
      wx.switchTab({
        url: url,
      });
    }
  });
}

/**
 * 返回上一页，失败则跳转首页
 */
function backToPage() {
  wx.navigateBack({
    delta: 1,
    fail: () => {
      wx.switchTab({
        url: '/pages/home/index',
      });
    }
  });
}

/**
 * 字符串包含检查
 * @param {string} text - 源字符串
 * @param {string} x - 要查找的子串
 * @returns {boolean}
 */
function isX(text, x) {
  if (text.indexOf(x) != -1) {
    return true
  }
  return false
}

/**
 * 敬请期待提示
 */
function unReady() {
  wx.showToast({
    title: '敬请期待',
    icon: 'none',
    duration: 2000
  })
}

/**
 * 个人签名分行处理
 * @param {string} oldTxt - 签名文本
 * @param {number} lineLength - 每行最大字符数
 * @returns {string} 分行后的文本
 */
function signBranch(oldTxt, lineLength) {
  if (oldTxt) {
    if (oldTxt.length > lineLength) {
      if (/^[,||，||。||.||\！||\!||\?||\？||、||；]/.test(oldTxt.slice(lineLength))) {
        return oldTxt.slice(0, lineLength) + '\n' + oldTxt.slice(lineLength + 1)
      } else {
        return oldTxt.slice(0, lineLength) + '\n' + oldTxt.slice(lineLength)
      }
    } else {
      return oldTxt
    }
  }
}

module.exports = {
  myShowToast: myShowToast,
  copyText: copyText,
  goPage: goPage,
  backToPage: backToPage,
  isX: isX,
  unReady: unReady,
  signBranch: signBranch
}
