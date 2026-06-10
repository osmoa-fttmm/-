/**
 * 公共数据转换工具
 * 提取自 pages/home/index.js 等页面中的重复转换逻辑
 */

/**
 * 将投稿列表 API 响应转换为页面展示数据
 * @param {Array} list - API 返回的 res.data.list
 * @param {string} defaultAvatar - 默认头像 URL
 * @returns {Array} 转换后的展示数据数组
 */
function mapContributionList(list, defaultAvatar) {
  if (!list || !list.length) return [];
  return list.map(function (item) {
    return {
      id: item.id,
      recommend: item.recommend,
      img: item.cover_image,
      title: item.title,
      headimg: item.headimgurl || defaultAvatar,
      name: item.nick_name || '注销用户',
      praise: item.praise,
      praiseStatus: item.vote_status
    }
  })
}

module.exports = {
  mapContributionList: mapContributionList
}
