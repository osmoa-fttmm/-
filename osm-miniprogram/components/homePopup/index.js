import create from '../../utils/create'
import store from '../../store/index'
import subapi from '../../api/subapi'

const app = getApp()

create.Component(store, {
  use: ['homePopup'],
  data: {},
  methods: {
    clickHomePopup() {
      var link = this.store.data.homePopup.link
      if (link) {
        app.goCustomLink(link)
      }
      this._dismissPopup()
    },
    closeHomePopup() {
      this._dismissPopup()
    },
    _dismissPopup() {
      this.store.data.homePopup.show = false
    }
  },
  attached() {
    if (this.store.data.homePopup.fetched) return
    var that = this
    if (that._fetching) return
    that._fetching = true
    subapi.home.getHomePopUp({}).then(function (res) {
      that._fetching = false
      if (res.err == 0 && res.data.list.length > 0) {
        var item = res.data.list[0]
        that.store.data.homePopup = {
          show: true,
          img: item.backgroundImage,
          btnImg: item.buttonImage,
          link: item.link,
          fetched: true
        }
      } else {
        that.store.data.homePopup.fetched = true
      }
    }).catch(function () {
      that._fetching = false
      that.store.data.homePopup.fetched = true
    })
  }
})
