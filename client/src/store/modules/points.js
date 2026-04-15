export default {
  namespaced: true,
  state: {
    balance: 0,
    records: [],
  },
  mutations: {
    SET_BALANCE(state, balance) { state.balance = balance },
    SET_RECORDS(state, records) { state.records = records },
  },
}
