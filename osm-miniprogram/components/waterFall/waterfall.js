import create from '../../utils/create'
import subapi from '../../api/subapi'

//获取应用实例
const app = getApp()

create.Component({
  use: [
    'screenHeight',
    'topLift',
    'bottomLift',
    'openid'
  ],

  externalClasses: ['my-class'],
  /**
   * 组件的属性列表
   */
  properties: {
    trackSearchType: {
      type: String,
      value: ''
    },
    keyWord: {
      type: String,
      value: ''
    },
    filterType: {
      type: String,
      value: ''
    },
    hasTab: {
      type: Boolean,
      value: false
    },
    typeChange: {
      type: Boolean,
      value: false
    },
    dataType: {
      type: String,
      value: '',
    },
    datas: {
      type: Array,
      value: [],
      observer: function (newval) {
        this.init()
      }
    },
    url: {
      type: String,
      value: '#',
    },
    partUpdate: {
      type: Boolean,
      value: false,
      observer: function () {
        this.partUpdate()
      }
    }
  },
  /**
   * 组件的初始数据
   */
  data: {
    leftList: [],
    rightList: [],
    link: '',
    oldType: '',
    oheight: '',
    praiseKey: true
  },

  lifetimes: {
    attached: function () {
      // 缓存列宽用于计算图片显示高度
      var winInfo = wx.getWindowInfo()
      this._colWidthPx = winInfo.windowWidth / 2 - 6  // van-row gutter=12, 每侧6px
      this._pxToRpx = 750 / winInfo.windowWidth
      this.setData({
        link: this.properties.url
      })
    },
  },
  attached: function () {
    var winInfo = wx.getWindowInfo()
    this._colWidthPx = winInfo.windowWidth / 2 - 6
    this._pxToRpx = 750 / winInfo.windowWidth
    this.setData({
      link: this.properties.url
    })
  },

  /**
   * 组件的方法列表
   */
  methods: {
    // 图片加载完成 — 计算实际显示高度，触发 CSS transition 展开+淡入
    onImgLoad(e) {
      var ds = e.currentTarget.dataset
      var imgW = e.detail.width
      var imgH = e.detail.height
      var basePath = ds.col + 'List[' + ds.pidx + '][' + ds.idx + ']'
      var u = {}
      u[basePath + '._loaded'] = true
      // 根据原图比例计算 widthFix 模式下的实际显示高度(rpx)
      if (imgW > 0 && this._colWidthPx) {
        var displayH = Math.round((this._colWidthPx / imgW) * imgH * this._pxToRpx)
        u[basePath + '._imgHeight'] = Math.min(displayH, 480)
      }
      this.setData(u)
    },

    init() {
      let that = this;
      let _datas = that.properties.datas;
      let leftArr = [];
      let rightArr = [];
      if (_datas.length > 0) {
        that.getHeight().then(res => {
          if(that.data.typeChange){
            res = 'left'
          }
          if (res == 'left') {
            for (let i = 0; i < _datas.length; i++) {
              if (i % 2 == 0) {
                leftArr.push(_datas[i])
              } else {
                rightArr.push(_datas[i])
              }
            }
          }
          if (res == 'right') {
            for (let i = 0; i < _datas.length; i++) {
              if (i % 2 == 0) {
                rightArr.push(_datas[i])
              } else {
                leftArr.push(_datas[i])
              }
            }
          }
          if (that.data.typeChange) {                                     //切换tab
            this.setData({
              ['leftList[0]']: leftArr,
              ['rightList[0]']: rightArr,
            })
          } else{                                                        //分页
            this.setData({
              ['leftList[' + that.data.leftList.length + ']']: leftArr,
              ['rightList[' + that.data.rightList.length + ']']: rightArr,
            })
          }
        })
      }else{
        that.setData({
          leftList: that.data.leftList && !that.data.typeChange ? that.data.leftList : [],
          rightList: that.data.rightList && !that.data.typeChange ? that.data.rightList : []
        })
      }
    },

    //比较两列高度
    getHeight() {
      return new Promise((resolve) => {
        var query = wx.createSelectorQuery().in(this);
        query.select('#left').boundingClientRect();
        query.select('#right').boundingClientRect();
        query.exec(function (rects) {
          var leftH = (rects[0] && rects[0].height) || 0;
          var rightH = (rects[1] && rects[1].height) || 0;
          resolve(leftH <= rightH ? 'left' : 'right');
        });
      })
    },

    //判断数组包含另一个数组
    isInclude(arr1, arr2){
      return arr1.every((item) => {
        return arr2.some((sub) => {
          return sub.id === item.id;
        });
      });
    },

    goDetial(e){
      console.log(e)
      let that = this;
      let _position_number = 0;
      let _content_title = '';
      let _key_word = that.data.keyWord;
      let _key_word_type = that.data.trackSearchType;
      let _filter_type = that.data.filterType;
      // _filter_type 0 全部  1 最新  2 官方  3 用户  4 话题
      if(_filter_type == '0'){
        _filter_type = '全部'
      }else if(_filter_type == '1'){
        _filter_type = '最新'
      }else if(_filter_type == '2'){
        _filter_type = '官方'
      }else if(_filter_type == '3'){
        _filter_type = '用户'
      }else if(_filter_type == '4'){
        _filter_type = '话题'
      }
      _content_title = e.currentTarget.dataset.title
      if(e.currentTarget.dataset.col == 'left'){
        _position_number = e.currentTarget.dataset.pidx *2 *10 + e.currentTarget.dataset.idx + 1
        // 转成字符串
        _position_number = _position_number.toString()
      }else{
        _position_number = e.currentTarget.dataset.pidx *2 *10 + (e.currentTarget.dataset.idx + 1) * 2
        _position_number = _position_number.toString()
      }
      // url="/{{link}}?id={{item.id}}&pidx={{pindex}}&idx={{index}}&col=left"
      wx.navigateTo({
        url: '/' + e.currentTarget.dataset.link + '?id=' + e.currentTarget.dataset.id  + '&pidx=' + e.currentTarget.dataset.pidx + '&idx=' + e.currentTarget.dataset.idx + '&col=' + that.data.col
      })
    },

    //点赞
    clickPraise(e){
      let that = this;
      let odata = {};
      if (app.showDialog('首页瀑布流')) { return };
      if (!that.data.praiseKey) { return };
      that.data.praiseKey = false;
      odata.userId = that.store.data.openid;
      odata.recordId = e.currentTarget.dataset.id;
      odata.status = e.currentTarget.dataset.status == 1 ? 2 : 1;
      odata.type = 1;
      subapi.home.setLike(odata).then(function (res) {
        if (res.err == 0) {
          if(e.currentTarget.dataset.col == 'left'){
            for(let i=0; i<that.data.leftList.length; i++){
              for (let j=0; j<that.data.leftList[i].length; j++){
                if (that.data.leftList[i][j].id == e.currentTarget.dataset.id){
                  that.setData({
                    ['leftList[' + i + '][' + j + '].praiseStatus']: e.currentTarget.dataset.status == 1 ? '2' : '1',
                    ['leftList[' + i + '][' + j + '].praise']: e.currentTarget.dataset.status == 1 ? that.data.leftList[i][j].praise - 1 : that.data.leftList[i][j].praise + 1
                  })
                }
              }
            }
          }
          if (e.currentTarget.dataset.col == 'right') {
            for (let i = 0; i < that.data.rightList.length; i++) {
              for (let j = 0; j < that.data.rightList[i].length; j++) {
                if (that.data.rightList[i][j].id == e.currentTarget.dataset.id) {
                  that.setData({
                    ['rightList[' + i + '][' + j + '].praiseStatus']: e.currentTarget.dataset.status == 1 ? '2' : '1',
                    ['rightList[' + i + '][' + j + '].praise']: e.currentTarget.dataset.status == 1 ? that.data.rightList[i][j].praise - 1 : that.data.rightList[i][j].praise + 1
                  })
                }
              }
            }
          }
        } else {
          app.myShowToast(res.msg);
        }
        that.data.praiseKey = true;
      })
    },
    //点赞状态更新
    partUpdate(){
      let that = this;
      if(JSON.stringify(app.globalData.nowRecord) != '{}'){
        let _pidx = app.globalData.nowRecord.pidx;
        let _idx = app.globalData.nowRecord.idx;
        let _status = app.globalData.nowRecord.status;
        if(app.globalData.nowRecord.col == 'left'){
          if (that.data.leftList.length > 0){
            that.setData({
              ['leftList[' + _pidx + '][' + _idx + '].praiseStatus']: app.globalData.nowRecord.status,
              ['leftList[' + _pidx + '][' + _idx + '].praise']: app.globalData.nowRecord.status == 1 ? that.data.leftList[_pidx][_idx].praise + 1 : that.data.leftList[_pidx][_idx].praise - 1
            })
          }
        }else{
          if (that.data.rightList.length > 0){
            that.setData({
              ['rightList[' + _pidx + '][' + _idx + '].praiseStatus']: app.globalData.nowRecord.status,
              ['rightList[' + _pidx + '][' + _idx + '].praise']: app.globalData.nowRecord.status == 1 ? that.data.rightList[_pidx][_idx].praise + 1 : that.data.rightList[_pidx][_idx].praise - 1
            })
          }
        }
      }
    },
  },
  ready() {
    this.setData({
      oheight: this.store.data.screenHeight - this.store.data.topLift - this.store.data.bottomLift - 140
    })
  },
})
