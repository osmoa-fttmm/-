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
};

const TYPECONFIG = {
  "1": {
    canApplyOrganization: ["storeRadio", "branchGroupTypeRadio", "headOfficeTypeRadio", "storeGroupTypeRadio", "cityTypeRadio", "cityGroupTypeRadio"],
    properties: ["sort_headquarters"],
    texts: ["sortHeadquartersText"],
    property: "sort_headquarters",
    text: "sortHeadquartersText"
  },
  "2": {
    canApplyOrganization: ["storeRadio", "branchGroupTypeRadio", "headOfficeTypeRadio", "storeGroupTypeRadio", "cityTypeRadio", "cityGroupTypeRadio"],
    properties: ["sort_headquarters", "sort_brand"],
    texts: ["sortHeadquartersText", "sortBrandText"],
    property: "sort_brand",
    text: "sortBrandText"
  },
  "3": {
    canApplyOrganization: ["storeRadio", "branchGroupTypeRadio", "headOfficeTypeRadio", "storeGroupTypeRadio", "cityTypeRadio", "cityGroupTypeRadio"],
    properties: ["sort_headquarters", "sort_brand", "sort_channel"],
    texts: ["sortHeadquartersText", "sortBrandText", "sortChannelText"],
    property: "sort_channel",
    text: "sortChannelText"
  },
  "10": {
    canApplyOrganization: ["storeRadio", "branchGroupTypeRadio", "headOfficeTypeRadio", "storeGroupTypeRadio", "cityTypeRadio", "cityGroupTypeRadio"],
    properties: ["sort_headquarters", "sort_brand", "sort_channel", "sort_sell_group"],
    texts: ["sortHeadquartersText", "sortBrandText", "sortChannelText", "sortSellGroupText"],
    property: "sort_sell_group",
    text: "sortSellGroupText"
  },
  "4": {
    canApplyOrganization: ["storeRadio", "branchGroupTypeRadio", "headOfficeTypeRadio", "storeGroupTypeRadio", "cityTypeRadio", "cityGroupTypeRadio"],
    properties: ["sort_headquarters", "sort_brand", "sort_channel", "sort_sell_group", "sort_region"],
    texts: ["sortHeadquartersText", "sortBrandText", "sortChannelText", "sortSellGroupText", "sortRegionText"],
    property: "sort_region",
    text: "sortRegionText"
  },
  "5": {
    canApplyOrganization: ["storeRadio", "branchGroupTypeRadio", "headOfficeTypeRadio", "storeGroupTypeRadio", "cityTypeRadio", "cityGroupTypeRadio"],
    properties: ["sort_headquarters", "sort_brand", "sort_channel", "sort_sell_group", "sort_region", "sort_province"],
    texts: ["sortHeadquartersText", "sortBrandText", "sortChannelText", "sortSellGroupText", "sortRegionText", "sortProvinceText"],
    property: "sort_province",
    text: "sortProvinceText"
  },
  "6": {
    canApplyOrganization: ["storeRadio", "branchGroupTypeRadio", "headOfficeTypeRadio", "storeGroupTypeRadio", "cityTypeRadio"],
    properties: ["sort_headquarters", "sort_brand", "sort_channel", "sort_sell_group", "sort_region", "sort_province", "sort_city_group"],
    texts: ["sortHeadquartersText", "sortBrandText", "sortChannelText", "sortSellGroupText", "sortRegionText", "sortProvinceText", "sortCityGroupText"],
    property: "sort_city_group",
    text: "sortCityGroupText"
  },
  "7": {
    canApplyOrganization: ["storeRadio", "branchGroupTypeRadio", "headOfficeTypeRadio", "storeGroupTypeRadio"],
    properties: ["sort_headquarters", "sort_brand", "sort_channel", "sort_sell_group", "sort_region", "sort_province", "sort_city_group", "sort_city"],
    texts: ["sortHeadquartersText", "sortBrandText", "sortChannelText", "sortSellGroupText", "sortRegionText", "sortProvinceText", "sortCityGroupText", "sortCityText"],
    property: "sort_city",
    text: "sortCityText"
  },
  "8": {
    canApplyOrganization: ["storeRadio", "branchGroupTypeRadio", "headOfficeTypeRadio"],
    properties: ["sort_headquarters", "sort_brand", "sort_channel", "sort_sell_group", "sort_region", "sort_province", "sort_city_group", "sort_city", "sort_store_group"],
    texts: ["sortHeadquartersText", "sortBrandText", "sortChannelText", "sortSellGroupText", "sortRegionText", "sortProvinceText", "sortCityGroupText", "sortCityText", "sortStoreGroupText"],
    property: "sort_store_group",
    text: "sortStoreGroupText"
  },
  "11": {
    canApplyOrganization: ["storeRadio", "branchGroupTypeRadio"],
    properties: ["sort_headquarters", "sort_brand", "sort_channel", "sort_sell_group", "sort_region", "sort_province", "sort_city_group", "sort_city", "sort_store_group", "sort_head_office"],
    texts: ["sortHeadquartersText", "sortBrandText", "sortChannelText", "sortSellGroupText", "sortRegionText", "sortProvinceText", "sortCityGroupText", "sortCityText", "sortStoreGroupText", "sortHeadOfficeText"],
    property: "sort_head_office",
    text: "sortHeadOfficeText"
  },
  "12": {
    canApplyOrganization: ["storeRadio"],
    properties: ["sort_headquarters", "sort_brand", "sort_channel", "sort_sell_group", "sort_region", "sort_province", "sort_city_group", "sort_city", "sort_store_group", "sort_head_office", "sort_branch_group"],
    texts: ["sortHeadquartersText", "sortBrandText", "sortChannelText", "sortSellGroupText", "sortRegionText", "sortProvinceText", "sortCityGroupText", "sortCityText", "sortStoreGroupText", "sortHeadOfficeText", "sortBranchGroupText"],
    property: "sort_branch_group",
    text: "sortBranchGroupText"
  },
};

const CAN_APPLY_ORGANIZATION = [
  { title: "门店/分店/专柜", name: "1", proty: 'storeRadio' },
  { title: "分店组", name: "2", proty: 'branchGroupTypeRadio' },
  { title: "总店", name: "3", proty: 'headOfficeTypeRadio' },
  { title: "门店组/代理商销售部", name: "4", proty: 'storeGroupTypeRadio' },
  { title: "城市", name: "5", proty: 'cityTypeRadio' },
  { title: "代理商", name: "6", proty: 'cityGroupTypeRadio' },
]

const SORT_FIELDS = {
  sort_headquarters: '请选择总部',
  sort_brand: '请选择品牌',
  sort_channel: '请选择渠道',
  sort_sell_group: '请选择战区/销售部',
  sort_region: '请选择大区',
  sort_province: '请选择省份',
  sort_city_group: '请选择代理商',
  sort_city: '请选择城市',
  sort_store_group: '请选择门店组',
  sort_head_office: '请选择总店',
  sort_branch_group: '请选择分店组',
  sortName: '请填写组织架构名称',
  storeName: '请填写门店名称',
  storeProvince: '请填写门店省份',
  storeCity: '请填写门店城市',
  storeArea: '请填写门店区县',
  storeAddress: '请填写门店地址',
};

create.Page(store, {

  /**
   * 页面的初始数据
   */
  data: {
    currentRole: {},
    storeName: '',                      // 门店名称
    storeProvince: '',                  // 门店省份
    storeCity: '',                      // 门店城市
    storeArea: '',                      // 门店区域
    storeAddress: '',                   // 门店地址
    storeContact: '',                   // 门店联系人
    storeContactPhone: '',              // 门店联系人电话
    sortName: '',                       // 组织架构名称
    storeTypeRadio: '1',               // 门店类型 1 分店/门店/专柜 2 分店组 3 总店 4 门店组 5 城市 6 代理商 
    sort_headquarters: '',                     // 总部
    sort_brand: '',                           // 品牌
    sort_channel: '',                         // 渠道
    sort_sell_group: '',                       // 战区/销售部
    sort_region: '',                          // 大区
    sort_province: '',                        // 省份
    sort_city_group: '',                       // 代理商
    sort_city: '',                            // 城市
    sort_store_group: '',                      // 门店组
    sort_head_office: '',                      // 总店
    sort_branch_group: '',                     // 分店组
    sortHeadquartersText: '',                     // 总部
    sortBrandText: '',                           // 品牌
    sortChannelText: '',                         // 渠道
    sortSellGroupText: '',                       // 战区/销售部
    sortRegionText: '',                          // 大区
    sortProvinceText: '',                        // 省份
    sortCityGroupText: '',                       // 代理商
    sortCityText: '',                            // 城市
    sortStoreGroupText: '',                      // 门店组
    sortHeadOfficeText: '',                      // 总店
    sortBranchGroupText: '',                     // 分店组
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
    columnsCityGroup: [],             // 代理商
    columnsCity: [],                  // 城市
    columnsStoreGroup: [],            // 门店组
    columnsHeadOffice: [],            // 总部
    columnsBranchGroup: [],           // 分店组
    columns: [],
    currentType: '1',
    currentSort: '',
    currentSortText: '',
    showPopup: false,
    sortRadio: '',
    userCurrentSortType: '',
    userCurrentSortInfo: '',
    canApplyOrganization: [],
    isD: false,
    dRelationNumber: 0,
    dRelationList: [],
  },

  submit() {
    let that = this
    let storeTypeRadio = that.data.storeTypeRadio
    if (storeTypeRadio == '1') {
      // 门店新增流程
      let odata = {}
      odata.name = that.data.storeName
      odata.province = that.data.storeProvince
      odata.city = that.data.storeCity
      odata.area = that.data.storeArea
      odata.address = that.data.storeAddress
      odata.linkman = that.data.storeContact
      odata.telephone = that.data.storeContactPhone
      odata.sort_headquarters = that.data.sort_headquarters
      odata.sort_brand = that.data.sort_brand
      odata.sort_channel = that.data.sort_channel
      odata.sort_sell_group = that.data.sort_sell_group
      odata.sort_region = that.data.sort_region
      odata.sort_province = that.data.sort_province
      odata.sort_city_group = that.data.sort_city_group
      odata.sort_city = that.data.sort_city
      odata.sort_store_group = that.data.sort_store_group
      odata.sort_head_office = that.data.sort_head_office
      odata.sort_branch_group = that.data.sort_branch_group
      odata.phone = that.store.data.userInfo.phone
      if(that.data.currentRole.role_id == 'D5'){
        odata.sub_sort_id = that.data.sort_city_group
      }
      // console.log(odata)
      that.addNewStore(odata)
    } else {
      // 组织架构新增流程
      let odata = {}
      if (storeTypeRadio == "2") {
        // 分店组 
        odata.sortName = that.data.sortName
        odata.sortType = "12"
        odata.parentId = that.data.sort_head_office
      } else if (storeTypeRadio == "3") {
        // 总店
        odata.sortName = that.data.sortName
        odata.sortType = "11"
        odata.parentId = that.data.sort_store_group
      } else if (storeTypeRadio == "4") {
        // 门店组
        odata.sortName = that.data.sortName
        odata.sortType = "8"
        odata.parentId = that.data.sort_city
      } else if (storeTypeRadio == "5") {
        // 城市
        odata.sortName = that.data.sortName
        odata.sortType = "7"
        odata.parentId = that.data.sort_city_group
      } else if (storeTypeRadio == "6") {
        // 代理商
        odata.sortName = that.data.sortName
        odata.sortType = "6"
        odata.parentId = that.data.sort_province
      }
      odata.phone = that.store.data.userInfo.phone
      if(that.data.currentRole.role_id == 'D5'){
        odata.sub_sort_id = that.data.sort_city_group
      }
      // console.log(odata)
      that.addNewSort(odata)
    }
  },
  // 新增门店
  addNewStore(odata) {
    let that = this
    // console.log(odata)
    mrzzapi.fans.addNewStore(odata).then(res => {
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
        return
      } else {
        wx.showToast({
          title: '新增失败',
          icon: 'error',
          duration: 2000
        })
      }
    })
  },

  // 新增组织架构
  addNewSort(odata) {
    mrzzapi.fans.addNewSort(odata).then(res => {
      if (res.code == 200) {
        // 新增成功
        wx.showToast({
          title: '新增成功',
          icon: 'success',
          duration: 2000
        })
        wx.navigateTo({
          url: '/packagePerson/pages/ma/index',
        })
        return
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
  onChangeStoreName(event) {
    let that = this
    that.setData({
      storeName: event.detail
    })
  },

  // 门店省份
  onChangeStoreProvince(event) {
    let that = this
    that.setData({
      storeProvince: event.detail
    })
  },

  // 门店城市
  onChangeStoreCity(event) {
    let that = this
    that.setData({
      storeCity: event.detail
    })
  },

  // 门店区域
  onChangeStoreArea(event) {
    let that = this
    that.setData({
      storeArea: event.detail
    })
  },

  // 门店地址
  onChangeStoreAddress(event) {
    let that = this
    that.setData({
      storeAddress: event.detail
    })
  },

  // 门店联系人
  onChangeStoreContact(event) {
    let that = this
    that.setData({
      storeContact: event.detail
    })
  },

  // 门店联系人电话
  onChangeStoreContactPhone(event) {
    let that = this
    that.setData({
      storeContactPhone: event.detail
    })
  },

  // 组织架构名称
  onChangeSortName(event) {
    let that = this
    that.setData({
      sortName: event.detail
    })
  },

  next() {
    const active = this.data.active;
    if (active === 1) {
      if (!this.validateActiveOne()) {
        return;
      }
    } else if (active === 2) {
      if (!this.validateActiveTwo()) {
        return;
      }
    } else if (active === 3) {
      app.myShowToast('无下一步', 'error');
      return;
    }
    this.setData({
      active: active + 1
    });
  },

  validateActiveOne() {
    const requiredFields = [
      'sort_headquarters', 'sort_brand', 'sort_channel',
      'sort_sell_group', 'sort_region', 'sort_province'
    ];
    const extraFieldsByStoreType = {
      '1': ['sort_city_group', 'sort_city', 'sort_store_group', 'sort_head_office', 'sort_branch_group'],
      '2': ['sort_city_group', 'sort_city', 'sort_store_group', 'sort_head_office'],
      '3': ['sort_city_group', 'sort_city', 'sort_store_group'],
      '4': ['sort_city_group', 'sort_city'],
      '5': ['sort_city_group']
    };

    // 验证必填字段  
    if (!this.validateFields(requiredFields, this.data, SORT_FIELDS)) {
      return false;
    }
    // 校验组织架构是否填写完整  
    const storeTypeRadio = this.data.storeTypeRadio;
    if (extraFieldsByStoreType.hasOwnProperty(storeTypeRadio)) {
      const extraFields = extraFieldsByStoreType[storeTypeRadio];
      return this.validateFields(extraFields, this.data, SORT_FIELDS);
    }
    return true;
  },

  validateActiveTwo() {
    const storeTypeRadio = this.data.storeTypeRadio;
    const requiredFields = storeTypeRadio !== '1'
      ? ['sortName']
      : ['storeName', 'storeProvince', 'storeCity', 'storeArea', 'storeAddress'];
    return this.validateFields(requiredFields, this.data, SORT_FIELDS);
  },

  validateFields(fields, data, errorMessageMap) {
    for (const field of fields) {
      if (data[field] === '') {
        app.myShowToast(errorMessageMap[field], 'error');
        return false; // 返回 false 表示验证失败  
      }
    }
    return true; // 所有字段都通过验证  
  },

  previous() {
    const active = this.data.active;
    if (active === 0) {
      app.myShowToast('无上一步', 'error');
      return
    }
    this.setData({
      active: active - 1
    })
  },

  // 前往指定步骤
  goStep(active) {
    this.setData({
      active: active
    })
  },

  // 选择申请类型
  pickApplyType(event) {
    const name = event.currentTarget.dataset.name
    this.setData({
      storeTypeRadio: name
    })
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
      odata.sortId = that.data.sort_headquarters
    } else if (type == "3") {
      odata.sortId = that.data.sort_brand
    } else if (type == "10") {
      odata.sortId = that.data.sort_channel
    } else if (type == "4") {
      odata.sortId = that.data.sort_sell_group
    } else if (type == "5") {

      odata.sortId = that.data.sort_region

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
      odata.sortId = that.data.sort_province
    } else if (type == "7") {
      odata.sortId = that.data.sort_city_group
    } else if (type == "8") {
      odata.sortId = that.data.sort_city
    } else if (type == "11") {
      odata.sortId = that.data.sort_store_group
    } else if (type == "12") {
      odata.sortId = that.data.sort_head_office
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
    let roleId = that.data.currentRole.role_id;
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

  // 选择组织架构
  onClickSort(event) {
    let that = this
    let id = event.currentTarget.dataset.id
    let text = event.currentTarget.dataset.text
    that.setData({
      currentSort: id,
      currentSortText: text
    })
    // console.log(event)
    that.saveSort()
  },

  saveSort() {
    let that = this;
    const type = that.data.currentType;
    const config = TYPECONFIG[type];
    if (config) {
      const data = {
        [config.property]: that.data.currentSort,
        [config.text]: that.data.currentSortText,
        showPopup: false,
      };

      // 如果currentSort与currentSortText和当前选择的type对应的[config.property].value和[config.text].value不一致，需要清空后面的数据
      if (that.data[config.property] !== that.data.currentSort || that.data[config.text] !== that.data.currentSortText) {
        // console.log('清空后面的数据');
        // console.log(that.data[config.property]);
        if (type === "11") {
          data.sort_branch_group = "";
          data.sortBranchGroupText = "";
        } else if (type === "8") {
          data.sort_branch_group = "";
          data.sortBranchGroupText = ""; 
          data.sort_head_office = "";
          data.sortHeadOfficeText = "";
        } else if (type === "7") {
          data.sort_branch_group = "";
          data.sortBranchGroupText = ""; 
          data.sort_head_office = "";
          data.sortHeadOfficeText = "";
          data.sort_store_group = "";
          data.sortStoreGroupText = "";
        } else if (type === "6") {
          data.sort_branch_group = "";
          data.sortBranchGroupText = ""; 
          data.sort_head_office = "";
          data.sortHeadOfficeText = "";
          data.sort_store_group = "";
          data.sortStoreGroupText = "";
          data.sort_city = "";
          data.sortCityText = "";
        } else if (type === "5") {
          data.sort_branch_group = "";
          data.sortBranchGroupText = ""; 
          data.sort_head_office = "";
          data.sortHeadOfficeText = "";
          data.sort_store_group = "";
          data.sortStoreGroupText = "";
          data.sort_city = "";
          data.sortCityText = "";
          data.sort_city_group = "";
          data.sortCityGroupText = "";
        } else if (type === "4") {
          data.sort_branch_group = "";
          data.sortBranchGroupText = ""; 
          data.sort_head_office = "";
          data.sortHeadOfficeText = "";
          data.sort_store_group = "";
          data.sortStoreGroupText = "";
          data.sort_city = "";
          data.sortCityText = "";
          data.sort_city_group = "";
          data.sortCityGroupText = "";
          data.sort_province = "";
          data.sortProvinceText = "";
        } else if (type === "10") {
          data.sort_branch_group = "";
          data.sortBranchGroupText = ""; 
          data.sort_head_office = "";
          data.sortHeadOfficeText = "";
          data.sort_store_group = "";
          data.sortStoreGroupText = "";
          data.sort_city = "";
          data.sortCityText = "";
          data.sort_city_group = "";
          data.sortCityGroupText = "";
          data.sort_province = "";
          data.sortProvinceText = "";
          data.sort_region = "";
          data.sortRegionText = "";
        } else if (type === "3") {
          data.sort_branch_group = "";
          data.sortBranchGroupText = ""; 
          data.sort_head_office = "";
          data.sortHeadOfficeText = "";
          data.sort_store_group = "";
          data.sortStoreGroupText = "";
          data.sort_city = "";
          data.sortCityText = "";
          data.sort_city_group = "";
          data.sortCityGroupText = "";
          data.sort_province = "";
          data.sortProvinceText = "";
          data.sort_region = "";
          data.sortRegionText = "";
          data.sort_sell_group = "";
          data.sortSellGroupText = "";
        } else if (type === "2") {
          data.sort_branch_group = "";
          data.sortBranchGroupText = ""; 
          data.sort_head_office = "";
          data.sortHeadOfficeText = "";
          data.sort_store_group = "";
          data.sortStoreGroupText = "";
          data.sort_city = "";
          data.sortCityText = "";
          data.sort_city_group = "";
          data.sortCityGroupText = "";
          data.sort_province = "";
          data.sortProvinceText = "";
          data.sort_region = "";
          data.sortRegionText = "";
          data.sort_sell_group = "";
          data.sortSellGroupText = "";
          data.sort_channel = "";
          data.sortChannelText = "";
        }
      }
      // console.log(data)
      that.setData(data);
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
        // 如果userCurrentSortType='5'
        // 获取userCurrentSortInfo.userrole_id关联的agent的subSortName赋值给res.data.sortInfo.sortCityGroupText、subSortId赋值给sort_city_group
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
      }
    })
  },

  // 获取用户全部关联角色信息（管理侧）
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
            that.setData({
              currentRole: res.data.defaultRoleSortInfo
            })
            that.getHeadquarters()
            that.getUserSort()
          } else {
            that.goBack()
          }
        } else {
          that.goBack()
        }
      })
    }
  },

  // 自动赋值当前的组织架构
  autoSetSort(type, sortInfo) {
    let that = this
    const CAN_APPLY_ORGANIZATION = [
      { title: "门店/分店/专柜", name: "1", proty: 'storeRadio' },
      { title: "分店组", name: "2", proty: 'branchGroupTypeRadio' },
      { title: "总店", name: "3", proty: 'headOfficeTypeRadio' },
      { title: "门店组/代理商销售部", name: "4", proty: 'storeGroupTypeRadio' },
      { title: "城市", name: "5", proty: 'cityTypeRadio' },
      { title: "代理商", name: "6", proty: 'cityGroupTypeRadio' },
    ]
    if (type in TYPECONFIG) {
      let typeObj = TYPECONFIG[type];
      if (that.data.isD && that.data.dRelationNumber == 1) {
        // typeObj
        // properties 加上sort_city_group
        // texts 加上sortCityGroupText
        typeObj.properties.push("sort_city_group")
        typeObj.texts.push("sortCityGroupText")

      }
      // if that.data.currentRole.role_id = D5 去除typeObj中的cityGroupTypeRadio
      if (that.data.currentRole.role_id == "D5") {
        typeObj.canApplyOrganization = typeObj.canApplyOrganization.filter(item => item != "cityGroupTypeRadio")
      }

      const config = typeObj;
      const properties = config.properties.reduce((obj, prop) => {
        obj[prop] = sortInfo[`${prop}`];
        return obj;
      }, {});
      const texts = config.texts.reduce((obj, text) => {
        obj[text] = sortInfo[`${text}`];
        return obj;
      }, {});
      // 循环遍历可以申请的组织架构，按照顺序排列
      let canApplyOrganization = []
      for (let i = 0; i < CAN_APPLY_ORGANIZATION.length; i++) {
        const element = CAN_APPLY_ORGANIZATION[i];
        // 如果element.proty 在 config.canApplyOrganization中，那么就可以申请
        if (config.canApplyOrganization.indexOf(element.proty) != -1) {
          canApplyOrganization.push(element)
        }
      }

      // canApplyOrganization 逆序 数组最后一个变第一个
      canApplyOrganization = canApplyOrganization.reverse()

      // if currentRole.role_id = D5 去除数组中的cityGroupTypeRadio
      if (that.data.currentRole.role_id == "D5") {
        canApplyOrganization = canApplyOrganization.filter(item => item.proty != "cityGroupTypeRadio")
      }
      that.setData({
        canApplyOrganization: canApplyOrganization,
        ...properties,
        ...texts,
      });
    }
  },

  // 取消申请
  cancelApply() {
    wx.navigateTo({
      url: '/packagePerson/pages/ma/index',
    })
  },


  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {
    let that = this
    app.checkLogin(function () {
      that.getFansRoleByPhone()
    })
  },

})