import Vue from 'vue'

import Cookies from 'js-cookie'
import baseSetting from '@/settings'

// import 'normalize.css/normalize.css' // a modern alternative to CSS resets

import Element from 'element-ui'
import './styles/element-variables.scss'

import '@/styles/index.scss' // global css
import '@/styles/theme/index.css' // 自定义主题
import 'default-passive-events'

import App from './App'
import store from './store'
import router from './router'

import './icons' // icon
import './permission' // permission control
import './utils/error-log' // error log
import './utils/button-permission' 


import * as filters from './filters' // global filters

import XtButton from '@/xtcomponents/XtButton/index.vue'
import '@/plugins/feedback'


/**
 * If you don't want to use mock-server
 * you want to use MockJs for mock api
 * you can execute: mockXHR()
 *
 * Currently MockJs will be used in the production environment,
 * please remove it before going online! ! !
 */
// import { mockXHR } from '../mock'
// if (process.env.NODE_ENV === 'production') {
//   mockXHR()
// }

Vue.use(Element, {
  size: Cookies.get('size') || 'medium' // set element-ui default size
})

// register global utility filters
Object.keys(filters).forEach(key => {
  Vue.filter(key, filters[key])
})

Vue.component('XtButton', XtButton)

Vue.config.productionTip = false;
Vue.prototype.$baseUrl = baseSetting.baseUrl;

new Vue({
  el: '#app',
  router,
  store,
  render: h => h(App)
})
