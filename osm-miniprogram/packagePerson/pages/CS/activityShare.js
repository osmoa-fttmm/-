import create from '../../../utils/create'
import store from '../../../store/index'
import mrzzapi from '../../../apimrzz/mrzzapi'
import subapi from '../../../api/subapi'
const util = require('../../../utils/util')
const app = getApp()
// 引入转换工具
const { base64ToPath } = require('../../utils/base64ToPath'); // 根据你的项目路径调整

create.Page(store, {
  data: {
    storeIdInfo: {},        // 门店信息
    elements: [],           // 门店活动清单
    storeQrcode: '',        // 门店二维码
    showQrCode: false,      // 是否展示二维码
    colorList: ['mauve', 'purple', 'pink', 'brown', 'red', 'orange', 'olive', 'green', 'cyan', 'blue'], // 颜色列表
    currentQrcode: '',      // 当前展示的二维码
    loading: true,          // 主页骨架屏加载状态
    qrLoading: false,       // 二维码加载状态
    saveState: 'idle',      // 按钮保存态: idle, loading, success, error
  },


  /**
 * 生命周期函数--监听页面显示
 */

  onShow() {
    let that = this;
    app.checkLogin(function () {
      if (app.showDialog('门店活动')) { return };
      that.getStoreInfo();
    });
  },

  /**
   * Functions
   * 
   * 1、mrzzapi 获取归属门店信息（含门店二维码）
   * 2、mrzzapi 门店额外活动清单
   * 3、生成带参二维码
   *  21 packagePerson/pages/activity/dzcj 自动发放奖品
   *  22 packagePerson/pages/activity/surpriseLo 跳转抽奖
   * 4、生成scene短码
   * 5、获取二维码Url
   * 6、关闭二维码展示
   */

  // 1、获取归属门店信息（含门店二维码）
  getStoreInfo() {
    let that = this;
    that.setData({ loading: true });
    let odata = {
      id: that.store.data.userInfo.storeId
    }
    mrzzapi.fans.getStoreInfoByid(odata).then(res => {
      if (res.code == 200) {
        let qrCodeBase64 = '';
        try {
          qrCodeBase64 = res.data && res.data.qrCode && res.data.qrCode.qr_code
            ? 'data:image/png;base64,' + res.data.qrCode.qr_code.replace(/[\r\n]/g, "")
            : '';
        } catch (e) {
          console.error('解析门店二维码失败', e);
        }
        that.setData({
          storeIdInfo: res.data,
          storeQrcode: qrCodeBase64
        })
        if (res.data && res.data.storeSort && res.data.storeSort.sort_name == '百货渠道') {
          // 百货渠道，显示门店二维码
          let elements = [
            {
              title: '门店二维码',
              name: '新用户扫码绑定门店',
              path: 'storeQrcode',
              color: that.data.colorList[Math.floor(Math.random() * that.data.colorList.length)],
              icon: 'shop',
            }
          ]
          that.setData({
            elements: elements
          })
        }
        that.getStoreActivityList();
      } else {
        that.setData({ loading: false });
        wx.showToast({
          title: '门店信息获取失败',
          icon: 'none',
          duration: 2000
        })
        wx.navigateBack({
          delta: 1
        })
      }
    }).catch(() => {
      that.setData({ loading: false });
    })
  },

  // 2、门店活动清单
  getStoreActivityList() {
    let that = this;
    let odata = {
      phone: that.store.data.userInfo.phone,
    }
    mrzzapi.store.getStoreActivityList(odata).then(res => {
      if (res.code == 200) {
        if (res.msg == '请求成功') {
          if (res.data.total > 0) {
            let elements = that.data.elements
            // 重置elements，排除门店二维码
            if (elements.length == 1 && elements[0].path != 'storeQrcode') {
              elements = []
            }
            let list = res.data.list
            list.forEach(item => {
              elements.push({
                title: item.type == '1' ? '扫码领礼' : item.type == '2' ? '扫码抽奖' : item.type == '3' ? '国庆活动' : item.type == '4' ? '百货24年双十一' : item.type == '5' ? '美白季' : '大中小促新会抽奖',
                name: item.title,
                path: item.id,
                color: that.data.colorList[Math.floor(Math.random() * that.data.colorList.length)],
                icon: item.type == '1' ? 'goods' : item.type == '2' ? 'present' : 'goods',
              })
            })
            that._activityList = list;
            that.setData({
              elements: elements,
            })
          }
        } else {
          app.myShowToast(res.msg)
        }
        that.setData({ loading: false });
      } else {
        that.setData({ loading: false });
        app.backToPage()
      }
    }).catch(() => {
      that.setData({ loading: false });
    })
  },

  // 3、生成带参二维码
  goNav(e) {
    let that = this;
    let link = e.currentTarget.dataset.link;
    if (link == 'storeQrcode') {
      // 直接展示门店二维码
      that.setData({
        currentQrcode: that.data.storeQrcode,
        showQrCode: true,
        qrLoading: false
      })
    } else {
      that.setData({
          showQrCode: true,
          qrLoading: true,
          currentQrcode: ''
      });
      let activityObj = {};
      // 从activityList中匹配id = link的元素
      (that._activityList || []).forEach(item => {
        if (item.id == link) {
          activityObj = item;
        }
      })
      // 扫码领奖活动
      if (activityObj.type == '1') {
        // activityObj.id + uuid生成scene参数，跳转到对应活动页面
        let sceneId = activityObj.id + '_' + util.uuid(19, 62);
        that.creatQrScene(21, 'packagePerson/pages/activity/dzcj', sceneId);
      }
      // 跳转抽奖活动
      if (activityObj.type == '2') {
        that.creatQrScene(22, 'packagePerson/pages/activity/surpriseLo', activityObj.id);
      }
      // 跳转24年国庆活动
      if (activityObj.type == '3') {
        that.creatQrScene(28, 'packagePerson/pages/nationalday/index', that.store.data.userInfo.storeId);
      }
      // 跳转24年双十一活动
      if (activityObj.type == '4') {
        that.creatQrScene(29, 'packagePerson/pages/kaluli/index', that.store.data.userInfo.storeId);
      }
      // 跳转25年美白季活动
      if (activityObj.type == '5') {
        that.creatQrScene(53, 'saleAct/pages/bhembj/index', that.store.data.userInfo.storeId);
      }
      // 跳转25年9月百货大中小促专属引流活动 
      if (activityObj.type == '6') {
        that.creatQrScene(54, 'packagePerson/pages/activity/sweepCodeLottery', that.store.data.userInfo.storeId);
      }
      // 未匹配到任何活动类型，关闭弹窗避免永久加载
      if (!['1','2','3','4','5','6'].includes(activityObj.type)) {
        that.setData({ showQrCode: false, qrLoading: false });
        app.myShowToast('未知活动类型');
      }
    }
  },

  // 4、生成scene短码
  creatQrScene(type, path, id) {
    let that = this;
    // remark使用 uuid

    
    let odata = {
      openid: that.store.data.openid,
      recordId: id,
      storeId: that.store.data.userInfo.storeId,
      type: type,
      // uuid
      remark: util.uuid(19, 62)
    };
    subapi.home.creatQrScene(odata).then(function (res) {
      if (res.err == 0) {
        if (res.data) {
          that.getQrcode(res.data.id, path);
        }
      } else {
        that.setData({ showQrCode: false, qrLoading: false });
        app.myShowToast(res.msg);
      }
    }).catch(() => {
      that.setData({ showQrCode: false, qrLoading: false });
    })
  },

  // 5、获取二维码Url
  getQrcode(scene, path) {
    let that = this;
    let odata = {
      path: path,
      scene: scene
    };
    subapi.home.createQrCode(odata).then(function (res) {
      let qr = res.data ? ('data:image/png;base64,' + res.data) : that.store.data.siteResources.qrcode;
      let _odata = {
        img: qr
      }
      mrzzapi.qr.uploadImg(_odata).then(function (result) {
        if (result.code == 200) {
          that.setData({
            qrLoading: false,
            currentQrcode: result.data
          })

          // 门店活动二维码上报
        } else {
          that.setData({ showQrCode: false, qrLoading: false });
          app.myShowToast('生成二维码失败，请联系客服');
        }
      }).catch(() => {
        that.setData({ showQrCode: false, qrLoading: false });
      })
    }).catch(() => {
      that.setData({ showQrCode: false, qrLoading: false });
    })
  },

  // 6、关闭二维码展示
  closeQrCode() {
    let that = this;
    that.setData({
      showQrCode: false,
      saveState: 'idle' // 重置按钮状态
    })
  },

  saveQrCode() {
    let that = this;
    if (that.data.saveState !== 'idle' || that.data.qrLoading || !that.data.currentQrcode) {
      return; // 防止重复点击或二维码未就绪
    }
    that.saveImgInner(that.data.currentQrcode)
  },

   async saveImgInner(imgsrc) {
    let that = this;
    console.log("保存图片", imgsrc);

    that.setData({ saveState: 'loading' });

    try {
      let path;

      // 判断是否为 Base64 格式
      if (imgsrc.startsWith('data:image')) {
        console.log("检测到 Base64 图片，开始转换...");
        // 是 Base64，则先转换为本地路径
        path = await base64ToPath(imgsrc);
        console.log("Base64 转换成功，本地路径:", path);
      } else {
        // 不是 Base64，可能是网络 URL 或本地路径
        console.log("非 Base64 图片，获取图片信息...");
        const res = await new Promise((resolve, reject) => {
          wx.getImageInfo({
            src: imgsrc,
            success: (res) => resolve(res),
            fail: (err) => reject(err)
          });
        });
        path = res.path;
        console.log("获取图片信息成功，路径:", path);
      }

      // 确保有 path 后，调用保存
      await new Promise((resolve, reject) => {
        wx.saveImageToPhotosAlbum({
          filePath: path,
          success: () => {
            that.setData({ saveState: 'success' });
            setTimeout(() => {
              that.setData({ saveState: 'idle' });
            }, 2000);
            resolve(); // Promise 成功
          },
          fail: (err) => {
            console.log("保存失败", err);
            that.setData({ saveState: 'error' });
            setTimeout(() => {
              that.setData({ saveState: 'idle' });
            }, 2000);
            // 可以在这里处理取消保存的情况
            if (err.errMsg.includes('cancel')) {
              that.myShowToast('已取消保存', 'none');
            } else {
              that.myShowToast('保存失败', 'none');
            }
            reject(err); // Promise 失败
          }
        });
      });

    } catch (error) {
      console.error("处理图片失败:", error);
      that.setData({ saveState: 'error' });
      setTimeout(() => {
        that.setData({ saveState: 'idle' });
      }, 2000);
      that.myShowToast('处理图片失败', 'none');
    }
  },

  // 示例 Toast 提示方法（根据你的实际实现调整）
  myShowToast(title, icon) {
    wx.showToast({
      title: title,
      icon: icon
    });
  }
})