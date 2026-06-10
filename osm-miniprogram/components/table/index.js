import create from '../../utils/create'

//获取应用实例
const app = getApp()

create.Component({
  use: [
    'userIdentity'
  ],
  externalClasses: ['th-custom','tr-custom','no-custom'],
  /**
   * 组件的属性列表
   */
  properties: {
    colums: {
      type: Array,
      value: [],
      observer: function(val){
        this.setData({
          thList: val
        })
      }
    },
    datas: {
      type: Array,
      value: [],
      observer: function(val){
        if(this.data.hasOpen && this.data.clickPage >= 0 && this.data.clickIndex >= 0){
          val[this.data.clickPage][this.data.clickIndex].handle = '关闭';
        }
        this.setData({
          tbodyList: val,
        })
      }
    },
    isLoaded: {
      type: Boolean,
      value: false,
      observer: function(val){
        this.setData({
          loaded: val,
        })
      }
    },
    isDetail: {
      type: Boolean,
      value: false,
      observer: function(val){
        this.setData({
          isDetailTable: val,
        })
      }
    }
  },

  /**
   * 组件的初始数据
   */
  data: {
    thList: [],         //表头
    tbodyList: [],      //数据
    loaded: false,
    clickPage: -1,      //当前点击展开项所在页
    clickIndex: -1,     //当前点击展开项下标
    childList: [],
    hasOpen: false,     //有展开项
    isDetailTable: false,  //明细表格
  },

  /**
   * 组件的方法列表
   */
  methods: {
    clickHandle(e){
      if(e.currentTarget.dataset.type == 'handle'){
        let _pindex = e.currentTarget.dataset.pindex;
        let _index = e.currentTarget.dataset.index;
        let _row = this.data.tbodyList[_pindex][_index];
        if(!_row.handle){return};
        if(_row.handle == '展开'){
          this.setAllOpen();
          this.setData({
            clickPage: _pindex,
            clickIndex: _index,
            hasOpen: true,
            ['tbodyList['+_pindex+']['+_index+'].handle']: '关闭',
            childList: _row.child
          })
        }else if(_row.handle == '关闭'){
          this.setData({
            clickPage: -1,
            clickIndex: -1,
            hasOpen: false,
            ['tbodyList['+_pindex+']['+_index+'].handle']: '展开',
            childList: []
          })
        }else{
          this.setAllOpen();
          this.loaded = false;
          this.triggerEvent('clickHandle', {row: _row,nickName: e.currentTarget.dataset.name,openid:e.currentTarget.dataset.openid});
        }
      }
    },

    //设置所有数据展开与否
    setAllOpen(){
      for(let i=0;i<this.data.tbodyList.length;i++){
        for(let j=0;j<this.data.tbodyList[i].length;j++){
          if(this.data.tbodyList[i][j].child){
            this.data.tbodyList[i][j].handle = '展开';
          }
        }
      }
      this.setData({
        tbodyList: this.data.tbodyList
      })
    },

    getMore(){
      this.triggerEvent('getMore',{})
    }
  },
  lifetimes: {
    detached: function() {
      let that = this;
      that.setData({
        clickPage: -1,
        clickIndex: -1
      })
    },
  },
})
