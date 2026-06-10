import create from '../../../utils/create'
import store from '../../../store/index'
import mrzzapi from '../../../apimrzz/mrzzapi'

//获取应用实例
const app = getApp()

create.Page(store, {
  use: [],

  /**
   * 页面的初始数据
   */
  data: {
    totalPage: 1,
    page: 1,
    size: 10,
    orderstatus: '1',
    createTime: '',
    orderList: [],
    productInfoImage: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/0217668b-82d1-4851-a30d-5112ee075e8e.png',
    isLastPages: false
  },

  getOrderList(){
    let that = this;
    let obj = {}
    obj.customerphone = that.store.data.userInfo.phone;
    obj.orderstatus = that.data.orderstatus;
    obj.page = that.data.page;
    obj.size = that.data.size;
    mrzzapi.crm.getOrderList(obj).then(function(res){
      if(res.code == 200){
        let orderList = res.data.data;
        let newOrderList = that.data.orderList;
        for(let i=0;i<orderList.length;i++){
          let orderInfo = orderList[i];
          let newOrderInfo = {};
          newOrderInfo.orderno = orderInfo.orderno;
          newOrderInfo.actualtotalprice = orderInfo.actualtotalprice == 0 ? 0 : orderInfo.actualtotalprice/100;
          newOrderInfo.createtimeFormat = orderInfo.createtimeFormat;
          newOrderInfo.normalnum = orderInfo.normalnum;
          newOrderInfo.orderno = orderInfo.orderno;
          newOrderInfo.sentnum = orderInfo.sentnum;
          newOrderInfo.storeName = orderInfo.storeInfo.name;
          newOrderInfo.totalprice = orderInfo.totalprice == 0 ? 0 : orderInfo.totalprice/100;
          let productList = orderInfo.productList;
          let newProductList = [];
          for(let j=0;j<productList.length;j++){
            let productInfo = productList[j];
            let newProductInfo = {};
            newProductInfo.brandname = productInfo.brandname;
            newProductInfo.productprice = productInfo.productprice == 0 ? 0 : productInfo.productprice/100;
            newProductInfo.num = productInfo.num;
            newProductInfo.itemname = productInfo.itemname;
            newProductInfo.typeText = productInfo.type == '1' ? '正装' : '赠品';
            newProductInfo.image = that.data.productInfoImage;
            newProductList.push(newProductInfo);
          }
          newOrderInfo.productList = newProductList;
          newOrderList.push(newOrderInfo);
        }
        that.setData({
          orderList: newOrderList,
          totalPage: res.data.totalPage,
          isLastPages: that.data.page == res.data.totalPage ? true : false
        })
      }else{
        app.myShowToast('获取订单失败');
      }
    })
  },


  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    let that = this;
    app.checkLogin(function () {
      that.getOrderList();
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
  onShow() {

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
  let that = this;

    // 判断当前页数是否小于等于总页数
    let page = that.data.page;
    let totalPage = that.data.totalPage;
    if (page < totalPage) {
      // console.log('加载下一页')
      page++;
      that.setData({
        page: page
      });
      that.getOrderList();
    } else {

      that.setData({
        isLastPages: true
      });
    }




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