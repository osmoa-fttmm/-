import create from '../../utils/create'
import store from '../../store/index'
const mrzzapi = require('../../apimrzz/mrzzapi')

const app = getApp()

create.Page(store, {
  use: [
    'screenHeight',
    'topLift',
    'bottomLift',
    'openid'
  ],

  data: {
    pageTitle: '问题反馈',
    selectedIdx: -1,
    types: [
      "建议/意见",
      "报错",
      "其他"
    ],
    texts: '',
    imageList: [],
    canSubmit: false,
    _subKey: true
  },

  onTagTap(e) {
    var idx = e.currentTarget.dataset.idx;
    this.setData({ selectedIdx: idx });
    this._checkCanSubmit();
  },

  inputTexts(e) {
    this.setData({ texts: e.detail.value });
    this._checkCanSubmit();
  },

  _checkCanSubmit() {
    var can = this.data.selectedIdx >= 0 && this.data.texts.length >= 10;
    if (can !== this.data.canSubmit) {
      this.setData({ canSubmit: can });
    }
  },

  submit() {
    var that = this;
    if (!that.data._subKey) return;
    if (that.data.selectedIdx < 0) {
      app.myShowToast('请选择问题类型');
      return;
    }
    if (!that.data.texts || that.data.texts.length < 10) {
      app.myShowToast('请填写不少于10个字的反馈内容');
      return;
    }

    that.data._subKey = false;
    var odata = {
      openid: that.store.data.openid,
      type: that.data.types[that.data.selectedIdx],
      content: that.data.texts,
      images: that.data.imageList.join(',')
    };

    mrzzapi.userFeedback.addOrUp(odata).then(function (res) {
      if (res.code == 200 || res.code == 1) {
        app.myShowToast('提交成功', 'success');
        setTimeout(function () {
          wx.switchTab({ url: '/pages/personal/index' });
        }, 1000);
      } else {
        app.myShowToast(res.msg);
      }
      that.data._subKey = true;
    });
  },

  onChooseImage() {
    var that = this;
    var remain = 5 - that.data.imageList.length;
    if (remain <= 0) return;
    wx.chooseImage({
      count: remain,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: function (res) {
        var paths = res.tempFilePaths;
        var uploaded = 0;
        var newUrls = [];
        wx.showLoading({ title: '上传中', mask: true });
        paths.forEach(function (path) {
          app.uploadMyFile(path).then(function (uploadRes) {
            var data = JSON.parse(uploadRes.data);
            if (data.err == 0) {
              newUrls.push(data.data);
            } else if (data.err == 87014) {
              app.myShowToast('图片含有违规内容');
            } else if (data.err == -1) {
              app.myShowToast('登录已过期，请重试');
            } else {
              app.myShowToast('上传失败，请重试');
            }
            uploaded++;
            if (uploaded === paths.length) {
              wx.hideLoading();
              if (newUrls.length > 0) {
                that.setData({ imageList: that.data.imageList.concat(newUrls) });
              }
            }
          }).catch(function () {
            uploaded++;
            if (uploaded === paths.length) wx.hideLoading();
          });
        });
      }
    });
  },

  onDelImage(e) {
    var idx = e.currentTarget.dataset.index;
    var list = this.data.imageList;
    list.splice(idx, 1);
    this.setData({ imageList: list });
  },

  onPreviewImage(e) {
    wx.previewImage({
      current: e.currentTarget.dataset.url,
      urls: this.data.imageList
    });
  },

  onShareAppMessage: function () {}
})
