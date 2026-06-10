import create from '../../../utils/create'
import store from '../../../store/index'
import subapi from '../../../api/subapi'
import mrzzapi from '../../../apimrzz/mrzzapi'
import { formatCourlist } from '../../utils/train-format'

//获取应用实例
const app = getApp()

create.Page(store, {
  use: [

  ],
  /**
   * 页面的初始数据
   */
  data: {
    headimgurl: '',
    belongDept: '',                     // 所属部门
    belongDeptStrNum: 0,                // 所属部门字符串长度
    name: '',                           // 姓名
    lecturerList: [],                    // 讲师列表
    currentLecturerIndex: 0,            // 当前讲师index
    currentLecturerId: '',              // 当前讲师id
    currentLecturerName: '',            // 当前讲师姓名
    currentExperienceArr: [],           // 当前讲师经历
    currentLecturerCoverImage: '',      // 当前讲师封面图
    isShowChangeLecture: false,         // 是否显示切换讲师
    classificationList: [],             // 分类列表
    noticeList: [],                     // 公告列表
    currentNotcieIndex: 0,              // 当前公告index
    currentNoticeContent: '',           // 当前公告内容
    currentNoticeIsLink: false,         // 当前公告是否是链接
    statusMode: '2',                 // 状态栏模式
    courseList: [],                     // 课程列表
    timer: null,                        // 定时器
    isfrom: '',                         // 进入方式
    goContactsLink: '/packagePerson/pages/ma/userlist',
    cardCur: 0,
    swiperList: [],
    isOpen: false,
    isHavePopularCourse: false,
    isRoleAgent: false,                  // 是否是省份角色管理代理商
  },

  closeOrOpen() {
    this.setData({
      isOpen: !this.data.isOpen
    })
  },

  getBanners() {
    let that = this;
    let odata = {};
    if (that.store.data.userInfo && that.store.data.userInfo.storeId) {
      odata.storeId = that.store.data.userInfo.storeId
    }
    if (that.store.data.userInfo && that.store.data.userInfo.realRfmTagId) {
      odata.rfmTagId = that.store.data.userInfo.realRfmTagId
    }
    odata.bannerType = '4';
    subapi.home.bannerList(odata).then(function (res) {
      if (res.err == 0) {
        // console.log(res)
        let arr = [];
        if (res.data.list.length > 0) {
          for (let i = 0; i < res.data.list.length; i++) {
            arr.push({
              url: res.data.list[i].url,
              path: res.data.list[i].link,
              type: 'image',
              id: i,
            })
          }
        }
        that.setData({
          swiperList: arr
        })
        that.towerSwiper('swiperList');
      } else {
        app.myShowToast(res.msg);
      }
    })
  },

  goBannerPath(e) {
    let that = this;
    let path = e.currentTarget.dataset.path;
    wx.navigateTo({
      url: path,
    })
  },

  // cardSwiper
  cardSwiper(e) {
    this.setData({
      cardCur: e.detail.current
    })
  },
  // towerSwiper
  // 初始化towerSwiper
  towerSwiper(name) {
    let list = this.data[name];
    for (let i = 0; i < list.length; i++) {
      list[i].zIndex = parseInt(list.length / 2) + 1 - Math.abs(i - parseInt(list.length / 2))
      list[i].mLeft = i - parseInt(list.length / 2)
    }
    this.setData({
      swiperList: list
    })
  },
  // towerSwiper触摸开始
  towerStart(e) {
    this.setData({
      towerStart: e.touches[0].pageX
    })
  },
  // towerSwiper计算方向
  towerMove(e) {
    this.setData({
      direction: e.touches[0].pageX - this.data.towerStart > 0 ? 'right' : 'left'
    })
  },
  // towerSwiper计算滚动
  towerEnd(e) {
    let direction = this.data.direction;
    let list = this.data.swiperList;
    if (direction == 'right') {
      let mLeft = list[0].mLeft;
      let zIndex = list[0].zIndex;
      for (let i = 1; i < list.length; i++) {
        list[i - 1].mLeft = list[i].mLeft
        list[i - 1].zIndex = list[i].zIndex
      }
      list[list.length - 1].mLeft = mLeft;
      list[list.length - 1].zIndex = zIndex;
      this.setData({
        swiperList: list
      })
    } else {
      let mLeft = list[list.length - 1].mLeft;
      let zIndex = list[list.length - 1].zIndex;
      for (let i = list.length - 1; i > 0; i--) {
        list[i].mLeft = list[i - 1].mLeft
        list[i].zIndex = list[i - 1].zIndex
      }
      list[0].mLeft = mLeft;
      list[0].zIndex = zIndex;
      this.setData({
        swiperList: list
      })
    }
  },

  // 前往用户页面
  goUserPage() {
    wx.navigateTo({
      url: '/train/pages/user/index',
    })
    return
  },
  // 前往分类列表页面
  goClassificationPage() {
    wx.navigateTo({
      url: '/train/pages/classification/index',
    })
    return
  },

  // 前往讲师页面
  goLecture() {
    wx.navigateTo({
      url: '/train/pages/lecturer/index?id=' + this.data.currentLecturerId,
    })
    return
  },

  // 前往搜索页面
  goSearchPage() {
    wx.navigateTo({
      url: '/train/pages/search/index',
    })
    return
  },

  // 前往打卡界面
  goClockIn() {
    wx.navigateTo({
      url: '/train/pages/clockin/list',
    })
    return
  },

  // 前往考试界面
  goExam() {
    wx.navigateTo({
      url: '/train/pages/exam/list',
    })
    return
  },

  // 前往朋友圈
  goFriend() {
    wx.navigateTo({
      url: '/train/pages/friend/index',
    })
    return
  },

  // 前往通讯录
  goContacts() {

    wx.navigateTo({
      url: this.data.goContactsLink,
    })
    return


  },

  // 前往路线
  goPath() {
    wx.navigateTo({
      url: '/train/pages/course/path?id=a280c09008cf40678d192bb17b4d86ba',
    })
    return
  },

  // 前往分类详情页
  goClassify(e) {
    // console.log(e);
    let id = e.currentTarget.dataset.id;
    let title = e.currentTarget.dataset.title;
    wx.navigateTo({
      url: '/train/pages/classification/list?id=' + id + '&title=' + title,
    })
  },

  // 前往签到
  goSignin() {
    wx.navigateTo({
      url: '/train/pages/signin/list',
    })
    return
  },

  // 回到小程序首页
  goHome() {
    wx.switchTab({
      url: '/pages/home/index',
    })
  },

  goFuclist() {
    wx.navigateTo({
      url: '/train/pages/train/fuclist',
    })
  },
  goRanking() {
    wx.navigateTo({
      url: '/train/pages/user/ranking'
    })
  },

  unReady() {
    app.unReady()
  },

  checkFans() {
    let that = this;
    let obj = {}
    obj.phone = that.store.data.userInfo.phone;
    obj.openid = that.store.data.userInfo.openid;
    subapi.train.checkFans(obj).then(function (res) {
      // console.log(res);
      if (res.err == 0) {
        that.setData({
          headimgurl: res.data.headimgurl
        })
        that.getFansRoleByPhone();
        // 获取讲师列表
        that.getLecturerList();
        // 获取分类列表
        that.queryClassificationAll();
        // 获取公告列表
        that.getNoticePageList();
        // 获取最受欢迎课程
        that.getMostPopularCourse();

      }
    })
  },

  // 获取用户全部关联角色信息（管理侧）
  getFansRoleByPhone() {
    let that = this
    let odata = {
      phone: that.store.data.userInfo.phone
    }
    mrzzapi.fans.getFansRoleByPhone(odata).then(res => {
      if (res.code == 200) {
        let dataLength = res.data.total
        if (dataLength > 0) {
          let isJ = false
          let belongDept = ''
          let isRoleAgent = false
          let goContactsLink = '/packagePerson/pages/ma/userlist'
          // res.data.defaultRoleSortInfo.role_id 包含J
          if (res.data.defaultRoleSortInfo.role_id.indexOf('J') != -1) {
            belongDept = res.data.defaultRoleSortInfo.storeSortInfo.name
            let id = res.data.defaultRoleSortInfo.storeSortInfo.id
            goContactsLink = '/packagePerson/pages/ma/storeUserList?&id=' + id
          } else {
            belongDept = res.data.defaultRoleSortInfo.storeSortInfo.sort_name
          }
          if (res.data.defaultRoleSortInfo.role_id.indexOf('D') != -1) {
            // 为D角色
            if (res.data.defaultRoleSortInfo.userStoreroleAgentsInfo.total > 0) {
              isRoleAgent = true
            }
          }
          that.setData({
            belongDept: belongDept,
            belongDeptStrNum: belongDept.length,
            isRoleAgent: isRoleAgent,
            name: res.data.defaultRoleSortInfo.userroleInfo.name,
            goContactsLink: goContactsLink
          })
        }
      }
    })

  },



  // 获取讲师列表
  getLecturerList() {
    let that = this;
    subapi.train.getMiniLecturerList().then(function (res) {
      if (res.err == 0) {
        let rs = res.data;
        let lecturerList = [];
        for (let i = 0; i < rs.length; i++) {
          let obj = {};
          obj.index = i;
          obj.name = rs[i].name;
          obj.coverImage = rs[i].coverImage;
          let experienceInfo = rs[i].experienceInfo;
          // 字符串转数组
          let experienceArr = experienceInfo.split(';');
          obj.experienceArr = experienceArr;
          obj.id = rs[i].id;
          lecturerList.push(obj);
        }
        that.setData({
          lecturerList: lecturerList,
          currentLecturerId: lecturerList[0].id,
          currentLecturerName: lecturerList[0].name,
          currentExperienceArr: lecturerList[0].experienceArr,
          currentLecturerCoverImage: lecturerList[0].coverImage,
          isShowChangeLecture: rs.length > 1 ? true : false
        })
        // console.log('讲师列表',lecturerList);
      }
    })
  },

  // 获取分类列表
  queryClassificationAll() {
    let that = this;
    subapi.train.queryClassificationAll({}).then(function (res) {
      if (res.err == 0) {
        console.log('分类列表', res);
        let rs = res.data;
        let classificationList = [];
        for (let i = 0; i < rs.length; i++) {
          let obj = {};
          obj.index = i;
          obj.title = rs[i].title;
          obj.coverImage = rs[i].coverImage;
          obj.courseCount = rs[i].courseCount || 0;
          obj.id = rs[i].id;
          classificationList.push(obj);
        }
        that.setData({
          classificationList: classificationList
        })
      }
    })
  },

  // 获取公告列表
  getNoticePageList() {
    let that = this;
    subapi.train.getNoticePageList().then(function (res) {
      console.log('公告列表', res);
      if (res.err == 0) {
        let rs = res.data;
        let noticeList = [];
        for (let i = 0; i < rs.length; i++) {
          let obj = {};
          obj.index = i;
          obj.content = rs[i].content;
          obj.isLink = rs[i].type == '2' ? true : false;
          obj.courseId = '';
          if (obj.isLink) {
            obj.courseId = rs[i].courseId;
          }
          noticeList.push(obj);
        }
        let len = noticeList.length;
        that.setData({
          noticeList: noticeList,
          currentNoticeContent: len > 0 ? noticeList[0].content : '',
          currentNotcieIndex: 0,
          currentNoticeIsLink: len > 0 ? noticeList[0].isLink : false

        })
        if (len > 1) {
          that.changeNotice();
        }
      }
    })
  },

  // 公告间隔2秒切换，如果有多条的情况 通过定时器实现
  changeNotice() {

    let that = this;
    let noticeList = that.data.noticeList;
    let currentNotcieIndex = that.data.currentNotcieIndex;
    let len = noticeList.length;
    let timer = setInterval(function () {
      if (currentNotcieIndex == len - 1) {
        currentNotcieIndex = 0;
      } else {
        currentNotcieIndex++;
      }
      // console.log('currentNotcieIndex', currentNotcieIndex);
      that.setData({
        currentNotcieIndex: currentNotcieIndex,
        currentNoticeContent: noticeList[currentNotcieIndex].content,
        currentNoticeIsLink: noticeList[currentNotcieIndex].isLink
      })
      that.setData({
        timer: timer
      })
    }, 5000)


  },

  goLink() {
    let that = this;
    let currentNoticeIsLink = that.data.currentNoticeIsLink;
    if (currentNoticeIsLink) {
      let courseId = that.data.noticeList[that.data.currentNotcieIndex].courseId;
      wx.navigateTo({
        url: '/train/pages/course/index?id=' + courseId,
      })
    }
  },

  // 切换讲师
  changeNextLecture(e) {
    let that = this;
    // 如果currentLecturerIndex等于讲师列表长度-1，那么currentLecturerIndex=0
    let currentLecturerIndex = that.data.currentLecturerIndex;
    let lecturerList = that.data.lecturerList;
    if (currentLecturerIndex == lecturerList.length - 1) {
      currentLecturerIndex = 0;
    } else {
      currentLecturerIndex++;
    }
    let currentLecturerName = lecturerList[currentLecturerIndex].name;
    let currentExperienceArr = lecturerList[currentLecturerIndex].experienceArr;
    let currentLecturerCoverImage = lecturerList[currentLecturerIndex].coverImage;
    let currentLecturerId = lecturerList[currentLecturerIndex].id;
    that.setData({
      currentLecturerIndex: currentLecturerIndex,
      currentLecturerId: currentLecturerId,
      currentLecturerName: currentLecturerName,
      currentExperienceArr: currentExperienceArr,
      currentLecturerCoverImage: currentLecturerCoverImage
    })
  },

  goCourse(e) {
    let that = this;
    let id = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: '/train/pages/course/index?id=' + id,
    })
  },

  // 换取最受欢迎课程
  getMostPopularCourse() {
    let that = this;
    let odata = {
      phone: that.store.data.userInfo.phone
    }
    mrzzapi.trainPolularCourse.getCourseList(odata).then(function (res) {
      if (res.code == 200) {
        console.log('最受欢迎课程', res);
        let rs = res.data.list;
        let courseList = [];
        if (res.data.total > 0) {
          courseList = formatCourlist(rs)
        }
        that.setData({
          courseList: courseList,
          isHavePopularCourse: res.data.total > 0 ? true : false
        })
        // that.computeCourseList();
      }
    })
  },



  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    if (options && options.isfrom) {
      this.data.isfrom = options.isfrom
      // 如果是从storeUserList进入，清除storeUserList在栈中的页面
      if (options.isfrom == 'storeUserList') {
        let pages = getCurrentPages();
        let prevPage = pages[pages.length - 2]; //上一个页面
        prevPage.setData({
          isfrom: ''
        })
      }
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
    // console.log('train onShow');
    let that = this;
    app.checkLogin(function () {
      that.checkFans();
      clearInterval(that.data.timer);
      that.getBanners();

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
    // console.log('train onUnload');
    // 清楚定时器
    clearInterval(this.data.timer);
    if (this.data.isfrom == 'storeUserList') {
      wx.navigateTo({
        url: '/train/pages/train/index'
      });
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