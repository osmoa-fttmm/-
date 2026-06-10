import { login } from '@/api/mrzzuser'
import { getMrzzToken, setMrzzToken, removeMrzzToken } from '@/utils/auth'

const state = {
  token: getMrzzToken(),
}

const mutations = {
  SET_TOKEN: (state, token) => {
    state.token = token
  },
}

const actions = {
  // user login
  login({ commit }, userInfo) {
    const { account, password } = userInfo
    return new Promise((resolve, reject) => {
      login({ account: account.trim(), password: password }).then(response => {
        // 从嵌套对象中获取 token
        const token = response.data;
        commit('SET_TOKEN', Object.values(token)[0]['token']);
        setMrzzToken(Object.values(token)[0]['token']);
        resolve()
      }).catch(error => {
        reject(error)
      })
    })
  },


  // remove token
  resetMrzzToken({ commit }) {
    return new Promise(resolve => {
      commit('SET_TOKEN', '')
      removeMrzzToken()
      resolve()
    })
  },

}

export default {
  namespaced: true,
  state,
  mutations,
  actions
}
