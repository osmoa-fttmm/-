import create from '../../../utils/create'
import store from '../../../store/index'
import subapi from '../../../api/subapi'
import mrzzapi from '../../../apimrzz/mrzzapi'

const app = getApp()

create.Page(store, {
  use: [
  ],


  /**
   * 页面的初始数据
   */
  data: {
    showPic: false,
    pic: 'https://ossweb-img.qq.com/images/lol/web201310/skin/big10006.jpg',
    currentShowPic: '',
    checked: false,
    isfrom: '',
    page: 1,
    totalPages: 1,
    list: [],
    loadText: '已经没有更多了~',
    showCommentInput: false,
    currentCommentId: '',
    commentMessage: '',
    currentCommentType: '',
    commentReplyShow: false,
    currentContent: '',
    currentReplyName: '',
    commentReplyMessage: '',
  },

  commentReply(e){
    let that = this;
    let name = e.currentTarget.dataset.name;
    let content = e.currentTarget.dataset.content;
    let id = e.currentTarget.dataset.id;
    that.setData({
      commentReplyShow: true,
      currentContent: content,
      currentCommentId: id,
      currentReplyName: name
    })

  },
  commentReplySubmit(){
    let that = this;

    let odata = {
      phone: that.store.data.userInfo.phone,
      shareId: that.data.currentCommentId,
      content: that.data.commentReplyMessage,
      type: '2',
      named: that.data.currentReplyName
    }

    mrzzapi.train.addFriendShareComment(odata).then(function (res) {
      if (res.code == 200) {
        wx.showToast({
          title: '评论成功',
          icon: 'none'
        })
        let list = that.data.list;
      //  更新对应的评论列表
        list.forEach((item, index) => {
          if (item.id == that.data.currentCommentId) {
            item.comment_info = res.data;
            item.isHaveComment = true;
          }
        })
        that.setData({
          list: list, 
          commentReplyShow: false,
          currentContent: '',
          currentReplyName: '',
          commentReplyMessage: ''
        })

      }
    })
  },
  commentSubmit(){
    let that = this;

    let odata = {
      phone: that.store.data.userInfo.phone,
      shareId: that.data.currentCommentId,
      content: that.data.commentMessage,
      type: '1'
    }
    mrzzapi.train.addFriendShareComment(odata).then(function (res) {
      if (res.code == 200) {
        wx.showToast({
          title: '评论成功',
          icon: 'none'
        })
        let list = that.data.list;
      //  更新对应的评论列表
        list.forEach((item, index) => {
          if (item.id == that.data.currentCommentId) {
            item.comment_info = res.data;
            item.isHaveComment = true;
          }
        })
        that.setData({
          list: list, 
          showCommentInput: false,
          currentCommentId: '',
          commentMessage: ''
        })

      }
    })

  },
  comment(e){
    let that = this;
    let id = e.currentTarget.dataset.id;
    console.log(id);
    that.setData({
      showCommentInput: true,
      currentCommentId: id
    })
  },

  onCloseCommentReplyInput(){
    this.setData({
      commentReplyShow: false,
      currentContent: '',
      currentReplyName: '',
      commentReplyMessage: ''
    })
  },

  onCloseCommentInput(){
    this.setData({
      showCommentInput: false,
      currentCommentId: ''
    })
  },

  del(e){
    let that = this;
    let id = e.currentTarget.dataset.id;
    let odata = {
      phone: that.store.data.userInfo.phone,
      id: id
    }
    mrzzapi.train.deleteFriendShare(odata).then(function (res) {
      if (res.code == 200) {
        wx.showToast({
          title: '删除成功',
          icon: 'none'
        })
        let list = that.data.list;
        list.forEach((item, index) => {
          if (item.id == id) {
            list.splice(index, 1);
          }
        })
        that.setData({
          list: list
        })
      }
    })
  },

  // addFriendShareLike
  changePraise(e){
    let that = this;
    let shareId = e.currentTarget.dataset.id;
    let odata = {
      phone: that.store.data.userInfo.phone,
      shareId: shareId
    }
    mrzzapi.train.addFriendShareLike(odata).then(function (res) {
      if (res.code == 200) {
        let list = that.data.list;
        list.forEach((item, index) => {
          if (item.id == shareId) {
            item.praise = res.data.praise;
            item.is_praise = res.data.is_praise;
            item.praiseNameStr = res.data.praiseNameStr;
          }
        })
        that.setData({
          list: list
        })
      }
    })
  },

  goAdd(){
    wx.navigateTo({
      url: '/train/pages/friend/add',
    })
  },

  getdata() {
    let that = this;
    let odata = {
      page: that.data.page,
      phone : that.store.data.userInfo.phone,
      self: '0'
    }
    if (that.data.checked) {
      // 仅看自己
      odata.self = '1'
    }
    mrzzapi.train.getFriendSharePageList(odata).then(function (res) {
      if (res.code == 200) {
        let list = that.data.list;
        let newList = res.data.list;
        newList.forEach((item, index) => {
          if (item.cover_pictures == null || item.cover_pictures == '') {
            item.cover_pictures = [];
          } else {
            item.cover_pictures = item.cover_pictures.split(',');
          }
          if(item.comment_info.length > 0){
            item.isHaveComment = true;
          }else{
            item.isHaveComment = false;
          }

        })
        list = list.concat(newList);
        that.setData({
          list: list,
          totalPages: res.data.totalPages,
          loadText: res.data.totalPages > that.data.page ? '点此查看更多~' : '已经没有更多了~'
        })
      }
    })
  },

  onChangeCheck(e) {
    let checked = e.detail;
    this.setData({
      checked: checked,
      page: 1,
      list: [],
      totalPages:1,
      loadText: '已经没有更多了~'
    })
    this.getdata();

  },

  showPicPopup(e) {
    let url = e.currentTarget.dataset.url
    this.setData({
      showPic: true,
      currentShowPic: url
    });
  },

  onClosePic() {
    this.setData({
      showPic: false,
      currentShowPic: ''
    });
  },

  getMore() {
    let that = this;
    if (that.data.totalPages > that.data.page) {
      that.setData({
        page: that.data.page + 1
      })
      that.getdata();
    }
  },

  goUser(e){
    let phone = e.currentTarget.dataset.phone;
    let name = e.currentTarget.dataset.name;
    let url = e.currentTarget.dataset.url;
    wx.navigateTo({
      url: '/train/pages/friend/userdetail?phone='+phone+'&name='+name+'&url='+url,
    })
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    let that = this;
    let isfrom = '';
    if (options.isfrom) {
      isfrom = options.isfrom
    }
    that.setData({
      isfrom: isfrom,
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
  onReady() {
    let that = this;
    app.checkLogin(function () {
      that.getdata();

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
    let that = this;
    if (that.data.isfrom == 'add') {
      // 重定向返回
      wx.navigateTo({
        url: '/train/pages/train/index',
      })
    }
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