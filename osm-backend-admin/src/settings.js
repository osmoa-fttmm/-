module.exports = {
  title: '会员小程序管理平台',

  /**
   * @type {boolean} true | false
   * @description Whether show the settings right-panel
   */
  showSettings: false,

  /**
   * @type {boolean} true | false
   * @description Whether need tagsView
   */
  tagsView: false,

  /**
   * @type {boolean} true | false
   * @description Whether fix the header
   */
  fixedHeader: true,

  /**
   * @type {boolean} true | false
   * @description Whether show the logo in sidebar
   */
  sidebarLogo: false,

  /**
   * @type {string | array} 'production' | ['production', 'development']
   * @description Need show err logs component.
   * The default is only used in the production env
   * If you want to also use it in dev, you can pass ['production', 'development']
   */
  errorLog: 'development',
  baseUrl:'https://zfs.osmyxy.com/osm-api-web/', //线上Java环境//
  mrzzUrl: process.env.VUE_APP_MRZZ_URL || 'https://mrzz.osmyxy.com/api/', //线上PHP环境//
  // ISSUE-155 省市区维护 feature flag · 默认 true，仅 .env 显式设 'false' 时降级走静态 fallback
  areaApiEnabled: process.env.VUE_APP_AREA_API_ENABLED !== 'false'
  // baseUrl: 'http://10.10.2.136:8250/osm-api-web/' //SXP本地服务器
  // baseUrl: 'http://lyao5280.natapp1.cc/osm-api-web/' //外协本地服务器
  // baseUrl:'https://zfs.osmyxy.com/osm-api-web-uat-dev/' //uat-dev/环境
}
