import create from '../../../utils/create'
import store from '../../../store/index'
import mrzzapi from '../../../apimrzz/mrzzapi'
import subapi from '../../../api/subapi'
import Dialog from '@vant/weapp/dialog/dialog';
const app = getApp()

create.Page(store, {

  use: [],

  /**
   * 页面的初始数据
   */
  data: {
    rankingTabList: [],
    currentRankingTabId: '',
    mouthList: [],
    currentRankingTagId: '',
    paramList:[],
    currentParamId: '',
    rankingList: [],
    page: 1,
    pages: 1,
    limit: 10,
    total: 0,
    loadText: '加载中...',
    swiperList: [],
    isHaveSwiper: false,
    isInRanking: false,
    myRanking: 0,
  },

  // 获取排行榜清单
  // getRankingClassList
  getRankingClassList(){
    let that = this;
    let odata = {}
    mrzzapi.baRanking.getRankingClassList(odata).then(res => {
      let rs = res.data
      if(rs.total == 0){
        // 提示暂无排行榜，返回首页
        app.backToPage('暂无排行榜')
      }else{
        let rankingTabList = rs.list;
        rankingTabList.forEach((v,i) => i === 0 ? v.isActive = true : v.isActive = false);
       
        that.setData({
          rankingTabList: rankingTabList,
          currentRankingTabId: rs.list[0].id
        })
        // 获取月份清单
        that.getRankingTagList()
      }
    })
  },

  // 获取月份清单
  // getRankingTagList
  getRankingTagList(){
    let that = this;
    let odata = {
      classId: that.data.currentRankingTabId
    }
    mrzzapi.baRanking.getRankingTagList(odata).then(res => {
      let rs = res.data
      if(rs.total == 0){
        // 提示暂无排行榜，返回首页
        wx.showToast({
          title: '暂无相关月份',
          icon: 'none',
          duration: 2000
        })
        let mouthList = [
          {
            class_id: 0,
            id: 0,
            isActive: true,
            name: '暂无',
            sort: 0,
            status:'1'
          }
        ]
        let paramList = [
          {
            class_id: 0,
            id: 0,
            isActive: true,
            info: '暂无',
            name: '暂无',
            tag_id: 0,
          }
        ]

        that.setData({
          mouthList: mouthList,
          paramList: paramList,
          rankingList: [],
          pages: 1,
          total: 0,
          loadText: '没有更多了~',
          isInRanking: false,
          myRanking: 0,
        })
      }else{
        let mouthList = rs.list;
        mouthList.forEach((v,i) => i === 0 ? v.isActive = true : v.isActive = false);
        that.setData({
          mouthList: rs.list,
          currentRankingTagId: rs.list[0].id
        })
        // 获取属性清单
        that.getRankingSubtagList()
      }
    })
  },

  // 获取属性清单
  // getRankingSubtagList
  getRankingSubtagList(){
    let that = this;
    let odata = {
      classId: that.data.currentRankingTabId,
      tagId: that.data.currentRankingTagId
    }
    mrzzapi.baRanking.getRankingSubtagList(odata).then(res => {
      let rs = res.data
      if(rs.total == 0){
        wx.showToast({
          title: '暂无相关排行计算类型',
          icon: 'none',
          duration: 2000
        })
        let paramList = [
          {
            class_id: 0,
            id: 0,
            isActive: true,
            info: '暂无',
            name: '暂无',
            tag_id: 0,
          }
        ]

        that.setData({
          paramList: paramList,
          rankingList: [],
          pages: 1,
          total: 0,
          loadText: '没有更多了~',
          isInRanking: false,
          myRanking: 0,
        })
      }else{
        let paramList = rs.list;
        paramList.forEach((v,i) => i === 0 ? v.isActive = true : v.isActive = false);
        that.setData({
          paramList: rs.list,
          currentParamId: rs.list[0].id
        })
        // 获取排行榜
        that.getRankingList()
      }
    })
  },

  // 获取排行榜
  // getRankingList
  getRankingList(){
    let that = this;
    let odata = {
      classId: that.data.currentRankingTabId,
      tagId: that.data.currentRankingTagId,
      subtagId: that.data.currentParamId,
      limit: that.data.limit,
      page: that.data.page
    }
    mrzzapi.baRanking.getRankingList(odata).then(res => {
      let rs = res.data
      let rankingList = rs.list;
      // if sort == 1 class => top-one
      // if sort == 2 class => top-two
      // if sort == 3 class => top-three
      // if sort > 3 class => top-normal

      let phone = that.store.data.userInfo.phone
      let isInRanking = false
      let myRanking = 0
      rankingList.forEach((v,i) => {
        if(v.sort == 1){
          v.class = 'top-one'
        }else if(v.sort == 2){
          v.class = 'top-two'
        }else if(v.sort == 3){
          v.class = 'top-three'
        }else{
          v.class = 'top-normal'
        }
      
        if(v.phone == phone){
          isInRanking = true
          myRanking = v.sort
          v.isMe = true
        }else{
          v.isMe = false
        }

        // 如果name长度大于3，截取前3位，改写 xxx...
        if(v.name.length > 3){
          v.name = v.name.substring(0,3) + '...'
        }
      })
      let oldRankingList = that.data.rankingList;
      that.setData({
        rankingList: oldRankingList.concat(rankingList),
        pages: rs.pages,
        total: rs.total,
        loadText: rs.pages > that.data.page ? '上拉加载更多~' : '没有更多了~',
        isInRanking: isInRanking,
        myRanking: myRanking

      })
    })
  },

  // 点击切换tab
  changeRangkingTab(e) {
    let id = e.currentTarget.dataset.id;
    let {rankingTabList} = this.data;
    // id == foreach.id,设置isActive = true,否则设置isActive = false
    rankingTabList.forEach((v,i) => v.id == id ? v.isActive = true : v.isActive = false);
    this.setData({
      rankingTabList,
      currentRankingTabId: id,
      page: 1,
      pages: 1,
      total: 0,
    })
    // 获取月份清单
    this.getRankingTagList()
  },

  // 点击切换月份
  changeMouthTab(e) {
    let id = e.currentTarget.dataset.id;
    let {mouthList} = this.data;
    mouthList.forEach((v,i) => v.id == id ? v.isActive = true : v.isActive = false);
    this.setData({
      mouthList,
      currentRankingTagId: id,
      page: 1,
      pages: 1,
      total: 0
    })
    // 获取属性清单
    this.getRankingSubtagList()
  },

  // 点击切换属性
  changeParamTab(e) {
    let id = e.currentTarget.dataset.id;
    let {paramList} = this.data;
    paramList.forEach((v,i) => v.id == id ? v.isActive = true : v.isActive = false);
    this.setData({
      paramList,
      currentParamId: id,
      page: 1,
      pages: 1,
      total: 0
    })
    // 获取排行榜
    this.getRankingList()
  },

  // 获取排行榜banner
  // getRankingBannerList
  getRankingBannerList(){
    let that = this;
    let odata = {}
    mrzzapi.baRanking.getRankingBannerList(odata).then(res => {
      let rs = res.data
      if(rs.total == 0){
        that.setData({
          isHaveSwiper: false
        })
      }else{
        that.setData({
          swiperList: rs.list,
          isHaveSwiper: true
        })
      }
    })
  },

  // 跳转页面
  goPage(e){
    let path = e.currentTarget.dataset.path;
    console.log('path', path)
    app.goPage(path)
  },

  // 查看属性说明
  showParamInfo(e){
    let index = e.currentTarget.dataset.index;
    let {paramList} = this.data;
    let info = paramList[index];
    Dialog.alert({
      title: info.name,
      message: info.info,
    }).then(() => {
      // on close
    });
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onReady() {
    let that = this;
    app.checkLogin(function () {
      that.getRankingClassList();
      that.getRankingBannerList();
    });
  },

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom() {
    let that = this;
    // 判断当前页数是否小于等于总页数
    let page = that.data.page;
    let totalPage = that.data.pages;
    if (page < totalPage) {
      page++;
      that.setData({
        page: page
      });
      that.getRankingList();
    } else {
      that.setData({
        loadText: '没有更多了~'
      })
    }
  },

})