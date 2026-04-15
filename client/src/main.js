import Vue from 'vue'
import ElementUI from 'element-ui'
import 'element-ui/lib/theme-chalk/index.css'

import App from './App.vue'
import router from './router'
import store from './store'
import i18nPlugin from './i18n'

Vue.use(ElementUI)
Vue.use(i18nPlugin)

Vue.config.productionTip = false

// 从 localStorage 恢复 token
const token = localStorage.getItem('token')
if (token) {
  store.commit('auth/SET_TOKEN', token)
}

new Vue({
  router,
  store,
  render: h => h(App),
}).$mount('#app')
