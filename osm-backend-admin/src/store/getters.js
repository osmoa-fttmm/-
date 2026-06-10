const getters = {
  sidebar: state => state.app.sidebar,
  size: state => state.app.size,
  device: state => state.app.device,
  visitedViews: state => state.tagsView.visitedViews,
  cachedViews: state => state.tagsView.cachedViews,
  token: state => state.user.token,
  mrzztoken: state => state.mrzzuser.token,
  avatar: state => state.user.avatar,
  userName: state => state.user.userName,
  introduction: state => state.user.introduction,
  roles: state => state.user.roles,
  permission_routes: state => state.permission.routes,
  errorLogs: state => state.errorLog.logs,
  unRead:state => state.z.unRead,
  reviewNum:state => state.z.reviewNum,
  unrepliedFeedbackNum: state => state.z.unrepliedFeedbackNum
}
export default getters
