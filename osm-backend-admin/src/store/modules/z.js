import subapi from '@/api/subapi'

// ISSUE-137: in-flight dedup state（module-level，跨 dispatch 调用共享）
// 4 个声明式触发点（Layout mounted / Sidebar submenu @open / userFeedback/index mounted / submitReplyForm 成功）
// 在登录瞬间会 batched 同 tick 触发，pending 期间复用同一 promise 避免 N 次 RPC
let unrepliedFetchPending = null

const z = {
  state: {
    unRead: 0,
    reviewNum: 0,
    unrepliedFeedbackNum: 0 // ISSUE-137 用户反馈未回复数
  },
  mutations: {
    SET_NUM: (state, data) => { state.unRead = data },
    SET_REVIEWNUM: (state, data) => { state.reviewNum = data },
    SET_UNREPLIED_FEEDBACK_NUM: (state, data) => { state.unrepliedFeedbackNum = data }
  },
  actions: {
    updateReviewNum({ commit }) {
      subapi._w.contents.getNewestReplyCount().then((res) => {
        if (res.err === 0) {
          commit('SET_REVIEWNUM', res.data)
        }
      })
    },
    // ISSUE-137: PHP 后端约定 {code:200, data:{count:N}}，与 reviewNum 的 Java 约定不同
    // In-flight dedup：pending 期间所有 dispatch 复用同一 promise，请求完成后才允许下次 dispatch
    updateUnrepliedFeedbackNum({ commit }) {
      if (unrepliedFetchPending) return unrepliedFetchPending
      unrepliedFetchPending = subapi._w.userFeedback.getUnrepliedCount({}).then((res) => {
        if (res && res.code === 200 && res.data) {
          commit('SET_UNREPLIED_FEEDBACK_NUM', res.data.count || 0)
        }
      }).catch(() => {}).finally(() => {
        unrepliedFetchPending = null
      })
      return unrepliedFetchPending
    }
  }
}

export default z
