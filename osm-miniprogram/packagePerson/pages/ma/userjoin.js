import create from '../../../utils/create'
import store from '../../../store/index'
import mrzzapi from '../../../apimrzz/mrzzapi'

const app = getApp()
const ROLES = {
  PLUS: 'PLUS',
  S: 'S',
  A: 'A',
  B: 'B',
  C: 'C',
  D: 'D',
  E: 'E',
  F: 'F',
  G: 'G',
  H: 'H',
  I: 'I',
};

const TYPE_RESTRICTIONS = {
  [ROLES.PLUS]: [1],
  [ROLES.S]: [1, 2],
  [ROLES.A]: [1, 2, 3],
  [ROLES.B]: [1, 2, 3, 10],
  [ROLES.C]: [1, 2, 3, 10, 4],
  [ROLES.D]: [1, 2, 3, 10, 4, 5],
  [ROLES.E]: [1, 2, 3, 10, 4, 5, 6],
  [ROLES.F]: [1, 2, 3, 10, 4, 5, 6, 7],
  [ROLES.G]: [8, 1, 2, 3, 10, 4, 5, 6, 7],
  [ROLES.H]: [8, 11, 1, 2, 3, 10, 4, 5, 6, 7],
  [ROLES.I]: [12, 8, 11, 1, 2, 3, 10, 4, 5, 6, 7],
  [ROLES.J]: [9,12, 8, 11, 1, 2, 3, 10, 4, 5, 6, 7],
};

const TYPECONFIG = {
  "1": {
    properties: ["headquarters"],
    texts: ["headquartersText"],
    property: "headquarters",
    text: "headquartersText"
  },
  "2": {
    properties: ["headquarters", "brand"],
    texts: ["headquartersText", "brandText"],
    property: "brand",
    text: "brandText"
  },
  "3": {
    properties: ["headquarters", "brand", "channel"],
    texts: ["headquartersText", "brandText", "channelText"],
    property: "channel",
    text: "channelText"
  },
  "10": {
    properties: ["headquarters", "brand", "channel", "sellGroup"],
    texts: ["headquartersText", "brandText", "channelText", "sellGroupText"],
    property: "sellGroup",
    text: "sellGroupText"
  },
  "4": {
    properties: ["headquarters", "brand", "channel", "sellGroup", "region"],
    texts: ["headquartersText", "brandText", "channelText", "sellGroupText", "regionText"],
    property: "region",
    text: "regionText"
  },
  "5": {
    properties: ["headquarters", "brand", "channel", "sellGroup", "region", "province"],
    texts: ["headquartersText", "brandText", "channelText", "sellGroupText", "regionText", "provinceText"],
    property: "province",
    text: "provinceText"
  },
  "6": {
    properties: ["headquarters", "brand", "channel", "sellGroup", "region", "province", "cityGroup"],
    texts: ["headquartersText", "brandText", "channelText", "sellGroupText", "regionText", "provinceText", "cityGroupText"],
    property: "cityGroup",
    text: "cityGroupText"
  },
  "7": {
    properties: ["headquarters", "brand", "channel", "sellGroup", "region", "province", "cityGroup", "city"],
    texts: ["headquartersText", "brandText", "channelText", "sellGroupText", "regionText", "provinceText", "cityGroupText", "cityText"],
    property: "city",
    text: "cityText"
  },
  "8": {
    properties: ["headquarters", "brand", "channel", "sellGroup", "region", "province", "cityGroup", "city", "storeGroup"],
    texts: ["headquartersText", "brandText", "channelText", "sellGroupText", "regionText", "provinceText", "cityGroupText", "cityText", "storeGroupText"],
    property: "storeGroup",
    text: "storeGroupText"
  },
  "11": {
    properties: ["headquarters", "brand", "channel", "sellGroup", "region", "province", "cityGroup", "city", "storeGroup", "headOffice"],
    texts: ["headquartersText", "brandText", "channelText", "sellGroupText", "regionText", "provinceText", "cityGroupText", "cityText", "storeGroupText", "headOfficeText"],
    property: "headOffice",
    text: "headOfficeText"
  },
  "12": {
    properties: ["headquarters", "brand", "channel", "sellGroup", "region", "province", "cityGroup", "city", "storeGroup", "headOffice", "branchGroup"],
    texts: ["headquartersText", "brandText", "channelText", "sellGroupText", "regionText", "provinceText", "cityGroupText", "cityText", "storeGroupText", "headOfficeText", "branchGroupText"],
    property: "branchGroup",
    text: "branchGroupText"
  },
  "9": {
    properties: ["headquarters", "brand", "channel", "sellGroup", "region", "province", "cityGroup", "city", "storeGroup", "headOffice", "branchGroup","store"],
    texts: ["headquartersText", "brandText", "channelText", "sellGroupText", "regionText", "provinceText", "cityGroupText", "cityText", "storeGroupText", "headOfficeText", "branchGroupText","storeText"],
    property: "store",
    text: "storeText"
  },
};


const SORT_FIELDS = {
  headquarters: '请选择总部',
  brand: '请选择品牌',
  channel: '请选择渠道',
  sellGroup: '请选择战区/销售部',
  region: '请选择大区',
  province: '请选择省份',
  cityGroup: '请选择代理商',
  city: '请选择城市',
  storeGroup: '请选择门店组',
  headOffice: '请选择总店',
  branchGroup: '请选择分店组',
  store: '请选择分店/门店',

};
create.Page(store, {

  /**
   * 页面的初始数据
   */
  data: {
    userName: '',                      // 用户名
    userPhone: '',                  // 用户手机号
    defaultRoleSortInfo: {},             // 默认角色信息
    pickApplyTypeList: [
      {
        index: 1,
        label: '店铺人员'
      }
    ],                // 可申请人员类型
    headquarters: '',                     // 总部
    brand: '',                           // 品牌
    channel: '',                         // 渠道
    sellGroup: '',                       // 战区/销售部
    region: '',                          // 大区
    province: '',                        // 省份
    cityGroup: '',                       // 城市组
    city: '',                            // 城市
    storeGroup: '',                      // 门店组
    headOffice: '',                      // 总店
    branchGroup: '',                     // 分店组
    store: '',                     // 门店
    headquartersText: '',                     // 总部
    brandText: '',                           // 品牌
    channelText: '',                         // 渠道
    sellGroupText: '',                       // 战区/销售部
    regionText: '',                          // 大区
    provinceText: '',                        // 省份
    cityGroupText: '',                       // 城市组
    cityText: '',                            // 城市
    storeGroupText: '',                      // 门店组
    headOfficeText: '',                      // 总部
    branchGroupText: '',                     // 分店组
    storeText: '',                     // 门店
    steps: [
      {
        text: '第一步',
        desc: '选择申请类型',
      },
      {
        text: '第二步',
        desc: '选择组织架构',
      },
      {
        text: '第三步',
        desc: '填写申请信息',
      },
      {
        text: '第三步',
        desc: '提交申请',
      },
    ],
    active: 0,
    columnsHeadquarters: [],
    columnsBrand: [],                 // 品牌
    columnsChannel: [],               // 渠道
    columnsSellGroup: [],             // 战区/销售部
    columnsRegion: [],                // 大区
    columnsProvince: [],              // 省份
    columnsCityGroup: [],             // 城市组
    columnsCity: [],                  // 城市
    columnsStoreGroup: [],            // 门店组
    columnsHeadOffice: [],            // 总部
    columnsBranchGroup: [],           // 分店组
    columnsStore: [],                  // 门店
    columns: [],
    currentType: '1',
    currentSort: '',
    currentSortText: '',
    showPopup: false,
    sortRadio: '',
    userTypeRadio: '',               // 门店类型 1 店铺人员 2 代理商人员 3 品牌职能人员
    sortColumns: [],                 // 可选角色层级列表
    roleColumns: [],                 // 可选角色类型列表
    sortTypeText: '',                // 所选角色层级类型文字
    sortType: '',                    // 所选角色层级类型
    roleTypeText: '',                // 所选角色类型文字
    roleType: '',                    // 所选角色编码
    showSortPopup: false,            // 是否显示角色层级选择弹出层
    showRolePopup: false,            // 是否显示角色选择弹出层
    isD: false,                      // 是否是D角色
    dRelationNumber: 0,
    dRelationList: []
  },

  // 打开角色层级选择弹出层
  pickUserSort() {
    let that = this
    // 1 店铺人员 2 代理商人员 3 品牌职能人员
    let userTypeRadio = that.data.userTypeRadio

    let sortColumns = []
    let role_id = that.data.defaultRoleSortInfo.role_id
    if (userTypeRadio == '1') {
      // console.log('店铺人员')
      // console.log(role_id)
      // 店铺人员
      if (app.isX(role_id, 'J')) {
        sortColumns = [
          {
            sortType: '9',
            sortTypeText: '分店/门店/专柜'
          }
        ]
      } else if (app.isX(role_id, 'I')) {
        // 门店店长/导购
        sortColumns = [
          {
            sortType: '9',
            sortTypeText: '分店/门店/专柜'
          },
          {
            sortType: '12',
            sortTypeText: '分店组'
          }
        ]
      } else if (app.isX(role_id, 'H') || app.isX(role_id, 'G') || app.isX(role_id, 'F') || app.isX(role_id, 'E') || role_id == 'D5') {
        // 店铺人员
        sortColumns = [
          {
            sortType: '11',
            sortTypeText: '总店'
          },
          {
            sortType: '12',
            sortTypeText: '分店组'
          },
          {
            sortType: '9',
            sortTypeText: '分店/门店/专柜'
          }
        ]
      }else{
        sortColumns = [
          {
            sortType: '11',
            sortTypeText: '总店'
          },
          {
            sortType: '12',
            sortTypeText: '分店组'
          },
          {
            sortType: '9',
            sortTypeText: '分店/门店/专柜'
          }
        ]
      }
    } else if (userTypeRadio == '2') {
      if (app.isX(role_id, 'E') || app.isX(role_id, 'F') || app.isX(role_id, 'G') || role_id == 'D5') {
        // 代理商人员
        sortColumns = [
          {
            sortType: '8',
            sortTypeText: '代理商市场部'
          },
        ]
      } else {
        // 代理商人员
        sortColumns = [
          {
            sortType: '8',
            sortTypeText: '代理商市场部'
          },
          {
            sortType: '6',
            sortTypeText: '代理商'
          },
        ]
      }
    } else if (userTypeRadio == '3') {
      // 品牌职能人员
      sortColumns = [
        {
          sortType: '6',
          sortTypeText: '代理商'
        },
        {
          sortType: '7',
          sortTypeText: '城市'
        },
        {
          sortType: '8',
          sortTypeText: '门店组'
        }
      ]
    } else {
      wx.showToast({
        title: '请先选择用户类型',
        icon: 'error',
        duration: 2000
      })
      return
    }
    that.setData({
      showSortPopup: true,
      sortColumns: sortColumns
    })
  },

  // 关闭角色层级选择弹出层
  onCloseSortPopup() {
    let that = this
    that.setData({
      showSortPopup: false
    })
  },

  // 选择角色层级
  onClickUserSort(event) {
    let that = this
    let id = event.currentTarget.dataset.id
    let text = event.currentTarget.dataset.text
    let sortType = that.data.sortType
    if (id == sortType) {

      that.setData({
        sortType: id,
        sortTypeText: text,
      })
    } else {
      // 重置选择数据
      that.setData({
        sortType: id,
        sortTypeText: text,
        roleColumns: [],
        roleTypeText: '',
        roleType: '',
      })
    }
    that.onCloseSortPopup()
  },

  // 打开角色选择弹出层
  pickUserRole() {
    let that = this
    let sortType = that.data.sortType
    let userTypeRadio = that.data.userTypeRadio
    let role_id = that.data.defaultRoleSortInfo.role_id
    let roleColumns = []
    // 1 店铺人员 2 代理商人员 3 品牌职能人员
    if (sortType == '') {
      wx.showToast({
        title: '请先选择角色层级',
        icon: 'error',
        duration: 2000
      })
      return
    }
    if (userTypeRadio == '1') {
      // 店铺人员
      if (sortType == '11') {
        // 店铺人员 - 总店
        if (role_id == 'H1') {
          // 店铺人员 - 总店
          roleColumns = [
            {
              roleType: 'H11',
              roleTypeText: '总店店长'
            },
            {
              roleType: 'H12',
              roleTypeText: '总店职员'
            }
          ]
        } else if (role_id == 'H11' || role_id == 'H12') {
          // 店铺人员 - 分店/门店
          roleColumns = [
            {
              roleType: 'H12',
              roleTypeText: '总店职员'
            }
          ]
        }else{
          roleColumns = [
            {
              roleType: 'H1',
              roleTypeText: '总店老板'
            },
            {
              roleType: 'H11',
              roleTypeText: '总店店长'
            },
            {
              roleType: 'H12',
              roleTypeText: '总店职员'
            }
          ]
        }
      } else if (sortType == '12') {
        // 店铺人员 - 分店组
        if (role_id == 'I1') {
          // 店铺人员 - 分店组
          roleColumns = [
            {
              roleType: 'I11',
              roleTypeText: '分店组店长'
            },
            {
              roleType: 'I12',
              roleTypeText: '分店组职员'
            }
          ]
        } else if (role_id == 'I11' || role_id == 'I12') {
          // 店铺人员 - 分店/门店
          roleColumns = [
            {
              roleType: 'I12',
              roleTypeText: '分店组职员'
            }
          ]
        }else{
          roleColumns = [
            {
              roleType: 'I1',
              roleTypeText: '分店组老板'
            },
            {
              roleType: 'I11',
              roleTypeText: '分店组店长'
            },
            {
              roleType: 'I12',
              roleTypeText: '分店组职员'
            }
          ]
        }

      } else if (sortType == '9') {
        if (role_id == 'J1') {
          // 店铺人员 - 分店/门店
          roleColumns = [
            {
              roleType: 'J11',
              roleTypeText: '门店店长/专柜柜长'
            },
            {
              roleType: 'J12',
              roleTypeText: '门店店员/美容顾问/导购'
            }
          ]
        } else if (role_id == 'J11' || role_id == 'J12') {
          // 店铺人员 - 分店/门店
          roleColumns = [
            {
              roleType: 'J12',
              roleTypeText: '门店店员/美容顾问/导购'
            }
          ]
        }else{
          roleColumns = [
            {
              roleType: 'J1',
              roleTypeText: '门店老板'
            },
            {
              roleType: 'IJ11',
              roleTypeText: '门店店长/专柜柜长'
            },
            {
              roleType: 'J12',
              roleTypeText: '门店店员/美容顾问/导购'
            }
          ]
        }
      } else {
        wx.showToast({
          title: '暂无角色',
          icon: 'error',
          duration: 2000
        })
        return
      }
    } else if (userTypeRadio == '2') {
      if (sortType == '8' || sortType == '7' || sortType == '6' || role_id == 'D5') {
        // 代理商人员 - 门店组
        roleColumns = [
          {
            roleType: 'G4',
            roleTypeText: 'CS-代理商督导'
          }
        ]
      } else{
        // 代理商人员 - 城市组
        roleColumns = [
          {
            roleType: 'E3',
            roleTypeText: 'CS-代理商职员'
          },
          {
            roleType: 'G4',
            roleTypeText: 'CS-代理商督导'
          }
        ]
      }
    } else if (userTypeRadio == '3') {
      if (sortType == '8') {
        // 品牌职能人员 - 门店组
        roleColumns = [
          {
            roleType: 'G3',
            roleTypeText: 'CS-城市门店管理'
          }
        ]
      } else if (sortType == '7') {
        // 代理商人员 - 城市组
        roleColumns = [
          {
            roleType: 'F2',
            roleTypeText: 'CS-代城市经理/主管'
          }
        ]
      } else if (sortType == '6') {
        // 代理商人员 - 城市组
        roleColumns = [
          {
            roleType: 'E2',
            roleTypeText: 'CS-城市经理/主管'
          }
        ]
      }else{
        roleColumns = [
          {
            roleType: 'E2',
            roleTypeText: 'CS-城市经理/主管'
          },
          {
            roleType: 'G3',
            roleTypeText: 'CS-城市门店管理'
          },
          {
            roleType: 'F2',
            roleTypeText: 'CS-代城市经理/主管'
          }
        ]
      }
    } else {
      wx.showToast({
        title: '请先选择用户类型',
        icon: 'error',
        duration: 2000
      })
      return
    }
    that.setData({
      showRolePopup: true,
      roleColumns: roleColumns
    })
  },

  // 关闭角色选择弹出层
  onCloseRolePopup() {
    let that = this
    that.setData({
      showRolePopup: false
    })
  },

  // 选择角色
  onClickUserRole(event) {
    let that = this
    let id = event.currentTarget.dataset.id
    let text = event.currentTarget.dataset.text
    that.setData({
      roleType: id,
      roleTypeText: text
    })
    that.onCloseRolePopup()
  },

  submit() {
    let that = this
    // 需要补一个校验
    let sortType = that.data.sortType
    // 6 城市组 7 城市 8 门店组 9 门店 11 总店 12 分店组
    let odata = {}
    odata.name = that.data.userName
    odata.phone = that.data.userPhone
    if (sortType == '6') {
      odata.sort_id = that.data.cityGroup
    } else if (sortType == '7') {
      odata.sort_id = that.data.city
    } else if (sortType == '8') {
      odata.sort_id = that.data.storeGroup
    } else if (sortType == '9') {
      odata.sort_id = that.data.store
    } else if (sortType == '11') {
      odata.sort_id = that.data.headOffice
    } else if (sortType == '12') {
      odata.sort_id = that.data.branchGroup
    }
    odata.role_id = that.data.roleType
    odata.submitPhone = that.store.data.userInfo.phone
    odata.type = that.data.userTypeRadio
    if(that.data.defaultRoleSortInfo.role_id == 'D5'){
      odata.sub_sort_id = that.data.cityGroup
    }
    // console.log(odata)
    that.addNewUserStorerole(odata)


  },
  // 新增角色
  addNewUserStorerole(odata) {
    let that = this
    mrzzapi.fans.addNewUserStorerole(odata).then(res => {
      if (res.code == 200) {
        // 新增成功
        wx.showToast({
          title: '提交成功',
          icon: 'success',
          duration: 2000
        })
        wx.navigateTo({
          url: '/packagePerson/pages/ma/index',
        })
      } else {
        wx.showToast({
          title: '新增失败',
          icon: 'error',
          duration: 2000
        })
      }
    })
  },

  onClosePopup() {
    let that = this
    that.setData({
      showPopup: false
    })
  },

  // 门店名称
  onChangeUserName(event) {
    let that = this
    that.setData({
      userName: event.detail
    })
  },

  // 门店省份
  onChangeUserPhone(event) {
    let that = this
    that.setData({
      userPhone: event.detail
    })
  },


  next() {
    let that = this
    let active = that.data.active
    if (active == 0) {
      // 检查人员、层级、角色是否选择
      let userTypeRadio = that.data.userTypeRadio
      let sortType = that.data.sortType
      let roleType = that.data.roleType
      if (userTypeRadio == '') {
        wx.showToast({
          title: '请选择人员类型',
          icon: 'error',
          duration: 2000
        })
        return
      }
      if (sortType == '') {
        wx.showToast({
          title: '请选择层级',
          icon: 'error',
          duration: 2000
        })
        return
      }
      if (roleType == '') {
        wx.showToast({
          title: '请选择角色',
          icon: 'error',
          duration: 2000
        })
        return
      }
    }
    if (active == 2) {
      let userName = that.data.userName
      if (userName == '') {
        wx.showToast({
          title: '请填写用户姓名',
          icon: 'error',
          duration: 2000
        })
        return
      }
      let userPhone = that.data.userPhone
      if (userPhone == '') {
        wx.showToast({
          title: '请填写用户手机号',
          icon: 'error',
          duration: 2000
        })
        return
      }
    }
    if (active == 1) {
      // 校验组织架构是否填写完整
      let sortType = that.data.sortType
      let headquarters = that.data.headquarters
      let brand = that.data.brand
      let channel = that.data.channel
      let sellGroup = that.data.sellGroup
      let region = that.data.region
      let province = that.data.province
      if (headquarters == '') {
        wx.showToast({
          title: '请选择总部',
          icon: 'error',
          duration: 2000
        })
        return
      }
      if (brand == '') {
        wx.showToast({
          title: '请选择品牌',
          icon: 'error',
          duration: 2000
        })
        return
      }
      if (channel == '') {
        wx.showToast({
          title: '请选择渠道',
          icon: 'error',
          duration: 2000
        })
        return
      }
      if (sellGroup == '') {
        wx.showToast({
          title: '请选择战区/销售部',
          icon: 'error',
          duration: 2000
        })
        return
      }
      if (region == '') {
        wx.showToast({
          title: '请选择大区',
          icon: 'error',
          duration: 2000
        })
        return
      }
      if (province == '') {
        wx.showToast({
          title: '请选择省份',
          icon: 'error',
          duration: 2000
        })
        return
      }
    }
    if (active == 3) {
      wx.showToast({
        title: '无下一步',
        icon: 'error',
        duration: 2000
      })
      return
    }
    that.setData({
      active: active + 1
    })

  },

  previous() {
    let that = this
    let active = that.data.active
    if (active == 0) {
      wx.showToast({
        title: '无上一步',
        icon: 'error',
        duration: 2000
      })
      return
    }
    that.setData({
      active: active - 1
    })

  },

  // 前往指定步骤
  goStep(active) {
    let that = this
    that.setData({
      active: active
    })
  },

  // 选择申请类型
  pickApplyType(event) {
    let that = this
    let currentName = event.currentTarget.dataset.name
    // console.log(event)
    let name = that.data.userTypeRadio
    if (currentName == name) {

    } else {
      // 重置选择数据
      that.setData({
        userTypeRadio: currentName,
        sortColumns: [],
        roleColumns: [],
        sortTypeText: '',
        sortType: '',
        roleTypeText: '',
        roleType: ''
      })
    }

  },

  // 获取总部
  getHeadquarters() {
    let that = this
    mrzzapi.fans.getHeadquartersList().then(res => {
      if (res.code == 200) {

        that.setData({
          columns: res.data.data,
        })
      } else {
        wx.showToast({
          title: '获取失败',
          icon: 'none',
          image: '',
          duration: 1500,
          mask: false
        });
      }
    })
  },

  // 获得其他架构数据
  getOtherSort(type) {

    let that = this
    let odata = {}
    if (type == "2") {
      odata.sortId = that.data.headquarters
    } else if (type == "3") {
      odata.sortId = that.data.brand
    } else if (type == "10") {
      odata.sortId = that.data.channel
    } else if (type == "4") {
      odata.sortId = that.data.sellGroup
    } else if (type == "5") {
      odata.sortId = that.data.region
    } else if (type == "6") {
      if (that.data.isD && that.data.dRelationNumber > 1) {
        let columns = []
        for (let i = 0; i < that.data.dRelationList.length; i++) {
          columns.push(that.data.dRelationList[i].sub_sort_info)
        }
        that.setData({
          columns: columns
        })
        return
      }
      odata.sortId = that.data.province
    } else if (type == "7") {
      odata.sortId = that.data.cityGroup
    } else if (type == "8") {
      odata.sortId = that.data.city
    } else if (type == "11") {
      odata.sortId = that.data.storeGroup
    } else if (type == "12") {
      odata.sortId = that.data.headOffice
    }

    mrzzapi.fans.getUserListAndDeptInfoBySortId(odata).then(res => {
      if (res.code == 200) {

        that.setData({
          columns: res.data.childDeptInfo.list,
        })
      } else {
        wx.showToast({
          title: '获取失败',
          icon: 'none',
          image: '',
          duration: 1500,
          mask: false
        });
      }
    })
  },

  pickSort(event) {
    let that = this;
    // console.log(event)
    let type = event.currentTarget.dataset.type;
    let roleId = that.data.defaultRoleSortInfo.role_id;
    // roleId去除数字和-
    roleId = roleId.replace(/[^a-zA-Z]/g, '');
    if (that.data.isD && that.data.dRelationNumber == 0) {
      wx.showToast({
        title: '联系管理员绑定省份与代理商角色关联',
        icon: 'none',
        duration: 2000,
      });
      return;
    }
    if (TYPE_RESTRICTIONS[roleId] && TYPE_RESTRICTIONS[roleId].includes(parseInt(type))) {
      app.myShowToast('默认，无法选择');
      return;
    }
    if (roleId === ROLES.D && parseInt(type) === 6 && that.data.dRelationNumber === 1) {
      app.myShowToast('默认，无法选择');
      return;
    }
    that.setData({
      showPopup: true,
      currentType: type,
      columns: [],
      currentSort: '',
      currentSortText: ''
    })
    that.getOtherSort(type)
  },

  // 展示弹出层-门店数据
  pickStore(event) {
    let that = this
    if (app.isX(that.data.defaultRoleSortInfo.role_id, 'J')) {
      // 提示无法修改默认设置
      wx.showToast({
        title: '无法修改默认设置',
        icon: 'none',
        duration: 2000
      })
      return
    }
    let type = event.currentTarget.dataset.type
    if (that.data.branchGroupText == '') {
      wx.showToast({
        title: '请先选择分店组',
        icon: 'none',
        image: '',
        duration: 1500,
        mask: false
      });
      return
    }
    that.setData({
      showPopup: true,
      currentType: type,
      columns: [],
      currentSort: '',
      currentSortText: ''
    })
    that.getStoreList()
  },

  // 获得门店清单
  getStoreList() {
    let that = this
    let odata = {}
    odata.sort_branch_group = that.data.branchGroup
    mrzzapi.fans.getStoreListBySortBranchGroup(odata).then(res => {
      if (res.code == 200) {
        let columnsItem = {}
        let columns = []
        // 循环res.data.list,将id赋值给columnsItem.id  name赋值给columnsItem.sort_name
        for (let i = 0; i < res.data.list.length; i++) {
          columnsItem = {}
          columnsItem.id = res.data.list[i].id
          columnsItem.sort_name = res.data.list[i].name
          columns.push(columnsItem)
        }
        that.setData({
          columns: columns,
        })
      } else {
        wx.showToast({
          title: '获取失败',
          icon: 'none',
          image: '',
          duration: 1500,
          mask: false
        });
      }
    })
  },

  // 选择组织架构
  onClickSort(event) {
    let that = this
    let id = event.currentTarget.dataset.id
    let text = event.currentTarget.dataset.text
    that.setData({
      currentSort: id,
      currentSortText: text
    })
    console.log(that.data.currentSort)
    console.log(that.data.currentSortText)
    that.saveSort()

  },

  saveSort() {
    let that = this
    let type = that.data.currentType

    if (type == "1") {
      that.setData({
        headquarters: that.data.currentSort,
        headquartersText: that.data.currentSortText,
        showPopup: false
      })
    } else if (type == "2") {
      that.setData({
        brand: that.data.currentSort,
        brandText: that.data.currentSortText,
        showPopup: false
      })
    } else if (type == "3") {
      that.setData({
        channel: that.data.currentSort,
        channelText: that.data.currentSortText,
        showPopup: false
      })
    } else if (type == "10") {
      that.setData({
        sellGroupText: that.data.currentSortText,
        sellGroup: that.data.currentSort,
        showPopup: false
      })
    } else if (type == "4") {
      that.setData({
        regionText: that.data.currentSortText,
        region: that.data.currentSort,
        showPopup: false
      })
    } else if (type == "5") {
      that.setData({
        provinceText: that.data.currentSortText,
        province: that.data.currentSort,
        showPopup: false
      })
    } else if (type == "6") {
      that.setData({
        cityGroupText: that.data.currentSortText,
        cityGroup: that.data.currentSort,
        showPopup: false
      })
    } else if (type == "7") {
      that.setData({
        cityText: that.data.currentSortText,
        city: that.data.currentSort,
        showPopup: false
      })
    } else if (type == "8") {
      that.setData({
        storeGroupText: that.data.currentSortText,
        storeGroup: that.data.currentSort,
        showPopup: false
      })
    } else if (type == "11") {
      that.setData({
        headOfficeText: that.data.currentSortText,
        headOffice: that.data.currentSort,
        showPopup: false
      })
    } else if (type == "12") {
      that.setData({
        branchGroupText: that.data.currentSortText,
        branchGroup: that.data.currentSort,
        showPopup: false
      })
    } else if (type == "9") {
      that.setData({
        storeText: that.data.currentSortText,
        store: that.data.currentSort,
        showPopup: false
      })
    }
  },

  // 获得当前的默认角色
  getFansRoleByPhone() {
    let that = this
    let phone = that.store.data.userInfo.phone
    if (phone != null && phone != '') {
      let odata = {
        phone: that.store.data.userInfo.phone
      }
      mrzzapi.fans.getFansRoleByPhone(odata).then(res => {
        if (res.code == 200) {
          // 处理可申请的人员类型
          let roleType = res.data.defaultRoleSortInfo.role_id
          // roleType是英文+数字混合，去除数字，保留英文，获得层级类型
          let nodeType = roleType.replace(/\d+/g, "")
          // H、I、J 门店级别，只能申请门店人员
          if (nodeType == 'H' || nodeType == 'I' || nodeType == 'J') {
            that.setData({
              defaultRoleSortInfo: res.data.defaultRoleSortInfo
            })
          } else if (nodeType == 'E' || nodeType == 'F' || nodeType == 'G' || roleType == 'D5') {
            let pickApplyTypeList = [
              {
                index: 1,
                label: '店铺人员'
              },
              {
                index: 2,
                label: '代理商人员'
              }
            ]
            that.setData({
              defaultRoleSortInfo: res.data.defaultRoleSortInfo,
              pickApplyTypeList: pickApplyTypeList
            })
          } else {
            let pickApplyTypeList = [
              {
                index: 1,
                label: '店铺人员'
              },
              {
                index: 2,
                label: '代理商人员'
              },
              {
                index: 3,
                label: '品牌职能人员'
              }
            ]
            that.setData({
              defaultRoleSortInfo: res.data.defaultRoleSortInfo,
              pickApplyTypeList: pickApplyTypeList
            })
          }
          let eventInfo = {
            currentTarget: {
              dataset: {
                name: 1
              }
            }
          }
          that.pickApplyType(eventInfo)
          that.getUserSort()
          that.getHeadquarters()
        } else {
          that.goBack()
        }
      })
    }
  },


  // 获取当前用户的组织架构
  getUserSort() {
    let that = this
    let phone = that.store.data.userInfo.phone
    let odata = {
      phone: phone
    }
    // getUserSort
    mrzzapi.fans.getUserSort(odata).then(res => {
      if (res.code == 200) {
        that.setData({
          userCurrentSortType: res.data.type,
          userCurrentSortInfo: res.data.sortInfo,
        })
        if (res.data.type == '5') {
          let requestData = {
            user_storerole_id: res.data.sortInfo.userrole_id,
            sort_id: res.data.sortInfo.sort_province
          }
          mrzzapi.minimaOa.getAgentsList(requestData).then(result => {
            // console.log(result)
            if (result.code == 200) {
              that.setData({
                isD: true,
                dRelationNumber: result.data.total,
                dRelationList: result.data.list
              })
              let rs = res.data.sortInfo

              if (result.data.total == 1) {
                // 默认赋值
                rs.sortCityGroupText = result.data.list[0].sub_sort_name
                rs.sort_city_group = result.data.list[0].sub_sort_id
              }
              that.autoSetSort(res.data.type, rs)

            }
          })
        } else {
          that.autoSetSort(res.data.type, res.data.sortInfo)
        }
        that.autoSetSort(res.data.type, res.data.sortInfo)
      }
    })
  },

    // 自动赋值当前的组织架构
    autoSetSort(type, sortInfo) {

      // console.log('type为：')
      // console.log(type)
      // console.log('sortInfo为：')
      // console.log(sortInfo)
      let that = this
      sortInfo = that.formatterSortInfo(sortInfo)
      if (type in TYPECONFIG) {
        let typeObj = TYPECONFIG[type];
        console.log('typeObj为：')
        console.log(typeObj)
        if (that.data.isD && that.data.dRelationNumber == 1) {
          console.log('isD且dRelationNumber为1')
          // typeObj
          typeObj.properties.push("cityGroup")
          typeObj.texts.push("cityGroupText")
          console.log(typeObj)
        }
        const config = typeObj;
        const properties = config.properties.reduce((obj, prop) => {
          obj[prop] = sortInfo[`${prop}`] || '';
          return obj;
        }, {});
        const texts = config.texts.reduce((obj, text) => {
          obj[text] = sortInfo[`${text}`] || '';
          return obj;
        }, {});
        // console.log(properties)
        // console.log(texts)
        console.log(properties)
        console.log(texts)

        that.setData({
          ...properties,
          ...texts,
        });
      }
    },


   formatterSortInfo(sortInfo){
    let newSortInfo = {}
    newSortInfo.headquarters = sortInfo.sort_headquarters
    newSortInfo.headquartersText = sortInfo.sortHeadquartersText
    newSortInfo.brand = sortInfo.sort_brand
    newSortInfo.brandText = sortInfo.sortBrandText
    newSortInfo.channel = sortInfo.sort_channel
    newSortInfo.channelText = sortInfo.sortChannelText
    newSortInfo.sellGroup = sortInfo.sort_sell_group
    newSortInfo.sellGroupText = sortInfo.sortSellGroupText
    newSortInfo.region = sortInfo.sort_region
    newSortInfo.regionText = sortInfo.sortRegionText
    newSortInfo.province = sortInfo.sort_province
    newSortInfo.provinceText = sortInfo.sortProvinceText
    newSortInfo.cityGroup = sortInfo.sort_city_group
    newSortInfo.cityGroupText = sortInfo.sortCityGroupText
    newSortInfo.city = sortInfo.sort_city
    newSortInfo.cityText = sortInfo.sortCityText
    newSortInfo.storeGroup = sortInfo.sort_store_group
    newSortInfo.storeGroupText = sortInfo.sortStoreGroupText
    newSortInfo.headOffice = sortInfo.sort_head_office
    newSortInfo.headOfficeText = sortInfo.sortHeadOfficeText
    newSortInfo.branchGroup = sortInfo.sort_branch_group
    newSortInfo.branchGroupText = sortInfo.sortBranchGroupText
    newSortInfo.store = sortInfo.sort_store
    newSortInfo.storeText = sortInfo.sortStoreText
    return newSortInfo
   },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {
    let that = this
    app.checkLogin(function () {
      // 获得当前的默认角色
      that.getFansRoleByPhone()
    })
  },

})