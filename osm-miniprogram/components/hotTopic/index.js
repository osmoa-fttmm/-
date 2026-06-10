import create from '../../utils/create'
import subapi from '../../api/subapi'
import mrzzapi from '../../apimrzz/mrzzapi'
const moment = require('../../utils/moment.min.js');

//获取应用实例
const app = getApp()

create.Component({
  /**
   * 组件的属性列表
   */
  properties: {

  },
  
  externalClasses: ['custom-box'],

  /**
   * 组件的初始数据
   */
  data: {
    isLoaded: false,
    hotList: []
  },

  /**
   * 组件的方法列表
   */
  methods: {
    //获取热门内容
    getHotList(){
      let that = this;
      let odata = {};
      if (that.store.data.userInfo && that.store.data.userInfo.storeId) {
        odata.storeId = that.store.data.userInfo.storeId
      }
      if (that.store.data.userInfo && that.store.data.userInfo.realRfmTagId) {
        odata.rfmTagId = that.store.data.userInfo.realRfmTagId
      }
      subapi.home.getHotBanner(odata).then(function(res){
        if(res.err == 0){
          let datas = res.data.list;
          let nowTime = moment(new Date()).valueOf();
          for(let i=0;i<datas.length;i++){
            datas[i].startTime = datas[i].startTime ? moment(datas[i].startTime).valueOf() : '';
            datas[i].endTime = datas[i].endTime ? moment(datas[i].endTime).valueOf() : '';
            datas[i].topStatus = (datas[i].startTime && (datas[i].startTime > nowTime)) ? 1 : (datas[i].endTime && (datas[i].endTime < nowTime) ? 3 : 2);
          }
          that.setData({
            hotList: datas.length > 0 ? datas : [],
            isLoaded: true,
          })
        }else{
          app.myShowToast(res.msg);
        }
      })
    },

    //活动开始
    actStart(res){
      this.setData({
        ['hotList['+res.detail+'].topStatus']: 2
      })
    },

    onImgLoad(e) {
      const idx = e.currentTarget.dataset.idx;
      this.setData({ [`hotList[${idx}]._loaded`]: true });
    },

    //跳转
    goLink(e){
      if (app.showDialog('热门活动页')) { return };
      let _link = e.currentTarget.dataset.link;
      let banner_name = e.currentTarget.dataset.title;
      let banner_subtitle = e.currentTarget.dataset.subtitle;
      let banner_sorting = e.currentTarget.dataset.sort;
      let template_id = e.currentTarget.dataset.templateid;
      if(_link){
        mrzzapi.template.getTemplateName({ templateId: template_id }).catch(function() {})
        if(e.currentTarget.dataset.status == 1){
          app.myShowToast('还没开始呀，请耐心等待');
          return
        }else if(e.currentTarget.dataset.status == 3){
          app.myShowToast('来晚了，已经结束了！');
          return
        }
        app.goCustomLink(_link);
      }
    },
  },
  ready(){
    let that = this;
    app.checkLogin(function(){
      that.getHotList()
    })
  }
})
