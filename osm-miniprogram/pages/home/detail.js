import create from '../../utils/create'
import store from '../../store/index'
import subapi from '../../api/subapi'
import mrzzapi from '../../apimrzz/mrzzapi'
const moment = require('../../utils/moment.min.js');
import Dialog from '../../miniprogram_npm/@vant/weapp/dialog/dialog.js'
var wxParse = require('../../wxParse/wxParse.js');

moment.defineLocale('zh-cn', {

  relativeTime: {

    future: '%s内',

    past: '%s前',

    s: '几秒',

    m: '1 分钟',

    mm: '%d 分钟',

    h: '1 小时',

    hh: '%d 小时',

    d: '1 天',

    dd: '%d 天',

    M: '1 个月',

    MM: '%d 个月',

    y: '1 年',

    yy: '%d 年'

  },

});

// 友好时间格式：今天/昨天/2天前/MM-DD/YYYY-MM-DD
function formatFriendlyTime(dateStr) {
  var m = moment(dateStr);
  var now = moment();
  var diffDays = now.startOf('day').diff(m.clone().startOf('day'), 'days');
  if (diffDays === 0) return '今天 ' + m.format('HH:mm');
  if (diffDays === 1) return '昨天 ' + m.format('HH:mm');
  if (diffDays === 2) return '2天前';
  if (m.year() === now.year()) return m.format('MM-DD');
  return m.format('YYYY-MM-DD');
}

//获取应用实例
const app = getApp();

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
    'systemInfo',
    'xcxVersion',
    'siteResources',
    'isTapShare'
  ],
  /**
   * 页面的初始数据
   */
  data: {
    loading: true,                //骨架屏
    pageReady: false,             //入场动画
    showOutcome: false,           //操作反馈
    outcomeType: '',              //反馈类型: like/unlike/collect/uncollect/success
    outcomeText: '',              //反馈文字
    followLoading: false,         //关注按钮loading
    praiseAnim: false,            //点赞弹跳
    collectAnim: false,           //收藏弹跳
    replyLoading: false,          //回复评论loading
    anyPopup: false,              //任意弹窗打开（push-back）
    id: '',
    bannerIndex: 0,
    bannerList: [],               //banner列表
    bannerShow: false,            //banner浮层
    authorInfos: {},              //投稿人头像昵称
    title: '',                    //标题
    content: '',                  //内容
    time: '',                     //文章时间
    tags: [],                     //文章标签
    pros: [],                     //文章关联产品
    commText: '',                 //评论
    comms: [],                    //评论列表
    allcomms: 0,                  //总评论数
    currpage: 1,
    pagesize: 10,
    allpages: 1,                  //评论总页数
    sharePicker: false,           //显示选择分享方式浮层
    followPicker: false,          //取消关注浮层
    praiseNum: 1,                 //点赞数
    collectNum: 1,                //收藏数
    isPraise: false,              //是否点赞
    isCollect: false,             //是否收藏
    commKey: true,                //评论按钮开关
    praiseKey: true,              //点赞按钮开关
    collectKey: true,             //收藏按钮开关
    pageTitle: '',                //页面标题
    videocontext: null,           //视频元素
    shareImg: '',                 //分享海报图片
    childs: [],                   //整合二级评论
    moreComm: false,              //展开更多评论
    moreChild: false,             //更多回复
    commPopup: false,             //评论浮层
    childTxt: '',                 //回复评论内容
    repliedName: '',              //被回复评论人姓名
    repliedCont: '',              //被回复评论内容
    parentIdx: '',                //当前文章分页下标
    recordIdx: '',                //当前文章下标
    recordColmum: '',             //当前文章在瀑布流左边还是右边
    isNoData: '',                 //没有数据
    showDiv: false,               //显示内容
    fmNotice: '',                 //来源通知列表页
    scrollTopNum: '',
    videoHight: '',               //视频高度
    reportPopup: false,           //举报浮层
    commTypePopup: false,         //回复/举报浮层
    replayKey: true,              //回复评论开关
    activityId: '',               //活动id
    intoTime: '',                  //进入页面时间
    followKey: true,
    officialRelease: '',           //是否官方稿件
    rankingLink: '',               //官方稿件文章后按钮链接
    rankingPicture: '',            //官方稿件文章后按钮图片
    openMoreComm: true,
    has_video: false,             //是否有视频
    comment_content: '',          //被点赞的评论内容
    defaultAvatar: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/9e2ba227-8513-495e-b1d1-c9a89cd87408.png',
    posterTitle: '',            //后台配置的海报标题
    contentTwo: '',               //第二段正文图片
    rankingPictureTwo: '',        //第二段跳转图片

    subKey: false,              //关注按钮开关

    topicId: '',               //笔记关联的话题ID
    topicActive: true,         //话题是否在活动时间内（默认true，无topic时不限制）

    // ISSUE-104 v1.6：评论次数上限预判置灰
    topicRule: null,             //getRuleByTopic 返回的规则对象
    commentDisabled: false,      //评论入口是否预判置灰（笔记级/话题级上限命中）
    commentDisabledReason: '',   //置灰原因（用作 placeholder / toast 文案）

    mode: 2,  // 非1154
  },
  // 评论输入区头像加载失败
  onCommAvatarError() {
    // 输入区头像无需更新，CSS兜底背景色即可
  },
  // 评论列表头像加载失败 — 替换为默认头像
  onCommItemAvatarError(e) {
    let { pindex, idx } = e.currentTarget.dataset;
    this.setData({
      ['comms[' + pindex + '][' + idx + '].headimg']: this.data.defaultAvatar
    })
  },
  //回顶部
  goScrollTop() {
    this.setData({
      scrollTopNum: 0
    })
  },
  //长按保存图片
  saveImgs(e) {
    app.saveImgs(e.target.dataset.imgsrc)
  },
  getDetail2(record_id) {
    let that = this
    let odata = {
      id: record_id
    }
    that.setData({ loading: true })
    mrzzapi.contribution.recordDetail(odata).then(res => {
      if (res.code == 200) {
        if (res.data && !that.data.title) {
          let _tags = [];
          let _pros = [];
          let _recomm = [];
          let _imglist = [];
          let has_video = false;
          let _infos = {
            id: res.data.fans ? res.data.fans.id : '',
            headimg: res.data.fans && res.data.fans.headimgurl ? res.data.fans.headimgurl : that.store.data.siteResources.defaultAvatar,
            name: res.data.fans && res.data.fans.nick_name ? decodeURIComponent(res.data.fans.nick_name) : '注销用户',
            attentionId: that.store.data.openid,
            followedId: res.data.fans ? res.data.fans.openid : '',
            showFollowBtn: res.data.fans ? true : false,
            isFollow: res.data.followStatus == 1 ? true : false
          };
          let _imgs = res.data.picture
          if (res.data.video && that.store.data.xcxVersion == 'release') {
            _imglist.push({
              video: res.data.video
            })
            has_video = true;
            that.setData({
              has_video: true
            })
          }
          for (let k = 0; k < _imgs.length; k++) {
            _imglist.push({
              img: _imgs[k]
            })
            if (!that.data.shareImg) {
              if (that.store.data.systemInfo.platform == 'android') {
                if (!(/.gif$/.test(_imgs[k]))) {
                  that.setData({
                    shareImg: _imgs[k]
                  })
                }
              } else {
                that.setData({
                  shareImg: _imgs[0]
                })
              }
            }
          }
          if (res.data.brandProductsList && res.data.brandProductsList.length > 0) {
            for (let i = 0; i < res.data.brandProductsList.length; i++) {
              _pros.push({
                id: res.data.brandProductsList[i].id,
                name: res.data.brandProductsList[i].title
              })
            }
          }
          if (res.data.themeList && res.data.themeList.length > 0) {
            for (let i = 0; i < res.data.themeList.length; i++) {
              _tags.push({
                id: res.data.themeList[i].id,
                name: res.data.themeList[i].themeName
              })
            }
          }
          if (res.data.recordList && res.data.recordList.length > 0) {
            for (let j = 0; j < res.data.recordList.length; j++) {
              _recomm.push({
                id: res.data.recordList[j].id,
                img: res.data.recordList[j].coverImage ? res.data.recordList[j].coverImage : res.data.recordList[j].picture.split(',')[0],
                title: res.data.recordList[j].title,
                headimg: res.data.recordList[j].fans ? res.data.recordList[j].fans.headimgurl : '',
                name: res.data.recordList[j].fans ? (res.data.recordList[j].fans.name || decodeURIComponent(res.data.recordList[j].fans.nickName)) : '',
                praise: res.data.recordList[j].praise,
                praiseStatus: res.data.recordList[j].voteStatus
              })
            }
          }
          that._coverPicture = res.data.coverPicture;
          that._posterPicture = res.data.posterPicture;
          that._rankingLinkTwo = res.data.rankingLinkTwo || '';
          that.setData({
            showDiv: true,
            bannerList: _imglist,
            authorInfos: _infos || '',
            title: res.data.posterTitle == null ? res.data.title : res.data.posterTitle,
            shareImg: res.data.posterPicture == null ? that.data.shareImg : res.data.posterPicture,
            posterTitle: res.data.posterTitle,
            pageTitle: res.data.title,

            time: formatFriendlyTime(res.data.updateAt),
            tags: _tags,
            pros: _pros,
            praiseNum: res.data.praise,
            collectNum: res.data.collect,
            isPraise: res.data.voteStatus == 1 ? true : false,
            isCollect: res.data.favoriteStatus == 1 ? true : false,
            officialRelease: res.data.officialRelease,
            rankingLink: res.data.rankingLink || '',
            rankingPicture: res.data.rankingPicture || '',
            contentTwo: res.data.contentTwo || '',
            rankingPictureTwo: res.data.rankingPictureTwo || '',
            loading: false,
          })
          that._timerPageReady = setTimeout(() => { that.setData({ pageReady: true }) }, 80)

          let _cont = res.data.content.replace(/\<p/gi, '<p class="p-txt"').replace(/\<img/gi, '<img class="p-img"');
          wxParse.wxParse('content', 'html', _cont, that, 15);

          // 检查笔记关联的话题是否在活动时间内
          var _topicId2 = res.data.topicId || '';
          if (_topicId2) {
            that.setData({ topicId: _topicId2 });
            that.checkTopicActive(_topicId2);
            // ISSUE-104 v1.6：预判评论次数上限置灰
            that.loadTopicRule(_topicId2);
          }

          if (that.data.fmNotice) {
            that._timerScrollComms = setTimeout(function () {
              that.setData({
                scrollName: 'commsBox'
              })
            }, 800)
          }
          let _tagsArr = that.extractField(_tags, 'name');
          let _prosArr = that.extractField(_pros, 'name');
        }
      }
    })
  },
  //获取详情
  getDetail(id) {
    let that = this;
    that.setData({
      loading: true
    })
    mrzzapi.contribution.getDetails({ id: id }).then(function (res) {
      if (res.err == 0) {
        if (res.data && !that.data.title) {
          let _tags = [];
          let _pros = [];
          let _recomm = [];
          let _imglist = [];
          let has_video = false;
          let _infos = {
            id: res.data.fans ? res.data.fans.id : '',
            headimg: res.data.fans && res.data.fans.headimgurl ? res.data.fans.headimgurl : that.store.data.siteResources.defaultAvatar,
            name: res.data.fans && res.data.fans.nickName ? decodeURIComponent(res.data.fans.nickName) : '注销用户',
            attentionId: that.store.data.openid,
            followedId: res.data.fans ? res.data.fans.openid : '',
            showFollowBtn: res.data.fans ? true : false,
            isFollow: res.data.followStatus == 1 ? true : false
          };
          let _imgs = res.data.picture.split(',');
          if (res.data.video && that.store.data.xcxVersion == 'release') {
            _imglist.push({
              video: res.data.video
            })
            has_video = true;
            that.setData({
              has_video: true
            })
          }
          for (let k = 0; k < _imgs.length; k++) {
            _imglist.push({
              img: _imgs[k]
            })
            if (!that.data.shareImg) {
              if (that.store.data.systemInfo.platform == 'android') {
                if (!(/.gif$/.test(_imgs[k]))) {
                  that.setData({
                    shareImg: _imgs[k]
                  })
                }
              } else {
                that.setData({
                  shareImg: _imgs[0]
                })
              }
            }
          }
          if (res.data.brandProductsList && res.data.brandProductsList.length > 0) {
            for (let i = 0; i < res.data.brandProductsList.length; i++) {
              _pros.push({
                id: res.data.brandProductsList[i].id,
                name: res.data.brandProductsList[i].title
              })
            }
          }
          if (res.data.themeList && res.data.themeList.length > 0) {
            for (let i = 0; i < res.data.themeList.length; i++) {
              _tags.push({
                id: res.data.themeList[i].id,
                name: res.data.themeList[i].themeName
              })
            }
          }
          if (res.data.recordList && res.data.recordList.length > 0) {
            for (let j = 0; j < res.data.recordList.length; j++) {
              _recomm.push({
                id: res.data.recordList[j].id,
                img: res.data.recordList[j].coverImage ? res.data.recordList[j].coverImage : res.data.recordList[j].picture.split(',')[0],
                title: res.data.recordList[j].title,
                headimg: res.data.recordList[j].fans ? res.data.recordList[j].fans.headimgurl : '',
                name: res.data.recordList[j].fans ? (res.data.recordList[j].fans.name || decodeURIComponent(res.data.recordList[j].fans.nickName)) : '',
                praise: res.data.recordList[j].praise,
                praiseStatus: res.data.recordList[j].voteStatus
              })
            }
          }
          that._coverPicture = res.data.coverPicture;
          that._posterPicture = res.data.posterPicture;
          that._rankingLinkTwo = res.data.rankingLinkTwo || '';
          that.setData({
            showDiv: true,
            bannerList: _imglist,
            authorInfos: _infos || '',
            title: res.data.posterTitle == null ? res.data.title : res.data.posterTitle,
            shareImg: res.data.posterPicture == null ? that.data.shareImg : res.data.posterPicture,
            posterTitle: res.data.posterTitle,
            pageTitle: res.data.title,

            time: formatFriendlyTime(res.data.updateAt),
            tags: _tags,
            pros: _pros,
            praiseNum: res.data.praise,
            collectNum: res.data.collect,
            isPraise: res.data.voteStatus == 1 ? true : false,
            isCollect: res.data.favoriteStatus == 1 ? true : false,
            officialRelease: res.data.officialRelease,
            rankingLink: res.data.rankingLink || '',
            rankingPicture: res.data.rankingPicture || '',
            contentTwo: res.data.contentTwo || '',
            rankingPictureTwo: res.data.rankingPictureTwo || '',
            loading: false,
          })
          that._timerPageReady = setTimeout(() => { that.setData({ pageReady: true }) }, 80)

          // [perf] wxParse 同步解析 HTML 会阻塞首次渲染，推迟到下一帧执行
          // 让上面 loading:false 的 setData 先完成首次渲染
          setTimeout(function () {
            let _cont = res.data.content.replace(/\<p/gi, '<p class="p-txt"').replace(/\<img/gi, '<img class="p-img"');
            wxParse.wxParse('content', 'html', _cont, that, 15);
          }, 0);

          // 检查笔记关联的话题是否在活动时间内
          var _topicId = res.data.topicId || '';
          if (_topicId) {
            that.setData({ topicId: _topicId });
            that.checkTopicActive(_topicId);
            // ISSUE-104 v1.6：预判评论次数上限置灰
            that.loadTopicRule(_topicId);
          }

          if (that.data.fmNotice) {
            that._timerScrollComms = setTimeout(function () {
              that.setData({
                scrollName: 'commsBox'
              })
            }, 800)
          }
          let _tagsArr = that.extractField(_tags, 'name');
          let _prosArr = that.extractField(_pros, 'name');
        }
      } else if (res.err == 507) {
        that.setData({
          pageTitle: '文章已下线',
          isNoData: true,
          loading: false
        })
      } else {
        app.myShowToast(res.msg);
        that.setData({ loading: false })
      }
    })
  },

  //检查话题活动是否在有效期内
  checkTopicActive(topicId) {
    let that = this;
    mrzzapi.home.checkTopicActive({ topicId: topicId }).then(function (res) {
      if (res.code == 1 && res.data) {
        that.setData({
          topicActive: res.data.active
        });
      }
    }).catch(function () {
      // 接口异常时不限制操作，保持默认 topicActive: true
    });
  },

  // ISSUE-104 v1.6：拉取话题规则并预判评论按钮置灰
  //   - 传 contributionId 让后端返 userNoteCommentsCount（该用户对本稿件评论数）
  //   - 优先级：笔记级上限 > 话题级上限；任一命中即置灰
  //   - 宽松 fallback：userNoteCommentsCount === null / undefined（Java 未升级）时不拦截
  loadTopicRule(topicId) {
    let that = this;
    subapi.home.getTopicRule({ topicId: topicId, contributionId: that.data.id }).then(function (res) {
      // Java 接口成功协议：err == 0 或 code == 0
      if (res && (res.err == 0 || res.code == 0) && res.data) {
        var rule = res.data;
        var disabled = false;
        var reason = '';

        // 笔记级评论次数上限（优先）
        if (rule.maxCommentsPerUserPerNote > 0
            && rule.userNoteCommentsCount != null
            && rule.userNoteCommentsCount >= rule.maxCommentsPerUserPerNote) {
          disabled = true;
          reason = '已达该笔记评论次数上限';
        }
        // 话题级累计评论次数上限（其次）
        else if (rule.maxCommentsPerUserPerTopic > 0
                 && rule.userTopicCommentsCount != null
                 && rule.userTopicCommentsCount >= rule.maxCommentsPerUserPerTopic) {
          disabled = true;
          reason = '已达该话题评论次数上限';
        }

        that.setData({
          topicRule: rule,
          commentDisabled: disabled,
          commentDisabledReason: reason
        });
      }
    }).catch(function () {
      // 接口异常不拦截，保持默认 commentDisabled=false
    });
  },

  //显示banner浮层
  showBannerLayer() {
    this.setData({ bannerShow: true });
    this.data.videocontext = wx.createVideoContext('myvideo', this);
    if (this.data.bannerList[this.data.bannerIndex] && this.data.bannerList[this.data.bannerIndex].video) {
      this.data.videocontext.play();
    }
  },

  //隐藏banner浮层
  hideBannerLayer() {
    if (this.data.videocontext) {
      this.data.videocontext.stop();
    }
    this.setData({ bannerShow: false });
  },

  //banner浮层切换图片
  changeBanner(e) {
    this.setData({
      bannerIndex: e.detail.current
    })
    if (e.detail.current != 0 && this.data.videocontext) {
      this.data.videocontext.pause();
    }
    this.selectComponent('#myBanner').setCurrent(e.detail.current)
  },

  //获取banner视频尺寸
  videoLoaded(e) {
    this.setData({
      videoHight: Math.floor(750 / (e.detail.width / e.detail.height))
    })
  },

  //获取评论
  getComms(id) {
    let that = this;
    let odata = {};
    odata.currpage = that.data.currpage;
    odata.pagesize = that.data.pagesize;
    odata.recordId = id;
    subapi.home.getComms(odata).then(function (res) {
      if (res.err == 0) {
        that.data.allpages = res.data.pages;
        if (res.data.list.length > 0) {
          let arr = [];
          for (let i = 0; i < res.data.list.length; i++) {
            that.data.childs = [];
            arr.push({
              id: res.data.list[i].id,
              headimg: res.data.list[i].userIdHeadImg,
              name: res.data.list[i].userName,
              parentId: res.data.list[i].parentId,
              recordId: res.data.list[i].recordId,
              userId: res.data.list[i].userId,
              replyType: res.data.list[i].replyType,
              replyOpenid: res.data.list[i].replyOpenid,
              time: moment(res.data.list[i].createAt).startOf('second').fromNow(),
              content: res.data.list[i].content,
              voteStatus: res.data.list[i].voteStatus == 1 ? true : false,
              voteNum: res.data.list[i].thumbsCount,
              childs: res.data.list[i].childNode.length > 0 ? that.setComms(res.data.list[i]) : []
            })
          }
          that.setData({
            allcomms: res.data.total,
            ['comms[' + (that.data.currpage - 1) + ']']: arr,
            moreComm: res.data.pages == that.data.currpage ? true : false
          })
        }
      } else {
        app.myShowToast(res.msg);
      }
    })
  },

  //整合二级评论后的评论
  setComms(data) {
    let that = this;
    for (let i = 0; i < data.childNode.length; i++) {
      that.data.childs.push({
        id: data.childNode[i].id,
        headimg: data.childNode[i].userIdHeadImg,
        name: data.childNode[i].userName,
        parentId: data.childNode[i].parentId,
        recordId: data.childNode[i].recordId,
        userId: data.childNode[i].userId,
        replyOpenid: data.childNode[i].replyOpenid,
        replyUserName: data.childNode[i].replyUserName ? data.childNode[i].replyUserName : '',
        replyTime: moment(data.childNode[i].replyTime).valueOf(),
        replyType: data.childNode[i].replyType,
        time: moment(data.childNode[i].createAt).startOf('second').fromNow(),
        content: data.childNode[i].content,
      })
      that.setComms(data.childNode[i]);
    }
    return that.data.childs.sort((a, b) => { return b.replyTime - a.replyTime })
  },

  //展开更多回复
  moreChildComm() {
    this.setData({
      moreChild: !this.data.moreChild
    })
  },

  //发布评论
  commInput(e) {
    this.setData({
      commText: e.detail.value
    })
  },
  addComm() {
    let that = this;
    let odata = {};
    if (!that.data.topicActive) {
      app.myShowToast('该话题活动已结束，无法评论');
      return;
    }
    // ISSUE-104 v1.6：兜底拦截（防 input 残留可输入 + 点发布）
    if (that.data.commentDisabled) {
      app.myShowToast(that.data.commentDisabledReason || '已达评论次数上限');
      return;
    }
    if (app.showDialog('稿件详情页')) { return };
    if (!that.data.commKey) { return };
    if (!that.data.commText) {
      app.myShowToast('请输入评论内容');
      return;
    }
    odata.recordId = that.data.id;
    odata.userId = that.store.data.openid;
    odata.content = that.data.commText;
    odata.replyType = 1;
    odata.type = 1;
    that.data.commKey = false;
    subapi.home.addComms(odata).then(function (res) {
      if (res.err == 0) {

        // ISSUE-104 (PRD v1.4.1 §8.4)：score > 0 拼 "+X币"；score === 0 不拼（评论奖励上限命中 / comment_integral_override=0）
        let tip = '已评论';
        if (res.data && res.data.score > 0) { tip += ' +' + res.data.score + '币'; }
        app.myShowToast(tip, 'success');
        that.setData({
          commText: '',
          currpage: 1
        })
        that.getComms(that.data.id);
        // ISSUE-104 v1.6：评论成功后刷新 topicRule，同步新的 userNoteCommentsCount / userTopicCommentsCount
        // 防止用户连续评论时前端 commentDisabled 滞后于后端实际次数
        if (that.data.topicId) { that.loadTopicRule(that.data.topicId); }
        let _tagsArr = [];
        let _prosArr = [];
        for (let i = 0; i < that.data.tags.length; i++) {
          _tagsArr.push(that.data.tags[i].name)
        }
        for (let i = 0; i < that.data.pros.length; i++) {
          _prosArr.push(that.data.pros[i].name)
        }

      } else {
        // ISSUE-104 v1.6：后端拦截兜底——PHP Step A.1/A.2 返 422 时 res.msg 含明确文案
        //「已达该笔记评论次数上限」/「已达该话题评论次数上限」；直接透传
        // 同时刷新 topicRule 让前端状态与后端对齐（避免下次点击仍被前端放行）
        app.myShowToast(res.msg || '评论失败，请稍后再试');
        if (that.data.topicId) { that.loadTopicRule(that.data.topicId); }
      }
      that.data.commKey = true;
    })
  },

  //评论加载更多
  getMore() {
    if (this.data.currpage < this.data.allpages) {
      this.data.currpage++;
      this.getComms(this.data.id);
    } else {
      // this.setData({
      //   moreComm: !this.data.moreComm,
      //   openMoreComm: !this.data.openMoreComm
      // })
    }
  },

  //点击评论者名称跳转
  goUser(e) {
    wx.navigateTo({
      url: '/pages/fans/index?id=' + e.currentTarget.dataset.playerid,
    })
  },

  //点击评论直接弹出回复弹窗
  replayComm(e) {
    if (e.currentTarget.dataset.oid == this.store.data.openid) { return };
    this.data.replyType = e.currentTarget.dataset.type;
    this.data.commUseId = e.currentTarget.dataset.oid;
    this.data.commPId = e.currentTarget.dataset.id;
    this.setData({
      repliedName: e.currentTarget.dataset.name,
      repliedCont: e.currentTarget.dataset.cont,
      commPopup: true
    })
    this._syncPopup();
  },

  //隐藏回复/举报选择浮层
  hidecommTypePopup() {
    this.setData({
      commTypePopup: false
    })
    this._syncPopup();
  },

  //显示举报浮层
  showReportPopup(e) {
    this.setData({
      commTypePopup: false,
      reportPopup: true,
      repliedCont: e.currentTarget.dataset.cont ? e.currentTarget.dataset.cont : this.data.repliedCont
    })
    this._syncPopup();
    this.data.commUseId = e.currentTarget.dataset.oid ? e.currentTarget.dataset.oid : this.data.commUseId;
    this.data.commPId = e.currentTarget.dataset.id ? e.currentTarget.dataset.id : this.data.commPId;
  },

  //隐藏举报浮层
  hideReportPopup() {
    this.setData({
      reportPopup: false
    })
    this._syncPopup();
  },

  //选择举报内容
  clickReport(e) {
    let that = this;
    if (e.target.dataset.id) {
      Dialog.confirm({
        title: '提示',
        message: '是否确认举报',
      })
        .then(() => {
          subapi.home.reportComm({
            informantOpenid: that.store.data.openid,  //举报人openid
            replyOpenid: that.data.commUseId,         //评论人openid
            replyId: that.data.commPId,               //评论id
            reportContent: that.data.repliedCont,     //评论内容
            type: e.target.dataset.id                 //举报类型
          }).then(function (res) {
            if (res.err == 0) {
              app.myShowToast('举报成功', 'success');
              that.setData({
                reportPopup: false
              })
              let _tagsArr = [];
              let _prosArr = [];
              for (let i = 0; i < that.data.tags.length; i++) {
                _tagsArr.push(that.data.tags[i].name)
              }
              for (let i = 0; i < that.data.pros.length; i++) {
                _prosArr.push(that.data.pros[i].name)
              }

            }
          })
        })
        .catch(() => {
          that.setData({
            reportPopup: false
          })
        });
    }
  },

  //显示回复评论弹窗
  showcommPopup() {
    this.setData({
      commTypePopup: false,
      commPopup: true
    })
    this._syncPopup();
  },

  //隐藏回复评论弹窗
  hidecommPopup() {
    this.setData({
      commPopup: false
    })
    this._syncPopup();
  },

  //输入回复内容
  inputReplay(e) {
    this.setData({
      childTxt: e.detail.value,
    })
  },

  //提交评论回复
  subChildComm() {
    let that = this;
    let odata = {};
    if (!that.data.topicActive) {
      app.myShowToast('该话题活动已结束，无法回复');
      return;
    }
    if (app.showDialog('稿件详情页') || !that.data.replayKey) { return };
    if (!that.data.childTxt) {
      app.myShowToast('请输入回复内容');
      return;
    };
    odata.recordId = that.data.id,
      odata.userId = that.store.data.openid;
    odata.replyType = that.data.replyType + 1;
    odata.replyOpenid = that.data.commUseId;
    odata.parentId = that.data.commPId;
    odata.content = that.data.childTxt;
    odata.type = 1;
    that.data.replayKey = false;
    subapi.home.addComms(odata).then(function (res) {
      if (res.err == 0) {
        that.data.childs = [];
        that.getComms(that.data.id);
        that.hidecommPopup();
        that.setData({
          childTxt: ''
        })
        // ISSUE-104 v1.6：回复成功后刷新 topicRule，同步次数
        if (that.data.topicId) { that.loadTopicRule(that.data.topicId); }
      } else {
        // ISSUE-104 v1.6：后端拦截兜底 + 刷次数
        app.myShowToast(res.msg || '回复失败，请稍后再试');
        if (that.data.topicId) { that.loadTopicRule(that.data.topicId); }
      }
      that.data.replayKey = true;
    })
  },

  //点赞评论
  clickCommLike(e) {
    let that = this;
    if (!that.data.topicActive) {
      app.myShowToast('该话题活动已结束，无法点赞');
      return;
    }
    let _status = e.currentTarget.dataset.status == 1 ? 2 : 1;
    let pindex = e.currentTarget.dataset.pindex;
    that.setLike(e.currentTarget.dataset.id, _status, 3, e.currentTarget.dataset.idx, pindex);
  },

  //底部点赞按钮
  clickPraise() {
    if (!this.data.topicActive) {
      app.myShowToast('该话题活动已结束，无法点赞');
      return;
    }
    let _status = this.data.isPraise ? 2 : 1;
    this.setLike(this.data.id, _status, 1);
  },

  //点赞
  setLike(recordId, status, type, index, pindex) {
    let that = this;
    if (app.showDialog('稿件详情页')) { return };
    if (!that.data.praiseKey) { return };
    let odata = {
      userId: that.store.data.openid,
      recordId: recordId,
      status: status,
      type: type
    };
    that.data.praiseKey = false;
    subapi.home.setLike(odata).then(function (res) {
      if (res.err == 0) {
        app.myShowToast(res.data.status == 1 ? '已点赞' : '已取消', 'success');
        if (type == 1) {                                    //点赞稿件
          if (res.data.status == 2) {
            that.saveRecordPriseStatus(2);
          } else {
            that.saveRecordPriseStatus(1);
            that.addClickPraiseIntegration();
          }
          that.setData({
            isPraise: res.data.status == 1 ? true : false,
            praiseNum: res.data.status == 1 ? that.data.praiseNum + 1 : that.data.praiseNum - 1,
            praiseAnim: true
          })
          that._timerPraiseAnim = setTimeout(() => { that.setData({ praiseAnim: false }) }, 450)
          that._showOutcome(res.data.status == 1 ? 'like' : 'unlike', res.data.status == 1 ? '已点赞' : '已取消');

        } else {
          // 找到id
          that.setData({
            ['comms[' + pindex + '].[' + index + '].voteStatus']: res.data.status == 1 ? true : false,
            ['comms[' + pindex + '].[' + index + '].voteNum']: res.data.status == 1 ? that.data.comms[pindex][index].voteNum + 1 : that.data.comms[pindex][index].voteNum - 1
          })

          // 埋点
          let _tagsArr = [];
          let _prosArr = [];
          for (let i = 0; i < that.data.tags.length; i++) {
            _tagsArr.push(that.data.tags[i].name)
          }
          for (let i = 0; i < that.data.pros.length; i++) {
            _prosArr.push(that.data.pros[i].name)
          }

        }
      } else {
        app.myShowToast(res.msg);
      }
      that.data.praiseKey = true;
    })
  },

  //临时保存当前文章点赞状态
  saveRecordPriseStatus(status) {
    let that = this;
    if (app.globalData.nowRecord.id == that.data.id) {
      app.globalData.nowRecord.status = status
    } else {
      app.globalData.nowRecord = {
        id: that.data.id,
        pidx: that.data.parentIdx,
        idx: that.data.recordIdx,
        col: that.data.recordColmum,
        status: status
      }
    }
  },

  //底部收藏按钮
  clickCollect() {
    let that = this;
    let odata = {};
    if (app.showDialog('稿件详情页')) { return };
    if (!that.data.collectKey) { return };
    odata.userId = that.store.data.openid;
    odata.recordId = that.data.id;
    that.data.collectKey = false;
    if (that.data.isCollect) {
      subapi.home.removeCollect(odata).then(function (res) {
        if (res.err == 0) {
          that.setData({
            isCollect: false,
            collectNum: that.data.collectNum - 1,
            collectAnim: true
          })
          that._timerCollectAnim = setTimeout(() => { that.setData({ collectAnim: false }) }, 450)
          that._showOutcome('uncollect', '已取消收藏');
        } else {
          app.myShowToast(res.msg);
        }
        that.data.collectKey = true;
      })
    } else {
      subapi.home.setCollect(odata).then(function (res) {
        if (res.err == 0) {
          that.setData({
            isCollect: true,
            collectNum: that.data.collectNum + 1,
            collectAnim: true
          })
          that._timerCollectAnim = setTimeout(() => { that.setData({ collectAnim: false }) }, 450)
          let _tagsArr = [];
          let _prosArr = [];
          for (let i = 0; i < that.data.tags.length; i++) {
            _tagsArr.push(that.data.tags[i].name)
          }
          for (let i = 0; i < that.data.pros.length; i++) {
            _prosArr.push(that.data.pros[i].name)
          }

          that._showOutcome('collect', '已收藏');
        } else {
          app.myShowToast(res.msg);
        }
        that.data.collectKey = true;
      })
    }
  },

  //底部评论按钮
  clickComment() {
    let that = this;
    if (!that.data.topicActive && that.data.topicId) {
      app.myShowToast('该话题活动已结束，无法评论');
      return;
    }
    // ISSUE-104 v1.6：评论次数上限预判拦截（点按钮即 toast 文案，不再滚动/focus）
    if (that.data.commentDisabled) {
      app.myShowToast(that.data.commentDisabledReason || '已达评论次数上限');
      return;
    }
    // 先滚到评论区，再 focus 输入框（延迟等滚动完成键盘弹起更稳）
    that.setData({
      scrollName: 'commsBox',
      commInputFocus: false
    });
    setTimeout(function () {
      that.setData({ commInputFocus: true });
    }, 300);
  },
  // ISSUE-104 v1.7：评论输入框失焦即关闭 focus 态，防止下次点击底部评论按钮 focus 属性未触发变化
  onCommInputBlur() {
    this.setData({ commInputFocus: false });
  },

  //分享
  clickShare() {
    let that = this;
    if (app.showDialog('稿件详情页')) { return };
    that.setData({
      sharePicker: true
    })
    that._syncPopup();
  },

  //取消选择分享方式
  clickCancel: function () {
    this.setData({
      sharePicker: false
    })
    this._syncPopup();
  },

  //显示取消关注浮层
  showFollowPicker() {
    this.setData({
      followPicker: true
    })
    this._syncPopup();
  },

  //隐藏取消关注浮层
  hideFollowPicker() {
    this.setData({
      followPicker: false
    })
    this._syncPopup();
  },

  //确定取消关注
  cancelFollow() {
    let that = this;
    if (!that.data.followKey) { return };
    that.data.followKey = false;
    let odata = {
      attentionId: that.store.data.openid,
      followedId: that.data.authorInfos.followedId,
      status: 2
    }

    subapi.home.setFollow(odata).then(function (res) {
      if (res.err == 0) {
        that._showOutcome('success', '已取消关注');
        that.data.authorInfos.isFollow = false
        that.setData({
          authorInfos: that.data.authorInfos,
          followPicker: false
        })
        that._syncPopup();
      } else {
        app.myShowToast(res.msg);
      }
      that.data.followKey = true;
    })
  },

  //获取当前海报index
  getBannerIndex(e) {
    this.setData({
      bannerIndex: e.detail
    })
  },

  //生成海报
  creatPoster() {
    if (app.showDialog('稿件详情页')) { return }
    const child = this.selectComponent('#creatSharePoster');
    child.creatPoster(this.data.id, 1);
    this.setData({
      sharePicker: false
    })
  },

  //停留时长监测
  stopTime() {
    let _time = Math.ceil((moment(new Date()).valueOf() - this.data.intoTime) / 1000);
    app.addDurationForward(this.data.id, this.store.data.openid, _time, 1);
  },

  //点击官方文章后按钮
  goLink() {
    if (app.showDialog('稿件详情页')) { return }
    app.goCustomLink(this.data.rankingLink);
  },

  // 点击第二个按钮
  goLinkTwo() {
    if (app.showDialog('稿件详情页')) { return }
    app.goCustomLink(this._rankingLinkTwo);
  },

  // 点赞加积分
  // ISSUE-104 (PRD v1.4.1 §8.3 / §9.2.3)：PHP 响应新增 { score, reachedLimit, message }
  // - reachedLimit === true：达上限弹 message（如"已达该话题点赞上限"）
  // - score > 0：弹 "+X 币" 飘字
  // - score === 0 && reachedLimit !== true：保持原行为（isPraise 守卫命中/本话题不发币），不弹
  // Java thumbs_up/add toggle 完全不动，UI 状态维持现状
  addClickPraiseIntegration() {
    let that = this;
    let odata = {
      openid: that.store.data.openid,
      contributionid: that.data.id
    }
    mrzzapi.fans.addMnpintegrationrecord(odata).then(function (res) {
      // 兼容 FastAdmin code=1 与 TP8 迁移后 code=0；两种协议都视为成功
      let ok = res && (res.code == 1 || res.code == 0 || res.code == 200);
      if (!ok) { return; }
      let d = res.data || {};
      // 新协议：res.data 是对象含 score / reachedLimit / message
      if (typeof d === 'object' && ('score' in d || 'reachedLimit' in d || 'message' in d)) {
        if (d.reachedLimit === true) {
          app.myShowToast(d.message || '已达该话题点赞上限');
        } else if (d.score > 0) {
          app.myShowToast('+' + d.score + '币');
        }
        // score=0 且 reachedLimit !== true：不弹（isPraise 守卫命中 / like_integral_override=0）
        return;
      }
      // 旧协议兜底：res.data 是字符串（PHP Reply.php 上线前 / 失败降级路径）
      if (d) {
        app.myShowToast(d);
      }
    })
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    let that = this;
    app.globalData.nowRecord = {};
    that.data.intoTime = moment(new Date()).valueOf();
    that.data.id = options.id;
    that.data.childs = [];
    that.data.parentIdx = options ? options.pidx : '';
    that.data.recordIdx = options ? options.idx : '';
    that.data.recordColmum = options ? options.col : '';
    let scene = wx.getLaunchOptionsSync().scene
    if (scene == 1154) {
      options.id = app.globalData.tiemLineObj.id
      if (app.globalData.tiemLineObj.inviteOpenid) {
        options.inviteOpenid = app.globalData.tiemLineObj.inviteOpenid
      }
      that.getDetail2(options.id)
      that.setData({
        mode: 1
      })
    } else {
      app.checkLogin(function () {
        wx.showShareMenu({
          withShareTicket: true,
          menus: ['shareAppMessage', 'shareTimeline'],
        })
        if (scene == 1155) {
          options.id = app.globalData.tiemLineObj.id
          if (app.globalData.tiemLineObj.inviteOpenid) {
            options.inviteOpenid = app.globalData.tiemLineObj.inviteOpenid
          }
        }
        // [perf] getDetail 优先（首屏内容），getComms 延迟到首次渲染后
        that.getDetail(options.id)
        setTimeout(function () { that.getComms(options.id) }, 100)
        if (options.inviteOpenid) {
          that.store.data.inviteOpenid = options.inviteOpenid
          let odata = {
            recordId: options.id || '',
            openid: options.inviteOpenid,
            invitedOpenid: that.store.data.openid,
            type: 1
          }
          app.addForward(odata)
        };
        if (options && options.fm == 'notice') {
          that.data.fmNotice = true;
          //通知标记已读
          subapi.personal.setReadYet({ infoId: options.noticeid }).then(function (res) {
            if (res.err == 0) {
              that.store.data.unReadNum = that.store.data.unReadNum - 1;
            }
          })
        }
      })
    }
  },

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide: function () {
    this.stopTime();
  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload: function () {
    this.stopTime();
    this._clearAllTimers();
  },

  // 清理所有定时器，防止内存泄漏
  _clearAllTimers() {
    if (this._timerPageReady) {
      clearTimeout(this._timerPageReady);
      this._timerPageReady = null;
    }
    if (this._timerScrollComms) {
      clearTimeout(this._timerScrollComms);
      this._timerScrollComms = null;
    }
    if (this._timerPraiseAnim) {
      clearTimeout(this._timerPraiseAnim);
      this._timerPraiseAnim = null;
    }
    if (this._timerCollectAnim) {
      clearTimeout(this._timerCollectAnim);
      this._timerCollectAnim = null;
    }
    if (this._outcomeTimer) {
      clearTimeout(this._outcomeTimer);
      this._outcomeTimer = null;
    }
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage: function (res) {
    let that = this;
    that.store.data.isTapShare = true;
    that.setData({
      sharePicker: false
    })

    var imageUrl = '';
    if (that._coverPicture) {
      imageUrl = that._coverPicture;
    } else {
      imageUrl = that.data.shareImg || that.store.data.siteResources.shareImg;
    }

    var _path = '/pages/home/index?redirectUrl=' + encodeURIComponent("/pages/home/detail") + '&id=' + that.data.id + '&inviteOpenid=' + that.store.data.userInfo.openid + (that.store.data.userInfo.storeId ? '&storeId=' + that.store.data.userInfo.storeId : '');

    return {
      title: that.data.title,
      path: _path,
      imageUrl: imageUrl
    }
  },
    clickFollow: function () {
      let that = this;
      let odata = {};
      if (app.showDialog('关注')) { return };
      odata.attentionId = that.data.authorInfos.attentionId;
      odata.followedId = that.data.authorInfos.followedId;
      odata.status = that.data.authorInfos.isFollow ? 2 : 1;

      if (that.data.authorInfos.isFollow) {        //取消关注
        that.showFollowPicker()
      } else {
        if (that.data.subKey) { return }
        that.setData({
          subKey: true,
          followLoading: true
        })
        subapi.home.setFollow(odata).then(function (res) {
          if (res.err == 0) {
            that._showOutcome('success', '已关注' + (res.data.score ? (' +' + res.data.score + '币') : ''));
            let _infos = that.data.authorInfos;
            _infos.isFollow = true;
            that.setData({
              authorInfos: _infos,
            })
          } else {
            app.myShowToast(res.msg)
          }
          that.setData({ followLoading: false })
          that.data.subKey = false;
        })
      }
    },
  onShareTimeline() {
    let that = this;
    var imageUrl = '';
    if (that._coverPicture) {
      imageUrl = that._coverPicture;
    } else {
      imageUrl = that.data.shareImg || that.store.data.siteResources.shareImg;
    }
    return {
      title: that.data.title,
      query: "id=" + that.data.id + "&inviteOpenid=" + that.store.data.openid + (that.store.data.userInfo.storeId ? '&storeId=' + that.store.data.userInfo.storeId : ''),
      imageUrl: imageUrl
    }
  },
  goBack() {
    wx.navigateBack({
      delta: 1,
      fail: () => {
        wx.switchTab({
          url: '/pages/home/index',
        });
      }
    });
  },
  goFansDetail(){
    wx.navigateTo({
      url: '/pages/fans/index?id=' + this.data.authorInfos.followedId,
    })
  },



  /**
   * 页面函数
   */
  extractField(arr, field) {
    return arr.map(item => item[field]);
  },

  // ======== 操作反馈 ========
  _showOutcome(type, text, duration) {
    let that = this;
    that.setData({ showOutcome: true, outcomeType: type, outcomeText: text });
    if (that._outcomeTimer) clearTimeout(that._outcomeTimer);
    that._outcomeTimer = setTimeout(() => {
      that.setData({ showOutcome: false });
    }, duration || 900);
  },
  hideOutcome() {
    this.setData({ showOutcome: false });
  },

  // ======== push-back 联动 ========
  _syncPopup() {
    let d = this.data;
    let any = d.sharePicker || d.followPicker || d.reportPopup || d.commTypePopup;
    if (!!any !== d.anyPopup) {
      this.setData({ anyPopup: !!any });
    }
  }
})