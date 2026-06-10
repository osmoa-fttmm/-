import Vue from 'vue'
import XtFeedback from '@/xtcomponents/XtFeedback/index.vue'

const FeedbackConstructor = Vue.extend(XtFeedback)
let instance = null

function getInstance() {
  if (!instance) {
    instance = new FeedbackConstructor()
    instance.$mount()
    document.body.appendChild(instance.$el)
  }
  return instance
}

const feedback = {
  success(msg) {
    getInstance().show({ type: 'success', message: msg || '操作成功' })
  },
  error(msg) {
    getInstance().show({ type: 'error', message: msg || '操作失败' })
  }
}

// Vue plugin
const FeedbackPlugin = {
  install(VueInstance) {
    VueInstance.prototype.$feedback = feedback
  }
}

Vue.use(FeedbackPlugin)

export default feedback
