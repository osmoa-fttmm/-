import create from '../../../utils/create'
import store from '../../../store/index'
import subapi from '../../../api/subapi'
import mrzzapi from '../../../apimrzz/mrzzapi'

//获取应用实例
const app = getApp()

create.Page(store, {
  use: [

  ],

  /**
   * 页面的初始数据
   */
  data: {
    value: 30,
    gradientColor: {
      '0%': '#d1e8ff',
      '100%': '#9dcefd',
    },
    classificationList: [],             // 分类列表
  },

  /** 页面逻辑 */
  // 1.获取分类列表 classificationList[]
  // 2.查询每一个分类学习考试统计，根据classificationList[{id}] = res[{id}]，将数据赋值给classificationList
  // 3.跳转到分类课程列表页，携带分类id

  /** 1.获取分类列表 */
  queryClassificationAll() {
    let that = this;
    subapi.train.queryClassificationAll().then(function (res) {
      if (res.err == 0) {
        let rs = res.data;
        let classificationList = [];
        for (let i = 0; i < rs.length; i++) {
          let obj = {};
          obj.index = i;
          obj.id = rs[i].id;
          obj.title = rs[i].title;
          obj.coverImage = rs[i].coverImage;
          
          classificationList.push(obj);
        }
        that.setData({
          classificationList: classificationList
        })
        that.selectCourseClassStatisticsDate();
      }
    })
  },

  /** 2.查询每一个分类学习考试统计 */
  selectCourseClassStatisticsDate() {
    let that = this;
    let classificationList = that.data.classificationList;
    subapi.train.selectCourseClassStatisticsDate().then(function (res) {
      if (res.err == 0) {
        let rs = res.data;
        for (let i = 0; i < classificationList.length; i++) {
          let obj = classificationList[i];
          for (let j = 0; j < rs.length; j++) {
            let obj2 = rs[j];
            if (obj.id == obj2.id) {
              console.log('obj', obj.id);
              obj.examUserPassCount = obj2.examUserPassCount;
              obj.studyEndCount = obj2.studyEndCount;
              obj.studyIngCount = obj2.studyIngCount;
              obj.studyNoneCount = obj2.studyNoneCount;
              obj.residue = obj2.courseCount - obj.studyEndCount;
              obj.courseCount = obj2.courseCount || 0;
              obj.realNum = obj.studyEndCount / obj2.courseCount * 100;
              obj.value = obj.studyEndCount / obj2.courseCount * 100  == 0 ||  obj.studyEndCount / obj2.courseCount * 100  == null ? 0 : obj.studyEndCount / obj2.courseCount * 100;
              obj.precent = that.floorNumber(obj.studyEndCount / obj2.courseCount * 100  == 0 ||  obj.studyEndCount / obj2.courseCount * 100  == null ? 0 : obj.studyEndCount / obj2.courseCount * 100);
            }

          }
          // push
          classificationList[i] = obj;
        }
        that.setData({
          classificationList: classificationList
        })
        console.log('classificationList', classificationList);
      }
    })
  },

  /** 3.跳转到分类课程列表页 */
  goClassificationCourseListPage(e){
    let that = this;
    // 分类id
    let id = e.currentTarget.dataset.id;
    let title = e.currentTarget.dataset.title;
    wx.navigateTo({
      url: '/train/pages/classification/list?id='+id+'&title='+title,
    })
    return
  },

  floorNumber(num) {  
    return Math.floor(num);  
  }, 

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {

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
    app.checkLogin(function () {

      // 获取分类列表
      that.queryClassificationAll();
      // 查询课程大类学习考试统计
      that.selectCourseClassStatisticsDate();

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