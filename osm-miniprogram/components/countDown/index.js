const moment = require('../../utils/moment.min.js');

Component({
  /**
   * 组件的属性列表
   */
  properties: {
    activityId: {
      type: String,
      value:''
    },
    endTimes: {
      type: String,
      value: '0'
    }
  },
  
  options: {
    multipleSlots: true //启用多slot支持
  },

  externalClasses: ['font-style','item-style'],

  /**
   * 组件的初始数据
   */
  data: {
    endTime: '',
    timeData: {},
    timers: null
  },

  ready(){
    this.data.endTime = this.properties.endTimes;
    this.countDown();
  },

  /**
   * 组件的方法列表
   */
  methods: {

    timeFormat (num) {
      return num < 10 ? '0' + num : num
    },
    
    countDown() {
      let that = this;
      let newTime = moment(new Date()).valueOf();
      let obj = {};
      if(that.data.endTime - newTime > 0){
        let time = (that.data.endTime - newTime) / 1000;
        let d = parseInt(time / (60*60*24));
        let h = parseInt(time % (60*60*24) / 3600);
        let m = parseInt(time % (60*60*24) % 3600 / 60);
        let s = parseInt(time % (60*60*24) % 3600 % 60);
        obj.day = that.timeFormat(d);
        obj.hou = that.timeFormat(h);
        obj.min = that.timeFormat(m);
        obj.sec = that.timeFormat(s);
        that.setData({
          timeData: obj
        })
        that.data.timers = setTimeout(function(){
          that.countDown()
        },1000)
      }else{
        obj.day = '00';
        obj.hou = '00';
        obj.min = '00';
        obj.sec = '00';
        that.setData({
          timeData: obj
        })
        that.triggerEvent('timeFinish',that.properties.activityId)
      }
    }
  },
  lifetimes: {
    detached: function() {
      clearTimeout(this.data.timers)
    },
  },
  detached: function() {
    clearTimeout(this.data.timers)
  },
  pageLifetimes: {
    show(){
      this.countDown();
    },
    hide() {
      clearTimeout(this.data.timers)
    },
  }
})
