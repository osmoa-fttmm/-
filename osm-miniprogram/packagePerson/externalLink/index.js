Page({

  data: {
    // 测试链接
  url: 'https://mp.weixin.qq.com/s/zCEiDYtun04j_JTWxdXBSg'
},

  open() {
    var url = this.data.url
      wx.navigateTo({
        // 注意修改路径 ↓
          url: `/packagePerson/externalLink/webView?url=${url}`
      })
  },

})
