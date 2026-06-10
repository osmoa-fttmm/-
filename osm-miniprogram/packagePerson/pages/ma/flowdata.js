import create from '../../../utils/create'
import store from '../../../store/index'
import mrzzapi from '../../../apimrzz/mrzzapi'

const app = getApp()

create.Page(store, {

  use: [
    'userInfo'
  ],

  /**
   * 页面的初始数据
   */
  data: {
    currentRole: {},
    isShowBackButton:false, // 是否显示返回上一级
    currentUserIsJ:false,   // 当前用户是否为门店级别
    list:[],
    currentSortName:'',
  },

  
  getFansRoleByPhone() {
    let that = this
    let phone = that.store.data.userInfo.phone
    if (phone != null && phone != '') {
      let odata = {
        phone: that.store.data.userInfo.phone
      }
      mrzzapi.fans.getFansRoleByPhone(odata).then(res => {
        if (res.code == 200) {
          let dataLength = res.data.total
          if (dataLength > 0) {
            let currentUserIsJ = false
            currentUserIsJ = app.isX(res.data.defaultRoleSortInfo.role_id,'J')

            that.setData({
                currentRole: res.data.defaultRoleSortInfo,
                currentUserIsJ:currentUserIsJ
              })
              if(currentUserIsJ){
                that.getStoreUsrList(res.data.defaultRoleSortInfo.sort_id)
              }
          } else {
            that.goBack()
          }
        } else {
          that.goBack()
        }
      })
    }
  },

  formatterStoreList(){
    let that = this
    let list = [
      {
        name:'',
        item:[
          {
            label1:'店老板',
            value1:'1',
            label2:'新增',
            value2:'1',
          },
          {
            label1:'店长',
            value1:'1',
            label2:'新增',
            value2:'1',
          },
          {
            label1:'导购',
            value1:'1',
            label2:'新增',
            value2:'1',
          }
        ]
      }
    ]
  },

  getStoreUsrList(sort_id){
    let that = this
    let odata = {
      id: sort_id
    }
    mrzzapi.fans.getStoreRoleList(odata).then(res => {
      if (res.code == 200) {
        if(res.data.total > 0){
          let userList = res.data.list;
          let NewUserList = [];
          userList.forEach(element => {
            let obj = {};
            if(element.enable != '1'){
              // 跳过循环
            }else{
              obj.isInMiniProgram = element.isInMiniProgram;
              obj.phone = element.phone;
              obj.name = element.name;
              obj.roleType = element.roleType;
              obj.isMine = element.isMine == that.store.data.userInfo.phone ? true : false;
              obj.headImage = element.headImage;
              obj.roleColor = element.roleColor;
              NewUserList.push(obj);
            }
          });
          that.setData({
            userList: NewUserList,
            totalNum: res.data.total
          })
        }
      }
    })
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onReady() {
    let that = this
    app.checkLogin(function () {
      that.getFansRoleByPhone();
    })
  },
})