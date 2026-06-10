import {config} from '../config.js'
const HTTP = {
  request: function({
    url,
    data = {},
    method = 'GET',
    header = {}
  }) {
    return new Promise((resolve, reject) => {
      this._request(url, resolve, reject, data, method, header)
    })
  },
  _request:function(url, resolve, reject, data, method, header) {

    wx.request({
      url: (url.startsWith('https://') || url.startsWith('http://')) ? url : config.serverUrl + url,
      method: method,
      data: data,
      header: Object.assign({}, config.header, header, {
        'Cache-Control': 'no-cache',
        'Pragma': 'no-cache'
      }),
      enableHttp2: true,
      success: (res) => {
        const code = res.statusCode.toString()
        if (code.startsWith('2') || code === '304') {
          resolve(res.data)
        } else if(code === '401' || code === '404'){
          reject(res.data)
        }else{
          reject(res.data)
          let error_code = res.data.error_code
          this._show_error(error_code)
        }
      },
      fail: (err) => {
        reject(err)
        this._show_error(1)
      }
    })
  },

  // 私有方法
  _show_error:function(error_code) {
    if (!error_code) {
      error_code = 1
    }
    const tip = config.tips[error_code]
    wx.showToast({
      title: tip ? tip : config.tips[1],
      icon: 'none',
      duration: 2000
    })
  }
}

export {HTTP}