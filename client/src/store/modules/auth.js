import { authApi } from '../../api'

export default {
  namespaced: true,
  state: {
    token: localStorage.getItem('token') || null,
    user: null,
  },
  mutations: {
    SET_TOKEN(state, token) {
      state.token = token
      if (token) {
        localStorage.setItem('token', token)
      } else {
        localStorage.removeItem('token')
      }
    },
    SET_USER(state, user) {
      state.user = user
    },
    CLEAR_AUTH(state) {
      state.token = null
      state.user = null
      localStorage.removeItem('token')
    },
  },
  actions: {
    async login({ commit }, { username, password, isAdmin }) {
      const api = isAdmin ? authApi.adminLogin : authApi.login
      const res = await api({ username, password })
      commit('SET_TOKEN', res.data.token)
      commit('SET_USER', res.data.user)
      return res.data
    },
    async logout({ commit }) {
      try {
        await authApi.logout()
      } catch (_) {
        // 忽略退出登录的网络错误
      }
      commit('CLEAR_AUTH')
    },
  },
  getters: {
    isLoggedIn: state => !!state.token,
    isAdmin: state => !!(state.user && state.user.isAdmin),
  },
}
