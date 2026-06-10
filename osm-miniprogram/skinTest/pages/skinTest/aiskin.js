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
    isLoadImage: false,
    headimgurl: '',
    id: '',
    skinResult: {},
    isGetResult: false,

  },

  chooseImg() {
    let that = this;
    console.log('准备选择图片')
    wx.chooseMedia({
      count: 1,
      mediaType: ['image'],
      sourceType: ['album', 'camera'],
      success: function (res) {
        console.log('选择图片成功')
        console.log(res)
        that.setData({
          headimgurl: '',
        })
        app.uploadMyFile(res.tempFiles[0].tempFilePath, res.tempFiles[0].fileType).then(function (res) {
          console.log('上传图片成功')
          console.log(res)
          let res2 = JSON.parse(res.data);
          if (res2.err == 0) {
            app.myShowToast('上传成功');
            let url = res2.data;
            that.setData({
              headimgurl: url.replace(/\\/g, '/'),
              isLoadImage: true,
            })
            console.log('准备执行AI分析')
            that.getBaseTestResult();
          } else if (res2.err == 87014) {
            app.myShowToast('内容含有违法违规内容');
          } else if (res2.err == 87015) {
            app.myShowToast('图片太大');
          } else {
            app.myShowToast(res2.msg);
          }
        });
      },
    })
  },

  // 请求分析结果
  getBaseTestResult() {
    let that = this;
    let params = {
      url: that.data.headimgurl,
    }
    mrzzapi.ai.getBaseTestResult(params).then(res => {
      console.log(res)
      if (res.code == 200) {
        console.log('完成AI分析')
        console.log(res.data)
        if (res.msg == '请求失败') {
          app.myShowToast(res.data);
          return false;
        } else {
          app.myShowToast('分析成功');
          that.setData({
            id: res.data,
          })
          that.getBaseTestResultLocal();
        }
      } else {
        app.myShowToast(res.msg);
      }
    })
  },

  // 请求本地存储结果
  getBaseTestResultLocal() {
    console.log('请求本地存储结果')

    let that = this;
    let params = {
      id: that.data.id,
    }
    console.log(params)
    mrzzapi.ai.getBaseTestResultLocal(params).then(res => {
      console.log(res)
      if (res.code == 200) {
        console.log(res.data)
        let result = res.data;
        // 0单眼皮、1平行双眼皮、2扇形双眼皮
        result.result_left_eyelids_value_text = result.result_left_eyelids_value == '0' ? '单眼皮' : result.result_left_eyelids_value == '1' ? '平行双眼皮' : '扇形双眼皮';
        result.result_right_eyelids_value_text = result.result_right_eyelids_value == '0' ? '单眼皮' : result.result_right_eyelids_value == '1' ? '平行双眼皮' : '扇形双眼皮';
        // 0无眼袋、1有眼袋
        result.result_eye_pouch_value_text = result.result_eye_pouch_value == '0' ? '无眼袋' : '有眼袋';
        // 0无黑眼圈、1有黑眼圈
        result.result_dark_circle_value_text = result.result_dark_circle_value == '0' ? '无黑眼圈' : '有黑眼圈';
        // 0无抬头纹、1有抬头纹
        result.result_forehead_wrinkle_value_text = result.result_forehead_wrinkle_value == '0' ? '无抬头纹' : '有抬头纹';
        // 0无鱼尾纹、1有鱼尾纹
        result.result_crows_feet_value_text = result.result_crows_feet_value == '0' ? '无鱼尾纹' : '有鱼尾纹';
        // 0无眼部细纹、1有眼部细纹
        result.result_eye_finelines_value_text = result.result_eye_finelines_value == '0' ? '无眼部细纹' : '有眼部细纹';
        // 0无眉间纹、1有眉间纹
        result.result_glabella_wrinkle_value_text = result.result_glabella_wrinkle_value == '0' ? '无眉间纹' : '有眉间纹';
        // 0无法令纹、1有法令纹
        result.result_nasolabial_fold_value_text = result.result_nasolabial_fold_value == '0' ? '无法令纹' : '有法令纹';
        // 0	油性皮肤 1	干性皮肤 2	中性皮肤 3	混合性皮肤
        result.result_skin_type_skin_type_text = result.result_skin_type_skin_type == '0' ? '油性皮肤' : result.result_skin_type_skin_type == '1' ? '干性皮肤' : result.result_skin_type_skin_type == '2' ? '中性皮肤' : '混合性皮肤';
        // 0否、1是
        result.result_skin_type_details_zore_value_text = result.result_skin_type_details_zore_value == '0' ? '否' : '是';
        result.result_skin_type_details_one_value_text = result.result_skin_type_details_one_value == '0' ? '否' : '是';
        result.result_skin_type_details_two_value_text = result.result_skin_type_details_two_value == '0' ? '否' : '是';
        result.result_skin_type_details_three_value_text = result.result_skin_type_details_three_value == '0' ? '否' : '是';
        // 0前额无毛孔粗大、1前额有毛孔粗大
        result.result_pores_forehead_value_text = result.result_pores_forehead_value == '0' ? '前额无毛孔粗大' : '前额有毛孔粗大';
        // 0左脸颊无毛孔粗大、1左脸颊有毛孔粗大
        result.result_left_cheek_value_text = result.result_left_cheek_value == '0' ? '左脸颊无毛孔粗大' : '左脸颊有毛孔粗大';
        // 0右脸颊无毛孔粗大、1右脸颊有毛孔粗大
        result.result_right_cheek_value_text = result.result_right_cheek_value == '0' ? '右脸颊无毛孔粗大' : '右脸颊有毛孔粗大';
        // 0下巴无毛孔粗大、1下巴有毛孔粗大
        result.result_jaw_value_text = result.result_jaw_value == '0' ? '下巴无毛孔粗大' : '下巴有毛孔粗大';
        // 0无黑头、1有黑头
        result.result_blackhead_value_text = result.result_blackhead_value == '0' ? '无黑头' : '有黑头';
        // 0无痘痘、1有痘痘
        result.result_acne_value_text = result.result_acne_value == '0' ? '无痘痘' : '有痘痘';
        // 0无痣、1有痣
        result.result_mole_value_text = result.result_mole_value == '0' ? '无痣' : '有痣';
        // 0无斑点、1有斑点
        result.result_skin_spot_value_text = result.result_skin_spot_value == '0' ? '无斑点' : '有斑点';
        that.setData({
          skinResult: result,
          isGetResult: true,
        })
      } else {
        app.myShowToast(res.msg);
      }
    })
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