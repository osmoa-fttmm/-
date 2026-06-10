// train/pages/course/ca.js
Page({

  /**
   * 页面的初始数据
   */
  data: {
    name:'',
    courseList:[],
    year:'',
    month:'',
    day:''
    },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    let that = this;
    if (options && options.name && options.course && options.year && options.month && options.day) {
      let courseList = []
      // 如果course文字长度在1-10则courseList[0] = course
      // 如果course文字长度大于10则courseList[0] = course.substring(0,10) courseList[1] = course.substring(10)
      if(options.course.length<=10){
        courseList.push(options.course)
      }else{
        courseList.push(options.course.substring(0,10))
        courseList.push(options.course.substring(10))
      }
      this.setData({
        name: options.name,
        courseList: courseList,
        year: options.year,
        month: options.month,
        day: options.day
      })
    }
  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady() {
 
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {
    const query = wx.createSelectorQuery()
    query.select('#myCanvas')
      .fields({ node: true, size: true })
      .exec((res) => {
        const canvas = res[0].node
        const ctx = canvas.getContext('2d')

        const dpr = wx.getSystemInfoSync().pixelRatio
        // 宽度 = 700rpx
        // 高度 = 1982/1400 * 700
        canvas.width = 700 * dpr
        canvas.height = 991 * dpr
        ctx.scale(dpr, dpr)
        
        // 背景图 https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/74ec8876-67f8-4417-8386-c0c75c8f6009.png
        // 宽度为700，高度为 1982/1400 * 700
        const img = canvas.createImage()
        img.src = 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/74ec8876-67f8-4417-8386-c0c75c8f6009.png'
        img.onload = () => {
          ctx.drawImage(img, 0, 0, 700, 991)
          ctx.font = 'bold 24px Arial'
          ctx.fillStyle = '#000'
          ctx.fillText(this.data.name, 120, 365)
          let courseList = this.data.courseList
          
          if(courseList.length>1){
            ctx.fillText(courseList[0], 330, 430)
            ctx.fillText(courseList[1], 330, 460)
          }else{
            ctx.fillText(courseList[0], 330, 450)
          }
          ctx.fillText(this.data.year, 410, 825)
          ctx.fillText(this.data.month, 500, 825)
          ctx.fillText(this.data.day, 550, 825)
        }

        
      })
  },

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide() {

  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload() {

  },

  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh() {

  },

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom() {

  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {

  }
})