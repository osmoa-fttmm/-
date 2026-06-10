import create from '../../../utils/create'
import store from '../../../store/index'
import mrzzapi from '../../../apimrzz/mrzzapi'
const app = getApp()

create.Page(store, {
  use: [],

  /**
   * 页面的初始数据
   * 1,2,4,9 图片显示模式
   */
  data: {
    phone: '',
    todayList: [],
    isHaveToday: false,
    yesterdayList: [],
    moreList: [],
    page: 1,
    pages: 1,
    limit: 10,
    total: 0,
    loadText: '加载中...',
    isEmpty: false,
    defaultBg: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/992d89be-ae9c-4d1a-8f79-066ddd1e9640.jpg',
    headsImage: '',
    showPic: false,
    currentShowPic: '',
    currentShowText: '',
    showText: false,
    isHaveYesterday: false,
    isHaveMore: false,
  },

  onLoad(options) {
    let that = this;
    if (options && options.phone && options.name && options.url) {
      that.setData({
        phone: options.phone,
        name: options.name,
        headsImage: options.url
      })
    }
  },


  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {
    let that = this;
    app.checkLogin(function () {
      that.setData({
        page: 1,
        pages: 1,
        total: 0,
        loadText: '没有更多了~',
        isEmpty: false,
        todayList: [],
        yesterdayList: [],
        moreList: [],
      });
      that.queryAllNode('1');
      that.queryAllNode('2');
      that.queryAllNode('3');
    });
  },

  // 获取某人的朋友圈
  // queryAllNode
  queryAllNode(node) {
    let that = this;
    let odata = {
      phone: that.data.phone,
      page: that.data.page,
      node: node
    }
    mrzzapi.train.queryAllNode(odata).then(res => {
      if (res.code = 200) {
        if (node == '1') {
          let todayList = []
          let isHaveToday = false
          if (res.data.total > 0) {
            todayList = that.formatList(res.data.list)
            isHaveToday = true
          }
          that.setData({
            todayList: todayList,
            isHaveToday: isHaveToday,

          })
        }else if (node == '2') {
          let yesterdayList = []
          if (res.data.total > 0) {
            yesterdayList = that.formatList(res.data.list)
          }
          that.setData({
            yesterdayList: yesterdayList,
            isHaveYesterday: res.data.total > 0 ? true : false,
          })
        }else if (node == '3') {
          let nowList = that.data.moreList
          let moreList = []
          if (res.data.total > 0) {
            moreList = that.formatList(res.data.list)
          }
          that.setData({
            moreList: nowList.concat(moreList),
            isHaveMore: res.data.total > 0 ? true : false,
            pages: res.data.pages,
            total: res.data.total,

          })
        }
      }
    })
  },

  // 格式化
  formatList(list) {
    let newList = [];
    list.forEach(item => {
      let cover_pictures = item.cover_pictures;
      let cover_pictures_list = [];
      if (cover_pictures != null && cover_pictures != '') {
        cover_pictures_list = cover_pictures.split(',');
      }
      let picNum = 0
      // 1 = 1
      // 2 = 2
      // 3、4、5、6、7、8 = 4
      // 9 = 9
      // 取对应数量的图片
      if (cover_pictures_list.length == 1) {
        picNum = 1
        cover_pictures_list = [cover_pictures_list[0]]
      } else if (cover_pictures_list.length == 2) {
        picNum = 2
        cover_pictures_list = [cover_pictures_list[0], cover_pictures_list[1]]
      } else if (cover_pictures_list.length > 2 && cover_pictures_list.length <= 8) {
        picNum = 4
        cover_pictures_list = [cover_pictures_list[0], cover_pictures_list[1], cover_pictures_list[2], cover_pictures_list[3]]
      } else if (cover_pictures_list.length == 9) {
        picNum = 9
        cover_pictures_list = [cover_pictures_list[0], cover_pictures_list[1], cover_pictures_list[2], cover_pictures_list[3], cover_pictures_list[4], cover_pictures_list[5], cover_pictures_list[6], cover_pictures_list[7], cover_pictures_list[8]]
      }
      let obj = {
        text: item.content,
        isHavePic: cover_pictures_list.length > 0 ? true : false,
        picNum: picNum,
        picList: cover_pictures_list,
      }
      newList.push(obj);
    })
    return newList;
  },

  showPicPopup(e) {
    let url = e.currentTarget.dataset.url
    this.setData({
      showPic: true,
      currentShowPic: url
    });
  },

  showTextPopup(e) {
    console.log(e)
    let text = e.currentTarget.dataset.text
    this.setData({
      showText: true,
      currentShowText: text
    });
  },


  onClosePic() {
    this.setData({
      showPic: false,
      currentShowPic: ''
    });
  },

  onCloseText() {
    this.setData({
      showText: false,
      currentShowText: ''
    });
  },

  // 点击加载更多
  getMore() {
    let that = this;
    // 判断当前页数是否小于等于总页数
    let page = that.data.page;
    let totalPage = that.data.pages;
    if (page < totalPage) {
      page++;
      that.setData({
        page: page
      });
      that.queryAllNode('3');
    } else {
      that.setData({
        loadText: '没有更多了~'
      })
    }
  },


})