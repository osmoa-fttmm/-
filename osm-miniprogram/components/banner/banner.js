import create from '../../utils/create'
import subapi from '../../api/subapi'
import mrzzapi from '../../apimrzz/mrzzapi'

//获取应用实例
const app = getApp()

create.Component({
  use: [
    'screenWidth',
    'siteResources'
  ],

  externalClasses: ['swiper-li'],
  /**
   * 组件的属性列表
   */
  properties: {
    imgs: {                 //轮播图数组
      type: Array,
      value: []
    },
    boxWidth: {
      type: Number,
      value: 750,
      observer: function (val) {
        this.setData({
          owidth: val
        })
      }
    },
    boxHeight: {
      type: Number,
      value: '',
      observer: function (val) {
        this.setData({
          oHeight: val
        })
      }
    },
    autoplay: {
      type: Boolean,
      value: true,
      observer: function (val) {
        this.setData({
          playauto: val
        })
      }
    },
    infos: {                //作者信息
      type: Object,
      value: {},
      observer: function (val, oval) {
        if (val && JSON.stringify(val) != '{}') {
          this.setData({
            showFollowBtn: val.showFollowBtn,
            isFollow: val.isFollow
          })
        }
      }
    },
    dotsmall: {             //小指示点
      type: Boolean,
      value: false
    },
    showInfo: {             //显示头像昵称
      type: Boolean,
      value: false
    }
  },

  /**
   * 组件的初始数据
   */
  data: {
    playauto: true,
    interval: 5000,
    duration: 500,
    imgheights: [],
    current: 0,            //当前swiper
    dotCurrent: 0,         //当前指示点
    showFollowBtn: true,   //显示关注按钮
    isFollow: false,      //是否关注
    subKey: true,
    owidth: '750',        //容器宽度
    oHeight: '',          //容器高度
    imgLoaded: {},        //图片加载状态
  },

  /**
   * 组件的方法列表
   */
  methods: {
    imageLoad: function (e) {
      var imgwidth = e.detail.width,
        imgheight = e.detail.height,
        //宽高比  
        ratio = imgwidth / imgheight;
      //计算的高度值  
      var viewHeight = this.data.owidth / ratio;
      var imgheight = viewHeight;
      var imgheights = this.data.imgheights;
      //把每一张图片的对应的高度记录到数组里  
      imgheights[e.target.dataset.id] = imgheight;
      this.setData({
        imgheights: imgheights,
        ['imgLoaded[' + e.target.dataset.id + ']']: true
      })
    },
    //切换
    swiperChange: function (e) {
      this.setData({
        current: e.detail.current
      })
      this.triggerEvent('bannerCurrent', e.detail.current)
    },
    bindchange: function (e) {
      this.setData({
        current: e.detail.current,
        dotCurrent: e.detail.current
      })
    },
    //banner浮层
    showBannerLayer: function () {
      this.triggerEvent('bannerLayer', true)
    },
    //关注、消关注
    clickFollow: function () {
      let that = this;
      let odata = {};
      if (app.showDialog('关注组件页')) { return };
      odata.attentionId = that.properties.infos.attentionId;
      odata.followedId = that.properties.infos.followedId;
      odata.status = that.data.isFollow ? 2 : 1;

      if (that.data.isFollow) {        //取消关注
        that.triggerEvent('showCancelFollow')
      } else {
        if (!that.data.subKey) { return }
        that.data.subKey = false;
        subapi.home.setFollow(odata).then(function (res) {
          if (res.err == 0) {
            app.myShowToast('已关注' + (res.data.score ? (' +' + res.data.score + '币') : ''), 'success');
            that.setData({
              isFollow: true
            })
            let _action = that.data.isFollow ? '关注' : '取消关注';
          } else {
            app.myShowToast(res.msg)
          }
          that.data.subKey = true;
        })
      }
    },
    //外部切换
    setCurrent: function (val) {
      this.setData({
        current: val
      })
    },
    //跳转
    goLink(e) {
      let _link = e.currentTarget.dataset.link;
      let _templateid = e.currentTarget.dataset.templateid;
      let _title = e.currentTarget.dataset.title;
      let _sort = e.currentTarget.dataset.sort;
      mrzzapi.template.getTemplateName({ templateId: _templateid }).catch(function() {})
      app.goCustomLink(_link);
    }
  },

  ready() {
    this.setData({
      imgwidth: this.store.data.screenWidth
    })
  },
  pageLifetimes: {
    hide() {
      this.setData({
        playauto: false
      })
    },
    show() {
      this.setData({
        playauto: this.properties.dotsmall ? false : true
      })
    }
  }
})