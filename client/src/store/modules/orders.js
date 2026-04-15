export default {
  namespaced: true,
  state: {
    list: [],
  },
  mutations: {
    SET_LIST(state, list) { state.list = list },
  },
}
