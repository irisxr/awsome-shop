import i18next from 'i18next'
import Vue from 'vue'
import zh from './zh.json'
import en from './en.json'

i18next.init({
  lng: localStorage.getItem('lang') || 'zh',
  fallbackLng: 'zh',
  resources: {
    zh: { translation: zh },
    en: { translation: en },
  },
  interpolation: {
    escapeValue: false,
  },
})

// Vue 插件：提供 $t() 方法和语言切换
const i18nPlugin = {
  install(Vue) {
    Vue.prototype.$t = (key, options) => i18next.t(key, options)

    Vue.prototype.$changeLanguage = async (lang) => {
      await i18next.changeLanguage(lang)
      localStorage.setItem('lang', lang)
      // 触发全局重渲染
      Vue.set(Vue.prototype, '$lang', lang)
    }

    Vue.prototype.$lang = i18next.language

    // 监听语言变化，触发响应式更新
    i18next.on('languageChanged', (lng) => {
      Vue.prototype.$lang = lng
    })
  },
}

export default i18nPlugin
export { i18next }
