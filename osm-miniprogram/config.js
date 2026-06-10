const config = {

  datasUrl: 'https://zfs.osmyxy.com/osmum-xcx/',

  header: {
    'Accept': 'application/json',
    'content-type': 'application/json',
    'Authorization': null
  },
  tips: {
    1: '请稍后再试',
    1005: 'appkey无效',
    3000: '期刊不存在'
  },
}

switch  (__wxConfig.envVersion) {
  case  'develop':
    // 开发版本
    config.serverUrl = 'https://zfs.osmyxy.com/osm-api-mp/';
    config.serverMrzzUrl = 'https://mrzz.osmyxy.com/';
    config.serverZzwUrl = 'https://mrzzgzh.oxmyxy.com/';
    break;
  case  'trial':
    // 体验版本
    config.serverUrl = 'https://zfs.osmyxy.com/osm-api-mp/';
    config.serverMrzzUrl = 'https://mrzz.osmyxy.com/';
    config.serverZzwUrl = 'https://mrzzgzh.oxmyxy.com/';
    break;
  case  'release':
    // 正式版本
    config.serverUrl = 'https://zfs.osmyxy.com/osm-api-mp/';
    config.serverMrzzUrl = 'https://mrzz.osmyxy.com/';
    config.serverZzwUrl = 'https://mrzzgzh.oxmyxy.com/';
    break;
  default:
    config.serverUrl = 'https://zfs.osmyxy.com/osm-api-mp/';
    config.serverMrzzUrl = 'https://mrzz.osmyxy.com/';
    config.serverZzwUrl = 'https://mrzzgzh.oxmyxy.com/';
    break;
}

const isTest = false
const isDebug = false

export {
  config,
  isTest,
  isDebug,
}