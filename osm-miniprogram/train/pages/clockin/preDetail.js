import create from '../../../utils/create'
import store from '../../../store/index'
import subapi from '../../../api/subapi'
const moment = require('../../../utils/moment.min.js');
const mrzzApiPub = require('../../../apimrzz/apiPub')
import Dialog from '../../../miniprogram_npm/@vant/weapp/dialog/dialog.js'

//获取应用实例
const app = getApp()

create.Page(store, {
  use: [
  ],

  /**
   * 页面的初始数据
   */
  data: {
    id: '',
    activityid: '',
    clockInActivityInfo: {},
    clockInRecordInfo: {},
    clockMaterialList: [],
    videos: [],
    imgsList: [],
    imgsUrlList: [],
    currentIndex: 0,
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    let that = this;
    if (options && options.id) {
      that.setData({
        id: options.id
      })
    }
  },

  onReady: function () {
    let that = this;
    app.checkLogin(function () {
      that.loadClockUserRecordById();
    })
  },

  // 获取打卡记录详情
  loadClockUserRecordById() {
    let that = this;
    let odata = {
      id : that.data.id
    }
    subapi.train.loadClockUserRecordById(odata).then(function (res) {
      if (res.err == 0) {
        let rs = res.data;
        let clockMaterialList = rs.materialUserRecordList;
        clockMaterialList.forEach(element => {
          let content = element.content;
          if (element.type == '1' || element.type == '2') {
            element.imgsList = content.split(',').map(item => {
              return { url: item + '' }
            });
            element.imgsUrlList = content.split(',').map(item => {
              return { url: item }
            })
          } else if (element.type == '3') {
            element.videos = [{ url: content }];
          } else if (element.type == '4') {
            element.text = content;
          }
        });
        that.setData({
          activityid: rs.activityId,
          clockInRecordInfo: rs,
          clockMaterialList: clockMaterialList
        })
        console.log('rs', rs);
        that.loadClockActivityById();
      } else {
        app.myShowToast(res.msg);
      }
    })
  },

  //获取打卡活动详情
  loadClockActivityById() {
    let that = this;
    let odata = {
      id: that.data.activityid
    }
    subapi.train.loadClockActivityById(odata).then(function (res) {
      if (res.err == 0) {

        let rs = res.data;
   
        that.setData({
          clockInActivityInfo: rs
        })
      } else {
        app.myShowToast(res.msg);
      }
    })
  },

  

  //选择视频
  beforeRead(event) {
    let that = this;
    const { file, callback } = event.detail;
    if (file.duration > 600) {
      callback(false);
      app.myShowToast('视频超过十分钟');
    } else {
      callback(true)
    }
  },

  // 上传图片前
  beforeReadImage(event) {
    let that = this;
    that.setData({
      currentIndex: event.currentTarget.dataset.index
    })
    console.log('上传图片前currentIndex', that.data.currentIndex);
    // 拿到上传的图片类型
    // detail.file[0].thumb
    let thumb = event.detail.file[0].thumb;
    // 获取thumb的文件后缀
    let thumbType = thumb.split('.')[1];
    if (thumbType == 'heic') {
      app.uploadMyFile(event.detail.file[0].url, thumbType).then(function (res) {
        let res2 = JSON.parse(res.data);
        if (res2.err == 0) {
          that.setData({
            isHeic: true,
            baseHeicUrl: res2.data
          })
          // 转成jpg后，再上传
          let odata = {
            heicImageUrl: res2.data
          }
          mrzzApiPub.getAjax('post', 'api/heic/heicChangeToJpg', odata).then(result1 => {
            // 下载文件到本地
            wx.downloadFile({
              url: result1.data,
              success: (result) => {
                that.setData({
                  newHeicUrl: result1.data,
                  newHeicTmpUrl: result.tempFilePath
                })
                const { callback } = event.detail;
                callback(true)
              }
            });
          }).catch(() => { app.myShowToast('图片转换失败，请重试') });
        }
      })
    } else {
      const { callback } = event.detail;

      callback(true)
    }

  },

  //上传稿件图片\视频
  uploadFiles(event) {
    let that = this;
    let _type = event.currentTarget.dataset.type;
    const { file } = event.detail;
    let idx = 0;
    that.setUpload(_type, file, idx);
  },

  setUpload(type, file, idx) {
    let that = this;
    wx.showLoading({
      title: '上传中',
      mask: true
    })
    let currentIndex = that.data.currentIndex;
    let _path = type == 'video' ? file.url : file[idx].url;
    app.uploadMyFile(_path, type).then(function (res) {
      let res2 = JSON.parse(res.data);
      if (res2.err == 0) {
        let clockMaterialList = that.data.clockMaterialList
        console.log('获取clockMaterialList', clockMaterialList);

        if (type == 'video') {
          let videos = clockMaterialList[currentIndex].videos;
          videos.push({ ...file, url: res2.data });
          clockMaterialList[currentIndex].videos = videos;
          that.setData({ 
            clockMaterialList: clockMaterialList
           });
          wx.hideLoading();
        } else {

          let imgsList = clockMaterialList[currentIndex].imgsList;
          let imgsUrlList = clockMaterialList[currentIndex].imgsUrlList;
          imgsList.push({ ...file, url: res2.data + '' });
          imgsUrlList.push({ ...file, url: res2.data });
          clockMaterialList[currentIndex].imgsList = imgsList;
          clockMaterialList[currentIndex].imgsUrlList = imgsUrlList;
          console.log('赋值前', clockMaterialList);

          that.setData({
            clockMaterialList: clockMaterialList
          });
          console.log('赋值后', that.data.clockMaterialList);

          if (idx < file.length - 1) {
            idx++;
            that.setUpload(type, file, idx);
          } else {
            wx.hideLoading();
          }
        }
      } else if (res2.err == 87014) {
        app.myShowToast('内容含有违法违规内容');
      } else {
        app.myShowToast(res2.msg);
      }
    })
  },

  //删除图片、视频
  deleteFiles(event) {
    let that = this;
    let index = event.currentTarget.dataset.index;
    // console.log('删除图片、视频', event);
    let _type = event.currentTarget.dataset.type;
    let clockMaterialList = that.data.clockMaterialList

    if (_type == 'video') {
      clockMaterialList[index].videos.splice(event.detail.index, 1)
      that.setData({
        clockMaterialList: clockMaterialList
      })
    } else {

      clockMaterialList[index].imgsList.splice(event.detail.index, 1)
      clockMaterialList[index].imgsUrlList.splice(event.detail.index, 1)
      that.setData({
        clockMaterialList: clockMaterialList
      })
    }
  },

  // 输入文案
  inputContent(e) {
    let that = this;
    let index = e.currentTarget.dataset.index;
    let clockMaterialList = that.data.clockMaterialList
    clockMaterialList[index].text = e.detail.value
    that.setData({
      clockMaterialList: clockMaterialList
    })
  },

  clickSubmit() {
    let that = this;
    let clockMaterialList = that.data.clockMaterialList;
    // 第一步先检验参数是否完成
    // type =1 imgsUrlList数组不为空
    // type =2 imgsUrlList数组不为空，且长度大于等于2
    // type =3 videos数组不为空
    // type =4 text不为空

    let isPass = true;
    let msg = '';
    clockMaterialList.forEach(element => {
      if (element.type == '1') {
        if (element.imgsUrlList.length == 0) {
          isPass = false;
          msg = '请上传【' + element.title + '】图片';
        }
      } else if (element.type == '2') {
        if (element.imgsUrlList.length < 2) {
          isPass = false;
          msg = '请上传【' + element.title + '】至少两张图片';
        }
      } else if (element.type == '3') {
        if (element.videos.length == 0) {
          isPass = false;
          msg = '请上传【' + element.title + '】视频';
        }
      } else if (element.type == '4') {
        if (element.text == '') {
          isPass = false;
          msg = '请输入【' + element.title + '】内容';
        }
      }

    });
    if (isPass) {
      // 整理上传odata
      let newClockMaterialList = [];
      clockMaterialList.forEach(element => {
        let content = ''
        // 如果type=1 content=imgsUrlList[0].url
        // 如果type=2 content=imgsUrlList.map(item=>item.url).join(',')
        // 如果type=3 content=videos[0].url
        // 如果type=4 content=text
        if (element.type == '1') {
          content = element.imgsUrlList[0].url;
        }
        if (element.type == '2') {
          content = element.imgsUrlList.map(item => item.url).join(',');
        }
        if (element.type == '3') {
          content = element.videos[0].url;
        }
        if (element.type == '4') {
          content = element.text;
        }
        let  materiaInfo= {
          clockMaterialId: element.id,
          content: content,
          label: element.label,
          title: element.title,
          type: element.type,
        }
        newClockMaterialList.push(materiaInfo);
      });
      let odata = {
        "activityId": that.data.clockInActivityInfo.id,
        "clockActivityId": that.data.clockInActivityInfo.trainActivityClock.id,
        "materialUserRecordList": newClockMaterialList,
        "openid": that.store.data.userInfo.openid,
        "phone": that.store.data.userInfo.phone
      }
      wx.showLoading({
        title: '提交中',
        mask: true
      })
      subapi.train.doClock(odata).then(function (res) {
        if (res.err == 0) {
          wx.hideLoading();
          wx.showModal({
            title: '提示',
            content: '打卡成功',
            showCancel: false,
            success(res) {
              if (res.confirm) {
                wx.navigateTo({
                  url: '/train/pages/clockin/list',
                  success: (result) => {

                  },
                  fail: () => { },
                  complete: () => { }
                });
              }
            }
          })
        } else {
          wx.hideLoading();
          app.myShowToast(res.msg);
        }
      })
    } else {
      app.myShowToast(msg);
    }

  }
})