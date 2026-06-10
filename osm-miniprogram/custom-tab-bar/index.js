Component({
  data: {
    selected: 0,
    color: "#7C7C82",
    selectedColor: "#1D1D1F",
    list: [
      {
        pagePath: "/pages/activity/index",
        iconPath: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/osm-content-miniapp/uploadfiles-uat/d7475d71-813e-4a88-aa87-4f2bcad71459.png",
        selectedIconPath: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/osm-content-miniapp/uploadfiles-uat/8c6b0834-d551-4483-8b22-cddea6bf5a1d.png",
        text: "会员"
      },
      {
        pagePath: "/pages/home/index",
        iconPath: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/osm-content-miniapp/uploadfiles/%E7%A4%BE%E5%8C%BA%E4%BA%92%E5%8A%A8-2.png",
        selectedIconPath: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/osm-content-miniapp/uploadfiles/%E7%A4%BE%E5%8C%BA%E4%BA%92%E5%8A%A8-1.png",
        text: "互动"
      },
      {
        pagePath: "/pages/brand/index",
        iconPath: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/osm-content-miniapp/uploadfiles/img_v2_c0bb187f-b80b-45c6-9984-623f6594f83g.png",
        selectedIconPath: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/osm-content-miniapp/uploadfiles/img_v2_c0bb187f-b80b-45c6-9984-623f6594f83g.png",
        text: "品牌",
        isBrand: true
      },
      {
        pagePath: "/pages/home/maps",
        iconPath: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/osm-content-miniapp/uploadfiles/%E7%8F%8D%E7%8F%A0%E5%95%86%E5%9F%8E-2.png",
        selectedIconPath: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/osm-content-miniapp/uploadfiles/%E7%8F%8D%E7%8F%A0%E5%95%86%E5%9F%8E-1.png",
        text: "门店"
      },
      {
        pagePath: "/pages/personal/index",
        iconPath: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/osm-content-miniapp/uploadfiles/%E6%88%91%E5%BE%97-2.png",
        selectedIconPath: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/osm-content-miniapp/uploadfiles/%E6%88%91%E5%BE%97-1.png",
        text: "我的"
      }
    ]
  },
  attached: function () {
  },
  methods: {
    switchTab: function (e) {
      var data = e.currentTarget.dataset
      var url = data.path
      wx.switchTab({ url: url })
    }
  }
})
