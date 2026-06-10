import create from '../../utils/create'
import store from '../../store/index'
import subapi from '../../api/subapi'
import Dialog from '@vant/weapp/dialog/dialog';
import { duration } from '../../utils/moment.min';
const exchangeGiftsApi = require('../../apimrzz/modules/exchangeGifts')
const mrzzapi = require('../../apimrzz/mrzzapi')
const mrzzApiPub = require('../../apimrzz/apiPub')

const app = getApp()

// ISSUE-104 v1.6：话题标题宽容解码 —— 兼容入口页是否做过 encodeURIComponent
// 现象：URL 出现 `%25E6%25B5%258B...`（即 % 被再次 encode 成 %25），说明源头双重编码
// 策略：尝试 decode 一次；若结果仍是 %xx 编码态（说明双重编码），再 decode 一次；失败原样返回
function safeDecodeTitle(raw) {
  if (!raw) return '';
  try {
    var decoded = decodeURIComponent(raw);
    // 检测是否仍是 URI 编码态（含 %xx）→ 双重编码 fallback
    if (/%[0-9A-Fa-f]{2}/.test(decoded)) {
      try { decoded = decodeURIComponent(decoded); } catch (e) { /* 保留一次 decode 结果 */ }
    }
    return decoded;
  } catch (e) {
    return raw;
  }
}

create.Page(store, {
  use: [
    'screenHeight',
    'topLift',
    'bottomLift',     //底部需要提升高度
    'isBan',          //是否封禁
    'isVip',          //是否会员
    'isLogin',        //成功获取个人信息
    'userInfo',       //个人信息
    'inviteOpenid',   //邀请人openid
    'openid',
    'xcxVersion'
  ],

  /**
   * 页面的初始数据
   */
  data: {
    imgsList: [],                     //稿件图片
    title: '',                        //稿件标题
    content: '',                      //稿件正文
    videos: [],                       //稿件视频
    myTags: [],                       //选择的标签
    mypros: [],                       //分享产品
    subKey: true,
    pageTitle: '我的投稿',
    isNoBtn: false,
    flag: false,
    activityid: '',            //排行榜活动id
    topicId: '',               //话题id
    contributeTitle: '稿件标题',
    contributeTitlePlaceholder: '填写稿件标题',
    contributeTopImgTitle: '稿件图片',
    contributeTopImgTitleSmall: '（第一张图片即为封面，最多上传9张）',
    contributeContentImgTitle: '稿件正文',
    contributeContentImgTitleSmall: '添加正文发布心得，最多可写1000字',
    isfromCustom: false,
    diglogMessage: '',
    diglogLink: '',
    tagId: '',
    giftId: '43f63ac80a264f21b6ef310a4a0843fb',
    page_source: '首页悬浮框-发稿',         //埋点事件属性_页面来源
    action_type: '提交',                 //埋点事件属性_操作
    manuscript_title: '',                //埋点事件属性_稿件标题
    number_images: 1,                    //埋点事件属性_图片数量
    has_video: false,                    //埋点事件属性_是否有视频
    content_tags: [],                    //埋点事件属性_内容标签
    shared_products: [],                 //埋点事件属性_分享产品
    isHeic: false,                       //是否是heic格式图片
    baseHeicUrl: '',                     //heic原始图片地址
    newHeicUrl: '',                       //heic转换后的图片地址
    newHeicTmpUrl: '',                    //heic转换后的图片临时地址
    isHideStorage:false,               //是否隐藏存为草稿按钮
    // ISSUE-104：话题规则（PRD v1.4.1 §9.2.1 响应体）
    // 默认宽松值：getTopicRule 失败或无 topicId 时用该默认（等价不限制）
    topicRule: {
      minImageCount: 0,
      imageRequirementText: '',
      minContentLength: 0,
      maxPostsPerUser: 0,
      userRemainingPosts: null,
      topicStatus: '1',
      topicTitle: ''                      //ISSUE-104 v1.5：话题名（onLoad 从 URL 参数接收，合并到 topicRule 供模板用）
    },
    topicRuleLoaded: false,               //话题规则是否已拉取（用于模板条件渲染）
    topicTitle: '',                       //ISSUE-104 v1.5：话题名临时字段，onLoad 解码后缓存，loadTopicRule 成功后合并进 topicRule
    // ISSUE-104 v1.5：UI 图标符号（走 JS 数据绑定避免 WXML 特殊字符渲染不稳，见 wechat-wxml-rendering-gotchas Gotcha 1）
    iconSparkle: '\u2728',                //✨ 话题 banner 左侧装饰
    iconCheck: '\u2713',                  //✓ 达标态勾
    iconWarn: 'i',                        //i 提示（ASCII，柔和风格）
    // ISSUE-104 v1.7：popup 抽屉状态（替代原跳 tags / sharePro 独立页面的 navigator）
    // 目的：① 解决 storage 同步时机偶发漏同步导致 clickSubmit 报"请选择标签"
    //        ② UX 优化 —— 不打断发稿节奏
    tagsPopupShow: false,                 //标签弹窗显隐
    tagsPopupLoaded: false,               //标签弹窗数据已加载（避免重复请求）
    tagsPopupList: [],                    //完整标签候选列表 [{id, name}]
    tagsPopupSelectedIds: [],             //弹窗内临时选中的 id 数组（确定前不落地）
    tagsPopupSelectedNames: [],           //对应的 name 数组（顺序与 ids 一致）
    prosPopupShow: false,                 //产品弹窗显隐
    prosPopupLoaded: false,               //产品弹窗数据已加载
    prosPopupList: [],                    //完整产品候选列表
    prosPopupSelectedIds: [],             //弹窗内临时选中的 id 数组
    prosPopupSelectedNames: [],           //对应的 name 数组
  },
  //获取详情
  getDetail(id) {
    let that = this;
    mrzzapi.contribution.getDetails({ id: id }).then(function (res) {
      if (res.err == 0) {
        if (res.data) {
          let arr = [];
          let videoArr = [];
          let _imgs = res.data.picture.split(',');
          let _mytags = res.data.themeList;
          let _mypros = res.data.brandProductsList;
          let tagArr = [];
          let proArr = [];
          for (let i = 0; i < _imgs.length; i++) {
            arr.push({
              url: _imgs[i]
            })
          }
          if (res.data.video && res.data.video.split(',').length > 0) {
            videoArr.push({
              url: res.data.video.split(',')[0]
            })
          }
          for (let j = 0; j < _mytags.length; j++) {
            tagArr.push(_mytags[j].themeName)
          }
          if (_mypros) {
            for (let k = 0; k < _mypros.length; k++) {
              proArr.push(_mypros[k].title)
            }
          }
          that.setData({
            imgsList: arr,
            title: res.data.title,
            content: res.data.content ? res.data.content : '',
            videos: videoArr,
            myTags: tagArr,
            mypros: proArr,
            isNoBtn: true
          })
        }
      } else {
        app.myShowToast(res.msg);
      }
    })
  },

  //选择视频
  beforeRead(event) {
    let that = this;
    const { file, callback } = event.detail;
    if (file.duration > 180) {
      callback(false);
      app.myShowToast('视频超过180s');
    } else {
      callback(true)
    }
  },

  // 上传图片前
  beforeReadImage(event) {
    let that = this;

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
          }).catch(() => {
            app.myShowToast('图片上传失败');
          });
        }
      })
    }else{
      const { callback } = event.detail;
      callback(true)
    }

  },

  //上传稿件图片\视频
  uploadFiles(event) {
    let that = this;

    let _type = event.currentTarget.dataset.type;
    if (that.data.isHeic) {
      _type = 'heic';
    }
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
    let _path = type == 'video' ? file.url : file[idx].url;
    if(type == 'heic'){
      _path = that.data.newHeicTmpUrl;
      type = 'img'
    }
    app.uploadMyFile(_path, type).then(function (res) {
      let res2 = JSON.parse(res.data);
      // let res2 = res.data;
      if (res2.err == 0) {
        if (type == 'video') {
          const videos = that.data.videos;
          videos.push({ ...file, url: res2.data });
          that.setData({ videos });
          wx.hideLoading();
        } else {
          const imgsList = that.data.imgsList;
          imgsList.push({ ...file, url: res2.data + '' });
          that.setData({ imgsList });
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
    let _type = event.currentTarget.dataset.type;
    if (_type == 'video') {
      that.data.videos.splice(event.detail.index, 1)
      that.setData({
        videos: that.data.videos
      })
    } else {
      that.data.imgsList.splice(event.detail.index, 1)
      that.setData({
        imgsList: that.data.imgsList
      })
    }
  },

  //填写标题
  inputTitle(e) {
    this.setData({
      title: e.detail.value
    })
  },

  //填写正文
  inputContent(e) {
    this.setData({
      content: e.detail.value
    })
  },

  //存为草稿
  saveStorage() {
    let that = this;
    let datas = {};
    this.data.flag = true;
    if (this.data.title) {
      datas.title = this.data.title;
    }
    if (this.data.imgsList.length > 0) {
      datas.imgs = this.data.imgsList;
    }
    if (this.data.content) {
      datas.content = this.data.content;
    }
    if (this.data.videos.length > 0) {
      datas.videos = this.data.videos;
    }
    // 事件埋点
    let _tags = [];
    let _pros = [];
    // wx.getStorageSync('mytags')的值是["欧诗漫珍珠白净透焕白面膜泥","珍源焕颜新活肌底液"]
    // 去除[] " 然后将其转成数组 并赋值给_tags
    if (wx.getStorageSync('mytags')) {
      _tags = wx.getStorageSync('mytags').replace(/\"/g, '').replace(/\[/g, '').replace(/\]/g, '').split(',');
    }
    if (wx.getStorageSync('mypros')) {
      _pros = wx.getStorageSync('mypros').replace(/\"/g, '').replace(/\[/g, '').replace(/\]/g, '').split(',');
    }


    wx.setStorageSync('xt_form', datas);
    app.myShowToast('保存成功', 'success');
    wx.redirectTo({
      url: '/pages/personal/myContribute',
    })
  },

  //提交
  clickSubmit() {
    let that = this;
    // 如果subKey为false，则无法提交，避免多次提交
    if (!that.data.subKey) { return }
    // 提交参数校验（ISSUE-104 v1.6：按用户优先级重排 —— 标题 → 图片（基础 + 话题级） → 正文（话题级） → 标签）
    var minImg = (that.data.topicId && that.data.topicRule.minImageCount) ? that.data.topicRule.minImageCount : 0;
    var minContent = (that.data.topicId && that.data.topicRule.minContentLength) ? that.data.topicRule.minContentLength : 0;
    var imgText = that.data.topicId ? that.data.topicRule.imageRequirementText : '';
    if (!that.data.title) {
      app.myShowToast('请填写稿件标题');
      return;
    }
    if (that.data.imgsList.length == 0) {
      app.myShowToast('请上传稿件图片');
      return;
    }
    if (minImg > 0 && that.data.imgsList.length < minImg) {
      var diff = minImg - that.data.imgsList.length;
      app.myShowToast('该话题要求至少上传' + minImg + '张图片，还差' + diff + '张');
      return;
    }
    if (minContent > 0 && that.data.content.length < minContent) {
      app.myShowToast('该话题要求笔记至少' + minContent + '字');
      return;
    }
    if (that.data.myTags.length == 0) {
      app.myShowToast('请选择标签');
      return;
    }
    {

      let odata = {};
      let _imgs = [];
      let _videos = [];
      for (let j = 0; j < that.data.imgsList.length; j++) {
        _imgs.push(that.data.imgsList[j].url.split('?x-oss-process')[0])
      }
      for (let k = 0; k < that.data.videos.length; k++) {
        _videos.push(that.data.videos[k].url)
      }
      odata.userId = that.store.data.openid;
      odata.picture = _imgs.join(',');
      odata.title = that.data.title;
      odata.content = that.data.content;
      odata.video = _videos.join(',');
      odata.themeIdList = wx.getStorageSync('mytagsid') ? JSON.parse(wx.getStorageSync('mytagsid')) : [];
      odata.productIdList = wx.getStorageSync('myprosid') ? JSON.parse(wx.getStorageSync('myprosid')) : [];
      odata.hasVideo = that.data.videos.length > 0 ? 1 : 0;
      if (that.data.activityid) { odata.activityId = that.data.activityid }
      if (that.data.topicId) { odata.topicId = that.data.topicId }
      that.data.subKey = false;
      wx.showLoading({
        title: '提交中',
        mask: true
      })
      subapi.personal.setNewContribute(odata).then(function (res) {
        if (res.err == 0) {
          let _tags = [];
          let _pros = [];
          // wx.getStorageSync('mytags')的值是["欧诗漫珍珠白净透焕白面膜泥","珍源焕颜新活肌底液"]
          // 去除[] " 然后将其转成数组 并赋值给_tags
          if (wx.getStorageSync('mytags')) {
            _tags = wx.getStorageSync('mytags').replace(/\"/g, '').replace(/\[/g, '').replace(/\]/g, '').split(',');
          }
          if (wx.getStorageSync('mypros')) {
            _pros = wx.getStorageSync('mypros').replace(/\"/g, '').replace(/\[/g, '').replace(/\]/g, '').split(',');
          }

          wx.hideLoading();
          if (!that.data.isfromCustom) {
            app.myShowToast('已提交', 'success');
          }
          that.removeStr();
          // 临时
          if (that.data.isfromCustom) {
            // 弹窗
            Dialog.alert({
              message: that.data.diglogMessage,
            }).then(() => {
              // 发放奖品
              that.sendGift(that.data.giftId)
              // 跳转卡包   
              wx.redirectTo({
                url: that.data.diglogLink,
              })
            });
          } else {
            wx.redirectTo({
              url: '/pages/personal/myContribute',
            })
          }
        } else if (res.err == 87014) {
          wx.hideLoading();
          app.myShowToast(res.msg);
        } else {
          app.myShowToast(res.msg);
        }
        that.data.subKey = true;
      })
    }
  },
  // 自动兑换函数
  sendGift(giftId) {
    let that = this;
    exchangeGiftsApi.addExchangeGifts(that.store.data.openid, giftId).then(res => {
    }).catch(() => {})
  },
  //删除表单缓存
  removeStr() {
    wx.removeStorageSync('xt_form');
    wx.removeStorageSync('mytagsid');
    wx.removeStorageSync('mytags');
    wx.removeStorageSync('myprosid');
    wx.removeStorageSync('mypros');
  },

  // 读取远程页面配置
  getPagseJson() {
    let that = this;
    wx.request({
      url: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/json/topic.json',
      header: {
        'content-type': 'application/json'
      },
      success(res) {
        if (res.data.data.pages.topid == that.data.topicId) {
          that.setData({
            isfromCustom: res.data.data.pages.topid == that.data.topicId ? true : false, //满足条件
            diglogMessage: res.data.data.pages.message,
            diglogLink: res.data.data.pages.activityUrl
          })

          // 发放奖品

        }


      }
    })
  },
  // 打标签
  setUserTag() {
    let that = this;
    mrzzapi.fans.insertFansTag({
      openid: that.store.data.openid,
      user_tag_id: that.data.tagId
    }).then(res => {
    })
  },
  //订阅信息
  // sendDYMessage(cb){
  //   let _tmplIds = ['6SgzOuY8j-HDy6NjnywXIXCawhcDJlsXhvYhXGYCipM']
  //   wx.requestSubscribeMessage({
  //     tmplIds: _tmplIds,
  //     success(res) {
  //       if (res[_tmplIds[0]] == 'accept') {
  //         app.myShowToast('订阅成功', 'success');
  //         if(cb){cb()}
  //       }else if(res[_tmplIds[0]] == 'reject'){
  //         if(cb){cb()}
  //       }
  //     }
  //   })
  // },

  // ========== ISSUE-104 v1.7：选择标签 popup 抽屉 ==========
  // 打开标签弹窗（首次打开拉列表；之后重复打开直接显示，基于已选态还原 active）
  openTagsPopup() {
    let that = this;
    if (that.data.isNoBtn) { return; }  //查看态不触发
    // 同步 newContribute 当前已选（setData + storage 双源取最新）回显到 popup 初始选中态
    // 优先读 storage（防御原跳页模式遗留数据）；若 storage 空则从 data.myTags 还原
    let storedIds = wx.getStorageSync('mytagsid') ? JSON.parse(wx.getStorageSync('mytagsid')) : [];
    let storedNames = wx.getStorageSync('mytags') ? JSON.parse(wx.getStorageSync('mytags')) : [];
    that.setData({
      tagsPopupShow: true,
      tagsPopupSelectedIds: Array.isArray(storedIds) ? storedIds.slice() : [],
      tagsPopupSelectedNames: Array.isArray(storedNames) ? storedNames.slice() : []
    });
    if (!that.data.tagsPopupLoaded) {
      that.loadTagsPopupList();
    }
  },
  // 拉取标签候选列表（复用 tags 页的 subapi.personal.getTags 接口）
  loadTagsPopupList() {
    let that = this;
    wx.showLoading({ title: '加载中…', mask: true });
    subapi.personal.getTags({}).then(function (res) {
      wx.hideLoading();
      if (res.err == 0 && res.data && res.data.list && res.data.list.length > 0) {
        let selectedIds = that.data.tagsPopupSelectedIds || [];
        let activeStyle = 'background:linear-gradient(135deg,#C4A08A,#9B8577);color:#fff;border-color:transparent;box-shadow:0 2rpx 8rpx rgba(155,133,119,0.25);';
        let arr = [];
        for (let i = 0; i < res.data.list.length; i++) {
          if (res.data.list[i].id == '612df9c95bf44e6c94d4e1c0e5d90a99') { continue; }
          let iid = String(res.data.list[i].id);
          let active = false;
          for (let k = 0; k < selectedIds.length; k++) {
            if (String(selectedIds[k]) === iid) { active = true; break; }
          }
          arr.push({
            id: res.data.list[i].id,
            name: res.data.list[i].themeName,
            _style: active ? activeStyle : ''
          });
        }
        that.setData({
          tagsPopupList: arr,
          tagsPopupLoaded: true
        });
      } else if (res.err != 0) {
        app.myShowToast(res.msg || '加载失败');
      } else {
        // 空列表也标 loaded，避免反复请求
        that.setData({ tagsPopupList: [], tagsPopupLoaded: true });
      }
    }).catch(function () {
      wx.hideLoading();
    });
  },
  // 切换单个标签（临时选中，未确认前不落地）
  toggleTag(e) {
    let that = this;
    let id = e.currentTarget.dataset.id;
    let name = e.currentTarget.dataset.name;
    if (!id) { return; }
    let ids = that.data.tagsPopupSelectedIds.slice();
    let names = that.data.tagsPopupSelectedNames.slice();
    // 字符串化比较（dataset 总返字符串、API id 可能是数字）
    let sid = String(id);
    let idx = -1;
    for (let i = 0; i < ids.length; i++) {
      if (String(ids[i]) === sid) { idx = i; break; }
    }
    if (idx >= 0) {
      ids.splice(idx, 1);
      names.splice(idx, 1);
    } else {
      ids.push(id);
      names.push(name);
    }
    // 预计算每个 item 的 _style（绕开 WXML 三元 + linear-gradient 复杂字符编译 bug）
    let styledList = that.data.tagsPopupList.map(function (item) {
      let active = false;
      let iid = String(item.id);
      for (let k = 0; k < ids.length; k++) {
        if (String(ids[k]) === iid) { active = true; break; }
      }
      return Object.assign({}, item, {
        _style: active
          ? 'background:linear-gradient(135deg,#C4A08A,#9B8577);color:#fff;border-color:transparent;box-shadow:0 2rpx 8rpx rgba(155,133,119,0.25);'
          : ''
      });
    });
    that.setData({
      tagsPopupSelectedIds: ids,
      tagsPopupSelectedNames: names,
      tagsPopupList: styledList
    });
  },
  // 关闭标签弹窗（bind:close / close-on-click-overlay / 关闭按钮 / 取消 共用）
  closeTagsPopup() {
    this.setData({ tagsPopupShow: false });
  },
  // 确认标签选择 —— 核心：同步 setData + setStorageSync 四字段，绕开原跳页 storage 时机 bug
  confirmTags() {
    let that = this;
    let ids = that.data.tagsPopupSelectedIds;
    let names = that.data.tagsPopupSelectedNames;
    // 同步 newContribute.data 四字段（clickSubmit 依赖 that.data.myTags 做校验、themeIdList 取自 storage）
    that.setData({
      myTags: names.slice(),
      tagsPopupShow: false
    });
    // 同步 storage（clickSubmit 里仍从 storage 读 mytagsid / mytags，保持双源一致）
    wx.setStorageSync('mytagsid', JSON.stringify(ids));
    wx.setStorageSync('mytags', JSON.stringify(names));
  },

  // ========== ISSUE-104 v1.7：分享产品 popup 抽屉 ==========
  openProsPopup() {
    let that = this;
    if (that.data.isNoBtn) { return; }
    let storedIds = wx.getStorageSync('myprosid') ? JSON.parse(wx.getStorageSync('myprosid')) : [];
    let storedNames = wx.getStorageSync('mypros') ? JSON.parse(wx.getStorageSync('mypros')) : [];
    that.setData({
      prosPopupShow: true,
      prosPopupSelectedIds: Array.isArray(storedIds) ? storedIds.slice() : [],
      prosPopupSelectedNames: Array.isArray(storedNames) ? storedNames.slice() : []
    });
    if (!that.data.prosPopupLoaded) {
      that.loadProsPopupList();
    }
  },
  loadProsPopupList() {
    let that = this;
    wx.showLoading({ title: '加载中…', mask: true });
    subapi.brands.getBrandProAll({}).then(function (res) {
      wx.hideLoading();
      if (res.err == 0 && res.data && res.data.list && res.data.list.length > 0) {
        let selectedIds = that.data.prosPopupSelectedIds || [];
        let activeStyle = 'background:linear-gradient(135deg,#C4A08A,#9B8577);color:#fff;border-color:transparent;box-shadow:0 2rpx 8rpx rgba(155,133,119,0.25);';
        let arr = [];
        for (let i = 0; i < res.data.list.length; i++) {
          let iid = String(res.data.list[i].id);
          let active = false;
          for (let k = 0; k < selectedIds.length; k++) {
            if (String(selectedIds[k]) === iid) { active = true; break; }
          }
          arr.push({
            id: res.data.list[i].id,
            name: res.data.list[i].title,
            _style: active ? activeStyle : ''
          });
        }
        that.setData({
          prosPopupList: arr,
          prosPopupLoaded: true
        });
      } else if (res.err != 0) {
        app.myShowToast(res.msg || '加载失败');
      } else {
        that.setData({ prosPopupList: [], prosPopupLoaded: true });
      }
    }).catch(function () {
      wx.hideLoading();
    });
  },
  togglePro(e) {
    let that = this;
    let id = e.currentTarget.dataset.id;
    let name = e.currentTarget.dataset.name;
    if (!id) { return; }
    let ids = that.data.prosPopupSelectedIds.slice();
    let names = that.data.prosPopupSelectedNames.slice();
    let sid = String(id);
    let idx = -1;
    for (let i = 0; i < ids.length; i++) {
      if (String(ids[i]) === sid) { idx = i; break; }
    }
    if (idx >= 0) {
      ids.splice(idx, 1);
      names.splice(idx, 1);
    } else {
      ids.push(id);
      names.push(name);
    }
    let styledList = that.data.prosPopupList.map(function (item) {
      let active = false;
      let iid = String(item.id);
      for (let k = 0; k < ids.length; k++) {
        if (String(ids[k]) === iid) { active = true; break; }
      }
      return Object.assign({}, item, {
        _style: active
          ? 'background:linear-gradient(135deg,#C4A08A,#9B8577);color:#fff;border-color:transparent;box-shadow:0 2rpx 8rpx rgba(155,133,119,0.25);'
          : ''
      });
    });
    that.setData({
      prosPopupSelectedIds: ids,
      prosPopupSelectedNames: names,
      prosPopupList: styledList
    });
  },
  closeProsPopup() {
    this.setData({ prosPopupShow: false });
  },
  confirmPros() {
    let that = this;
    let ids = that.data.prosPopupSelectedIds;
    let names = that.data.prosPopupSelectedNames;
    that.setData({
      mypros: names.slice(),
      prosPopupShow: false
    });
    wx.setStorageSync('myprosid', JSON.stringify(ids));
    wx.setStorageSync('mypros', JSON.stringify(names));
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    let that = this;
    if (options && options.activityid) { that.setData({ activityid: options.activityid }) };
    if (options && options.topicId) {
      // ISSUE-104 v1.6 fix：topicId/topicTitle 必须用 setData，否则模板 wx:if 读不到
      // 导致"当前话题：XXX" + image-req-bar + topic-image-tip + content-req-bar 全部不渲染
      var decodedTitle = options.topicTitle ? safeDecodeTitle(options.topicTitle) : '';
      that.setData({
        topicId: options.topicId,
        topicTitle: decodedTitle,
        isHideStorage: options.topicId == '0d89ffca91524ebfbdc163a6bb370f79'
      });
    };
    app.checkLogin(function () {
      if (options && options.id) { that.getDetail(options.id); return };
      let _form = wx.getStorageSync('xt_form') ? wx.getStorageSync('xt_form') : '';
      if (!_form) {
        that.removeStr();
      }
      that.setData({
        imgsList: _form.imgs || [],
        title: _form.title || '',
        content: _form.content || '',
        videos: _form.videos || [],
        myTags: _form ? (wx.getStorageSync('mytags') ? JSON.parse(wx.getStorageSync('mytags')) : []) : '',
        mypros: _form ? (wx.getStorageSync('mypros') ? JSON.parse(wx.getStorageSync('mypros')) : []) : '',
        isNoBtn: false
      })
      that.getPagseJson()
      // ISSUE-104：有 topicId 时拉话题规则（第二层防御，入口可能漏拦）
      if (that.data.topicId) {
        that.loadTopicRule(that.data.topicId);
      }
    })

  },

  // ISSUE-104：拉取话题规则 + onLoad 兜底拦截（PRD v1.4.1 §8.0.6 / UX §2.1 §2.5）
  loadTopicRule(topicId) {
    let that = this;
    wx.showLoading({ title: '加载中', mask: true });
    subapi.home.getTopicRule({ topicId: topicId }).then(function (res) {
      wx.hideLoading();
      // Java 接口成功协议：code == 0
      if (res && (res.code == 0 || res.err == 0) && res.data) {
        let rule = res.data;
        // 兜底拦截：运营中途改规则导致剩余<=0（AS-9 / AS-10）
        if (rule.maxPostsPerUser > 0 && rule.userRemainingPosts <= 0) {
          wx.showToast({
            title: '你在此话题下已发满' + rule.maxPostsPerUser + '条笔记',
            icon: 'none',
            duration: 2000
          });
          setTimeout(function () { wx.navigateBack({ delta: 1 }); }, 2000);
          return;
        }
        // ISSUE-104 v1.6：接口成功且有 topicTitle → 动态改页面标题为"发布至：XXX"
        var finalTitle = rule.topicTitle || that.data.topicTitle || '';
        that.setData({
          topicRule: {
            minImageCount: rule.minImageCount || 0,
            imageRequirementText: rule.imageRequirementText || '',
            minContentLength: rule.minContentLength || 0,
            maxPostsPerUser: rule.maxPostsPerUser || 0,
            userRemainingPosts: rule.userRemainingPosts == null ? null : rule.userRemainingPosts,
            topicStatus: rule.topicStatus || '1',
            // ISSUE-104 v1.6：优先用接口返回的 topicTitle，其次用 URL 参数带过来的，最后空串不显示提示
            topicTitle: finalTitle
          },
          topicRuleLoaded: true,
          // v1.6：话题入口覆盖 x-header 标题展示；非话题入口保留"我的投稿"
          pageTitle: finalTitle ? ('发布至：' + finalTitle) : that.data.pageTitle
        });
        if (finalTitle) {
          wx.setNavigationBarTitle({ title: '发布至：' + finalTitle });
        }
      } else {
        // 接口返回非正常：走宽松路径；URL 参数带来的 topicTitle 依然可用于提示
        var urlTitle = that.data.topicTitle || '';
        that.setData({
          ['topicRule.topicTitle']: urlTitle,
          topicRuleLoaded: true,
          pageTitle: urlTitle ? ('发布至：' + urlTitle) : that.data.pageTitle
        });
        if (urlTitle) {
          wx.setNavigationBarTitle({ title: '发布至：' + urlTitle });
        }
      }
    }).catch(function () {
      // 网络/500 失败 fallback 宽松路径（PRD §8.0.6 / UX §2.1）
      // 不弹错误 toast，不禁用表单，所有 min 字段按默认值 0 处理，由后端 addOrUp 兜底
      // URL 参数带来的 topicTitle 依然可用于提示
      wx.hideLoading();
      var urlTitle = that.data.topicTitle || '';
      that.setData({
        ['topicRule.topicTitle']: urlTitle,
        topicRuleLoaded: true,
        pageTitle: urlTitle ? ('发布至：' + urlTitle) : that.data.pageTitle
      });
      if (urlTitle) {
        wx.setNavigationBarTitle({ title: '发布至：' + urlTitle });
      }
    });
  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady: function () {

  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow: function () {
    this.setData({
      myTags: wx.getStorageSync('mytags') ? JSON.parse(wx.getStorageSync('mytags')) : [],
      mypros: wx.getStorageSync('mypros') ? JSON.parse(wx.getStorageSync('mypros')) : []
    })
  },

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide: function () {

  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload: function () {

  },

  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh: function () {

  },

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom: function () {

  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage: function () {

  }
})