import create from '../../../utils/create'
import store from '../../../store/index'
import subapi from '../../../api/subapi'
import mrzzapi from '../../../apimrzz/mrzzapi'
var wxParse = require('../../../wxParse/wxParse.js');
//获取应用实例
const app = getApp()

create.Page(store, {
  use: [

  ],

  /**
   * 页面的初始数据
   */
  data: {
    id: '',                  // 章节
    courseId: '',            // 课程id
    courseDownloadsLen: 0,   // 课程下载数量
    courseDownloads: [],     // 课程下载列表
    multimedia: {},            // 多媒体
    commentString: '',       // 评论内容
    multimediaType: '',      // 多媒体类型 (1 视频 2直播 3单图片 4富文本 5多图片)
    swiperList: '',          // 多图片list
    defaultImage: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/db2cb18e-ff6a-42a7-bf38-6633d789e623.jpg', // 默认图片
    timer: null,             // 计时器
    comment: '',            // 是否评论
  },
  /** 完成学习 */
  // 1.视频：视频播放完成
  // 视频播放完成
  videoEnd() {
    let that = this;
    that.updateStudyHistory();
  },

  // 2.直播：点击进入直播间
  goLive(e) {
    let that = this;
    let _link = e.currentTarget.dataset.url;
    let pos = _link.indexOf("=");
    let roomId = _link.substring(pos + 1);
    that.updateStudyHistory();
    wx.navigateTo({
      url: `plugin-private://wx2b03c6e691cd7370/pages/live-player-plugin?room_id=${roomId}`,
    })
  },

  // 3.单图片：页面停留5秒钟
  // 5.富文本：页面停留5秒钟
  // 计时函数，当页面卸载或隐藏时，停止计时
  reckonByTime(){
    let that = this;
    let time = 5;
    let timer = setInterval(function(){
      if(time == 0){
        clearInterval(timer);
        that.updateStudyHistory();
      }
      time--;
    },1000)
  },


  // 更新学习记录为已完成
  updateStudyHistory() {
    let that = this;
    let obj = {
      courseId: that.data.id,
      courseNumber: that.data.courseNumber,
      studyStatus: '2',
      studyType: '2',
    }
    subapi.train.updateStudyHistory(obj).then(function (res) {
     
    })
  },

  // 新增学习记录
  saveStudyHistory() {
    let that = this;
    let obj = {
      courseId: that.data.id,
      courseNumber: that.data.courseNumber,
      studyStatus: '1',
      studyType: '2',
    }
    subapi.train.saveStudyHistory(obj).then(function (res) {

    })
  },


  // 预览单图片
  previewSingleImage(e) {
    let url = e.currentTarget.dataset.url;
    let urls = [];
    urls.push(url);
    wx.previewImage({
      current: url,     // 当前显示图片的http链接
      urls: urls,       // 需要预览的图片http链接列表
      showmenu: true,   // 是否显示右上角菜单按钮
    })
  },

  // 预览多图片
  previewImages() {
    let that = this;
    let urls = [];
    that.data.swiperList.forEach((item, index) => {
      urls.push(item.url);
    })
    wx.previewImage(
      {
      current: urls[0],     // 当前显示图片的http链接
      urls: urls,           // 需要预览的图片http链接列表
      showmenu: true,       // 是否显示右上角菜单按钮
    })
  },

  // 获取章节详情
  getSectionDetail() {
    let that = this;
    let odata = {
      id: that.data.id
    }
    subapi.train.getSectionDetail(odata).then(function (res) {
      if (res.err == 0) {
        // 设置页面标题
        wx.setNavigationBarTitle({
          title: res.data.title
        })
        let courseDownloadsLen = res.data.courseDownloads.length;
        let swiperList = [];
        console.log('类型', res.data.multimedia.type);
        if (res.data.multimedia.type == '5') {
          // res.data.multimedia.content 目前结构为 xx,xx
          // 需要转化为 {id: 时间戳+随机index,type: 'image',url: 'xx'}
          let content = res.data.multimedia.content;
          let contentArr = content.split(',');

          contentArr.forEach((item, index) => {
            let obj = {};
            obj.id = new Date().getTime() + index;
            obj.url = item;
            obj.isShow = false;
            swiperList.push(obj);
          })
        }
        if(res.data.multimedia.type == '4'){
          let _cont = res.data.multimedia.content.replace(/\<p/gi, '<p class="p-txt"').replace(/\<img/gi, '<img class="p-img"');
          wxParse.wxParse('content', 'html', _cont, that, 15);
        }
        that.setData({
          courseId: res.data.courseId,                    // 课程id
          courseDownloadsLen: courseDownloadsLen,         // 课程下载数量
          courseDownloads: res.data.courseDownloads,      // 课程下载列表
          multimedia: res.data.multimedia,                // 多媒体
          multimediaType: res.data.multimedia.type,       // 多媒体类型 (1 视频 2直播 3单图片 4多图片 5富文本)
          swiperList: swiperList,                         // 多图片list（仅当multimediaType = 4 即 多图片）
        })
        if (res.data.multimedia.type == '3' || res.data.multimedia.type == '4' || res.data.multimedia.type == '5') {
          // 执行计时函数
          that.reckonByTime();
        }
        that.saveStudyHistory();
      }
    })
  },

  downloadFile(e) {
    let that = this;
    let url = e.currentTarget.dataset.url;
    let name = e.currentTarget.dataset.name;

    // 下载文件到手机本地
    wx.downloadFile({
      url: url,
      success: function (res) {
        console.log('下载文件', res);
        if (res.statusCode === 200) {
          // 保存文件
          wx.saveFile({
            tempFilePath: res.tempFilePath,
            success: function (res) {
              console.log('保存文件', res);
              let savedFilePath = res.savedFilePath;
              // 文件后缀
              let ext = savedFilePath.substring(savedFilePath.lastIndexOf('.') + 1);
              console.log('文件后缀', ext);

              // 打开文件
              wx.openDocument({
                filePath: savedFilePath,
                showMenu: true,
                success: function (res) {
                  console.log('打开文件', res);
                }
              })
            }
          })
        }
      }
    })

  },

  // 获得课程评论列表
  getCourseCommentList() {
    let that = this;
    let odata = {
      id: that.data.id
    }
    subapi.train.queryCommentByAll(odata).then(function (res) {
      if (res.err == 0) {
        console.log('获得课程评论列表', res);
        that.setData({
          commentList: res.data
        })
      }
    })
  },

  // 添加评论信息
  // post train-comment/saveComment
  // @param content	  string    评论内容
  // @param courseId	string    课程id/章节id/小节id
  // @param type	    string    评论类型(1课程，2章节，3小节)
  // @return err 0成功 1失败
  // @return msg 成功或失败的提示信息
  // @return data(content、courseId、type、name、openid、phone、roleuserId、userType)
  saveComment() {
    let that = this;
    // 校验评论不能为空
    if (that.data.commentString == '') {
      app.myShowToast('评论不能为空');
      return;
    }
    let odata = {
      content: that.data.commentString,
      courseId: that.data.id,
      type: '3'
    }
    subapi.train.saveComment(odata).then(function (res) {
      if (res.err == 0) {
        console.log('添加评论', res);
        that.setData({
          commentString: ''
        })
        // 刷新评论列表
        that.getCourseCommentList();
      }
    })
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    let that = this;
    console.log('options', options);
    that.setData({
      id: options.id,
      comment: options.comment,
    })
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
    let that = this;
    clearInterval(that.data.timer);
    app.checkLogin(function () {
      that.getSectionDetail();
      that.getCourseCommentList();
    })
  },

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide() {
    // 清除计时器
    let that = this;
    clearInterval(that.data.timer);
  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload() {
    let that = this;
    clearInterval(that.data.timer);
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