export default {
  namespaced: true,
  state: {
    list: [],
    categories: [],
    currentCategory: null,
    searchKeyword: '',
    loading: false,
  },
  mutations: {
    SET_LIST(state, list) { state.list = list },
    SET_CATEGORIES(state, categories) { state.categories = categories },
    SET_CURRENT_CATEGORY(state, category) { state.currentCategory = category },
    SET_SEARCH_KEYWORD(state, keyword) { state.searchKeyword = keyword },
    SET_LOADING(state, loading) { state.loading = loading },
  },
}
