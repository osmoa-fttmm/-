import create from '../../../utils/create'
import store from '../../../store/index'
import mrzzapi from '../../../apimrzz/mrzzapi'
const app = getApp()

create.Page(store, {

  use: [
    'isGuide',        //是否导购
  ],

  /**
   * 页面的初始数据
   */
  data: {
    seriesList:[],
    activeKey: 0,
    activeKeyText: '',
    currentSeriesList: [],
    showAddGroup: false,
    groupName: '',
    addGroupError: '',
    seriesRadio:'1',
    columns:[],
    showSeriesPicker: false,
    seriesName: '',
    seriesNameError: '',
    tmpSeriesName: '',
    code_69: '',
    code_69_error: '',
    brandName: '',
    brandNameError: '',
    itemCode: '',
    itemCodeError: '',
    itemName: '',
    itemNameError: '',
    itemSpecification: '',
    itemSpecificationError: '',
    price: 0,
  },

  onChangePirce(event){
    let that = this
    that.setData({
      price: event.detail
    })
  },

  saveGroup(){
    let that = this
    if(that.data.code_69 == ''){
      // console.log('请输入69码')
      that.setData({
        code_69_error: '请输入69码'
      })
      return
    }
    if(that.data.brandName == ''){
      // console.log('请输入品牌名称')
      that.setData({
        brandNameError: '请输入品牌名称'
      })
      return
    }
    if(that.data.itemCode == ''){
      // console.log('请输入商品编码')
      that.setData({
        itemCodeError: '请输入商品编码'
      })
      return
    }
    if(that.data.itemName == ''){
      // console.log('请输入商品名称')
      that.setData({
        itemNameError: '请输入商品名称'
      })
      return
    }
    if(that.data.itemSpecification == ''){
      // console.log('请输入商品规格')
      that.setData({
        itemSpecificationError: '请输入商品规格'
      })
      return
    }
    if(that.data.seriesRadio == '1' && that.data.seriesName == ''){
      wx.showToast({
        title: '请选择系列',
        icon: 'none',
        image: '',
        duration: 1500,
        mask: false,
        success: (result)=>{
          
        },
        fail: ()=>{},
        complete: ()=>{}
      });
      return
    }
    if(that.data.seriesRadio == '2' && that.data.seriesName == ''){
      that.setData({
        seriesNameError: '请输入系列名称'
      })
      return
    }
    let odata = {
      code_69: that.data.code_69,
      seriesName: that.data.seriesName,
      brandName: that.data.brandName,
      itemCode: that.data.itemCode,
      itemName: that.data.itemName,
      itemSpecification: that.data.itemSpecification,
      price: that.data.price,
      storeId: that.store.data.userInfo.storeId,
    }
    mrzzapi.crm.addOneStoreProduct(odata).then(res => {
      if (res.code == 200) {
        that.setData({
          showAddGroup: false
        })
        that.getGroupBySeriesNameResult()
      }
    })
  },

  showSeriesPicker(){
    let that = this
    that.setData({
      showSeriesPicker: true
    })
  },
  // onClickRadio
  onClickRadio(event){
    let that = this
    let value = event.currentTarget.dataset.name
    // console.log(value)
    that.setData({
      seriesRadio: value
    })
  },

  onCloseSeriesPicker(){
    let that = this
    that.setData({
      showSeriesPicker: false
    })
  },

  onChangeSeriesPicker(event){
    let that = this
    const { picker, value, index } = event.detail;

    that.setData({
      tmpSeriesName: value
    })
  },

  addSeriesName(){
    let that = this
    if(that.data.tmpSeriesName == ''){
      return
    }
    that.setData({
      seriesName: that.data.tmpSeriesName,
      showSeriesPicker: false
    })
  },

  getGroupBySeriesNameResult() {
    let that = this
    let odata = {
      storeId : that.store.data.userInfo.storeId
    }
    mrzzapi.crm.getStoreGroupBySeriesNameResult(odata).then(res => {
      if (res.code == 200) {
        let arr = []
        arr = res.data
        let newArr = []
        let key = 0
        let columns = []
        arr.forEach( element => {
          newArr.push({
            name: element.series_name,
            key: key++
          })
          columns.push(element.series_name)
        });
        that.setData({
          seriesList: newArr,
          activeKey: 0,
          activeKeyText: newArr[0].name,
          columns: columns,
          tmpSeriesName: columns[0]
        })
      }
      that.getItemListBySeriesName()
    })
  },


  addGroup(){
    let that = this
    that.setData({
      showAddGroup: true
    })
  },

  onCloseAddGroup(){
    let that = this
    that.setData({
      showAddGroup: false
    })
  },

    // 是否有商品库自定义权限
    getItemListBySeriesName() {
      let that = this
      let obj = {
        seriesName: that.data.activeKeyText,
        storeId : that.store.data.userInfo.storeId
      }
      mrzzapi.crm.getStoreItemListBySeriesName(obj).then(res => {
        if (res.code == 200) {
          that.setData({
            currentSeriesList: res.data
          })
        }
      })
    },

    // 更该changeSidebar
    changeSidebar(event) {
      let that = this
      let key = event.currentTarget.dataset.key
      let name = event.currentTarget.dataset.name
      that.setData({
        activeKey: key,
        activeKeyText: name
      })
      that.getItemListBySeriesName()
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
      if (app.showDialog('开单助手首页')) { return };
      that.getGroupBySeriesNameResult();
    });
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