import subapiCM from './subapiCommon';
import mrzzapiCM from './mrzzapiCommon';

let subapi = {};
let csOF = false;
let isTest = false;

subapi._w = {
  //首页
  home: {
    //生成指定渠道小程序码
    getQrCode: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "appletShare/getQrCode", params).then(resolve, reject);
      })
    },
    //新增或修改渠道小程序码
    addOrUpChannelQrCode: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "channelQrCode/addOrUp", params).then(resolve, reject);
      })
    },
    //删除渠道小程序码
    delChannelQrCode: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "channelQrCode/delChannelQrCode", params).then(resolve, reject);
      })
    },
    //获取小程序码列表
    getPageListChannelQrCode: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "channelQrCode/getPageList", params).then(resolve, reject);
      })
    },
    // 获取投稿统计
    getContributeStatistics: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "contributionRecord/selectRecordCount", params).then(resolve, reject);
      })
    },
    getHomePage: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "yunting/home-page/getHomePage", params).then(resolve, reject);
      })
    },
    // 控制台数据统计 获取小程序的PV和UV
    getUVAndPV: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "login-scene-log/selectCount", params).then(resolve, reject);
      })
    },
    // 控制台数据统计 获取小程序的登录场景值统计
    getLoginSceneLogList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "scene-config/selectList", params).then(resolve, reject);
      })
    },
  },
  //内容管理
  contents: {
    // 导出话题广场发稿列表
    exportTopicData: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "contributionRecord/exportTopicData", params, 'blob').then(resolve, reject);
      })
    },
    // 导出稿件一级评论记录
    exportReplyOneLevel: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "reply/exportReplyOneLevel", params, 'blob').then(resolve, reject);
      })
    },
    // 获取用户投稿
    getContributes: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "contributionRecord/selectPageList", params).then(resolve, reject);
      })
    },
    // 获取官方投稿
    getOfficialPublish: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "contributionRecord/selectPageListOfficial", params).then(resolve, reject);
      })
    },
    // 设置稿件下线
    setManuscriptRefuse: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "contributionRecord/setManuscriptRefuse", params).then(resolve, reject);
      })
    },
    //设置稿件通过
    setManuscriptPass: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "contributionRecord/setManuscriptPass", params).then(resolve, reject);
      })
    },
    // 获取品牌故事列表
    getbrandStory: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "brandStory/getPageList", params).then(resolve, reject);
      })
    },
    // 新增或修改品牌故事
    addProStory: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "brandStory/addOrUp", params).then(resolve, reject);
      })
    },
    // 删除品牌故事
    delBrandStory: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "brandStory/delBrandStory", params).then(resolve, reject);
      })
    },
    // 获取品牌故事详情
    getStoryDetail: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "brandStory/selectDetailsById", params).then(resolve, reject);
      })
    },
    // 设置品牌故事上线或下线
    setBrandStory: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "brandStory/setStoryOnlineOrOffline", params).then(resolve, reject);
      })
    },
    // 新增或修改品牌产品
    addBrandProduct: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "brandProducts/addOrUp", params).then(resolve, reject);
      })
    },
    // 删除品牌产品
    delBrandProducts: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "brandProducts/delBrandProducts", params).then(resolve, reject);
      })
    },
    // 获取品牌产品详情
    getBrandProductDetail: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "brandProducts/getProductsDetails", params).then(resolve, reject);
      })
    },
    // 设置品牌产品上线或下线
    setBrandProduct: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "brandProducts/setProductsOnlineOrOffline", params).then(resolve, reject);
      })
    },
    // 获取投稿详情
    getContributesDetail: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "contributionRecord/selectRecordById", params).then(resolve, reject);
      })
    },
    //下线投稿
    enablingContributes: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "contributionRecord/setManuscriptRefuse", params).then(resolve, reject);
      })
    },
    // 获取头衔标签列表
    getTitleTagList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "titleTag/getList", params).then(resolve, reject);
      })
    },
    // 设置用户头衔
    setTitleTag: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "fans/setTitleTag", params).then(resolve, reject);
      })
    },
    // 封禁用户
    setBanByIdList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "fans/setBanByIdList", params).then(resolve, reject);
      })
    },
    // 解封用户
    setUnblock: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "fans/setUnblock", params).then(resolve, reject);
      })
    },
    // 获取下拉框标签数据
    getTheme: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "theme/getList", params).then(resolve, reject);
      })
    },
    // 获取下拉框产品数据
    getProductList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "brandProducts/getList", params).then(resolve, reject);
      })
    },
    // 获取下拉框产品数据
    getBrandProductList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "brandProducts/getPageList", params).then(resolve, reject);
      })
    },
    // 获取发稿用户数据
    getListByVirtualUser: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "fans/getListByVirtualUser", params).then(resolve, reject);
      })
    },
    // 新增或修改发稿
    addOrUp: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "contributionRecord/addOrUp", params).then(resolve, reject);
      })
    },
    // 获取投稿记录详情
    getContributeDetail: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "contributionRecord/selectRecordById", params).then(resolve, reject);
      })
    },
    // 设置惊喜彩蛋
    setSurpriseEggs: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "fans/setSurpriseEggs", params).then(resolve, reject);
      })
    },
    // 设置官方推荐
    setOfficialRecommend: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "contributionRecord/setOfficialRecommend", params).then(resolve, reject);
      })
    },
    // 微信小程序推送订阅消息
    sendDYTemplateMessage: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "fans/sendDYTemplateMessage", params).then(resolve, reject);
      })
    },
    // 新增或修改产品分类
    addOrUpProductSort: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "productsSort/addOrUp", params).then(resolve, reject);
      })
    },
    // 删除产品分类
    delProductSort: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "productsSort/delProductsSort", params).then(resolve, reject);
      })
    },
    // 获取产品分类详情
    getDetailProductSort: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "productsSort/getDetails", params).then(resolve, reject);
      })
    },
    // 获取产品分类列表
    getListProductSort: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "productsSort/getList", params).then(resolve, reject);
      })
    },
    // 分页获取一级分类列表
    getPageListProductSort: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "productsSort/getPageList", params).then(resolve, reject);
      })
    },
    // 一级分类上下线
    setSortOnlineOrOffline: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "productsSort/setOnlineOrOffline", params).then(resolve, reject);
      })
    },
    // 分页获取一级分类列表
    getPageListProductSort: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "productsSort/getPageList", params).then(resolve, reject);
      })
    },
    // 一级分类上下线
    setSortOnlineOrOffline: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "productsSort/setOnlineOrOffline", params).then(resolve, reject);
      })
    },
    // 获取评论列表
    getReplyPageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "reply/getReplyPageList", params).then(resolve, reject);
      })
    },
    // 添加评论
    addManage: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "reply/addManage", params).then(resolve, reject);
      })
    },
    // 更新稿件评论数量为0
    updateNewestCount: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "contributionRecord/updateNewestCount", params).then(resolve, reject);
      })
    },
    // 统计最新评论数
    getNewestReplyCount: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "contributionRecord/getNewestReplyCount", params).then(resolve, reject);
      })
    },
  },
  //用户管理
  userManage: {
    // 获取同步状态
    getSyncStatus: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "enterpriseWechatDataInfo/getSyncStatus", params).then(resolve, reject);
      })
    },
    // 同步最新企业微信用户信息
    syncWechatData: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "enterpriseWechatDataInfo/syncData", params).then(resolve, reject);
      })
    },
    // 根据unionid获取企业微信信息
    getDetailsUnionId: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "enterpriseWechatDataInfo/getDetailsUnionId", params).then(resolve, reject);
      })
    },
    // 导出积分明细
    exportPointDetails: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "queryBingKun/exportPointDetails", params, 'blob').then(resolve, reject);
      })
    },
    // 导出消费记录
    exportConsumption: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "queryBingKun/exportConsumption", params, 'blob').then(resolve, reject);
      })
    },
    // 分页获取线下消费记录
    getCustomerSale: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "queryBingKun/customerSaleListQuery", params).then(resolve, reject);
      })
    },
    // 分页获取线下积分明细
    getCustomerPoint: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "queryBingKun/customerPointChangeList", params).then(resolve, reject);
      })
    },
    // 根据手机号查询秉坤用户信息
    getCustomerFindOne: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "queryBingKun/customerFindOne", params).then(resolve, reject);
      })
    },
    // 分页获取皮肤类型列表
    getFansSkinTypeList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "fansSkinType/getPageList", params).then(resolve, reject);
      })
    },
    // 新增/修改皮肤类型
    addFansSkinType: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "fansSkinType/addOrUp", params).then(resolve, reject);
      })
    },
    // 删除皮肤类型
    delFansSkinType: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "fansSkinType/delTheme", params).then(resolve, reject);
      })
    },
    // 获取皮肤类型详情
    getFansSkinTypeDetail: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "fansSkinType/getDetails", params).then(resolve, reject);
      })
    },
    // 更新用户角色
    setFansRole: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "fans/setFansRole", params).then(resolve, reject);
      })
    },
    // 分页获取注册人员列表
    getUserList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "fans/getPageList", params).then(resolve, reject);
      })
    },
    // 导出用户信息（refs ISSUE-141：切到 PHP，对齐 createAt[] 数组契约）
    // - 域名：mrzz.osmyxy.com（mrzzapi）替代原 zfs.osmyxy.com（subapi/Java，504 超时）
    // - 参数折叠：startTime/endTime → createAt: [start, end.substring(0,10)]，
    //   PHP 端 createAt[1] 自动拼 ' 23:59:59'，前端必须截到 10 位避免双拼
    // - timeout: 120000（导出比普通 GET 久，给 nginx 转发裕量；PHP fpm cap 100s）
    exportStatistics: function (params) {
      const payload = { ...(params || {}) };
      if (payload.startTime || payload.endTime) {
        payload.createAt = [
          payload.startTime || '',
          payload.endTime ? payload.endTime.substring(0, 10) : ''
        ];
      }
      delete payload.startTime;
      delete payload.endTime;
      // 从 cookie 取 Mrzz-Token（与 mrzzapiCommon.getAjax 行为一致）
      const token = document.cookie.replace(/(?:(?:^|.*;\s*)Mrzz-Token\s*\=\s*([^;]*).*$)|^.*$/, '$1');
      payload.token = token;
      return new Promise(function (resolve, reject) {
        mrzzapiCM.ajax({
          method: 'post',
          url: 'fans/exportFans',
          data: payload,
          responseType: 'blob',
          headers: { 'Token': token },
          timeout: 120000
        }).then(function (res) {
          resolve(res.data);
        }, function (err) {
          reject(err);
        });
      });
    },
    // 新增虚拟用户
    addFans: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "fans/addFans", params).then(resolve, reject);
      })
    },
    // 删除用户
    delFans: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "fans/delFans", params).then(resolve, reject);
      })
    },
    // 获取虚拟用户详情
    getFansDetail: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "fans/getDetails", params).then(resolve, reject);
      })
    },
    // 更新虚拟用户
    updateFans: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "fans/updateFans", params).then(resolve, reject);
      })
    },
    // 设置是否为默认关注
    setFollow: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "fans/setDefaultFollow", params).then(resolve, reject);
      })
    },
    // 设置虚拟用户（1官方用户/ 2取消官方用户）
    setVirtualFans: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "fans/setVirtualFans", params).then(resolve, reject);
      })
    },
    //更新小程序用户的门店信息
    updateFansStore: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "fans/updateFansStore", params).then(resolve, reject);
      })
    },
    //更新门店开关状态
    setOpenOrShut: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "fans/setOpenOrShut", params).then(resolve, reject);
      })
    },
  },
  //千人千面模板
  templateManage: {
    // 查看模板配置
    getTemplateConfig: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "differentTemplate/getTemplate", params).then(resolve, reject);
      })
    },
    // 获取千人千面模板列表
    getListTemplate: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "differentTemplate/getList", params).then(resolve, reject);
      })
    },
    // 分页获取千人千面模板列表
    getTemplateList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "differentTemplate/getPageList", params).then(resolve, reject);
      })
    },
    // 新增或修改模板
    addOrUpTemplate: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "differentTemplate/addOrUp", params).then(resolve, reject);
      })
    },
    // 删除模板
    delDifferentTemplate: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "differentTemplate/delDifferentTemplate", params).then(resolve, reject);
      })
    },
    // 获取模板详情
    getTemplateDetail: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "differentTemplate/getDetails", params).then(resolve, reject);
      })
    },
  },
  //二级分销
  distributionManage: {
    // 分页获取顶端用户【已通过二级分销拉新的】列表
    getPageListByTopFans: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "fans/getPageListByTopFans", params).then(resolve, reject);
      })
    },
    // 分页获取一级分销，二级分销奖励列表
    getDistributionPageListByOneOrTwo: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "awardedRecord/getDistributionPageListByOneOrTwo", params).then(resolve, reject);
      })
    },
    // 导出一、二级分销奖励列表
    exportDistributionOneOrTwo: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "awardedRecord/exportDistributionOneOrTwo", params, 'blob').then(resolve, reject);
      })
    },
    // 导出二级分销综合奖励用户信息
    exportDistributionAwarded: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "awardedRecord/exportDistributionAwarded", params, 'blob').then(resolve, reject);
      })
    },
    // 分页获取二级分销综合奖励用户列表
    getDistributionAwardedPageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "awardedRecord/getDistributionAwardedPageList", params).then(resolve, reject);
      })
    },
    // 导出二级分销用户信息
    exportDistribution: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "fans/exportDistribution", params, 'blob').then(resolve, reject);
      })
    },
    // 分页获取二级分销用户列表
    getPageListDistribution: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "fans/getPageListDistribution", params).then(resolve, reject);
      })
    },
    // 新增或修改推广中心自定义页面
    addOrUpDistribution: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "extensionCustomRule/addOrUp", params).then(resolve, reject);
      })
    },
    // 获取推广中心自定义页面详情
    getDistribution: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "extensionCustomRule/getDetails", params).then(resolve, reject);
      })
    },
    // 新增或修改二级分销奖励商品
    addOrUpDistributionGoods: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "distributionGoods/addOrUp", params).then(resolve, reject);
      })
    },
    // 分页获取列表【管理端：distributionType = 3】
    getPageListByThree: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "distributionGoods/getPageListByThree", params).then(resolve, reject);
      })
    },
    // 分页获取二级分销奖励商品列表【管理端：distributionType = 1,2】
    getDistributionGoodsList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "distributionGoods/getPageList", params).then(resolve, reject);
      })
    },
    // 综合奖励上下线
    setOnlineOrOffline: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "distributionGoods/setOnlineOrOffline", params).then(resolve, reject);
      })
    },
    // 删除二级分销奖励商品
    delDistributionGoods: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "distributionGoods/delRankingAward", params).then(resolve, reject);
      })
    },
    // 获取二级分销奖励商品详情
    getDistributionGoodsDetail: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "distributionGoods/getDetails", params).then(resolve, reject);
      })
    },
  },
  //任务管理
  taskManage: {
    // 导出任务完成记录
    exportTaskFans: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "taskFans/exportTaskFans", params, 'blob').then(resolve, reject);
      })
    },
    // 分页获取任务完成列表
    getTaskFansList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "taskFans/getPageList", params).then(resolve, reject);
      })
    },
    // 分页获取任务列表
    getTaskCenterList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "taskCenter/selectPageList", params).then(resolve, reject);
      })
    },
    // 新增或修改任务
    addOrUpTaskCenter: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "taskCenter/addOrUp", params).then(resolve, reject);
      })
    },
    // 删除任务
    delTaskCenter: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "taskCenter/delTaskCenter", params).then(resolve, reject);
      })
    },
    // 获取任务详情
    getTaskDetail: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "taskCenter/selectDetails", params).then(resolve, reject);
      })
    },
    // 任务上下线
    setOnlineOrOfflineTaskCenter: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "taskCenter/setOnlineOrOffline", params).then(resolve, reject);
      })
    },
    // 新增或修改页面自定义配置
    addOrUpTaskPageCustomRule: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "taskPageCustomRule/addOrUp", params).then(resolve, reject);
      })
    },
    // 获取自定义配置详情
    getDetailsTaskPageCustomRule: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "taskPageCustomRule/getDetails", params).then(resolve, reject);
      })
    },
  },
  //积分管理
  integralManage: {
    // 分页去重获取快递公司列表
    getCompanyPageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "exchangeGifts/getCompanyPageList", params).then(resolve, reject);
      })
    },
    // 手动核销
    setGiftsByWriteOff: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "exchangeGifts/setGiftsByWriteOff", params).then(resolve, reject);
      })
    },
    // 变更核销门店
    updateStoreById: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "exchangeGifts/updateStoreById", params).then(resolve, reject);
      })
    },
    // 新增分享配置
    addOrUpIntegralExchangeShare: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "integralExchangeShare/addOrUp", params).then(resolve, reject);
      })
    },
    // 分享配置详情
    getDetailIntegralExchangeShare: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "integralExchangeShare/getDetails", params).then(resolve, reject);
      })
    },
    // 分页获取注册人员列表
    getIntegralList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "ruleTable/getPageList", params).then(resolve, reject);
      })
    },
    // 分页获取积分记录列表
    getIntegralRecord: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "integralDetails/getPageList", params).then(resolve, reject);
      })
    },
    // 导出积分记录
    exportIntegral: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "integralDetails/exportIntegral", params, 'blob').then(resolve, reject);
      })
    },
    // 获取规则类型列表
    getRulesList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "ruleTypeTable/getList", params).then(resolve, reject);
      })
    },
    // 新增积分规则
    addIntegralRules: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "ruleTable/addOrUp", params).then(resolve, reject);
      })
    },
    // 获取规则详情
    getRuleDetail: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "ruleTable/getDetails", params).then(resolve, reject);
      })
    },
    // 设置规则上下线
    setRuleStatus: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "ruleTable/setOnLineOrOffLine", params).then(resolve, reject);
      })
    },
  },
  //在线商城
  payMallManage: {
    // 分页获取商品列表
    getGoodList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "payMallGood/selectPageList", params).then(resolve, reject);
      })
    },
    // 获取商品列表
    getGoodsAllList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "payMallGood/List", params).then(resolve, reject);
      })
    },
    // 新增或修改商品信息
    addOrUpPayMallGood: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "payMallGood/addOrUpPayMallGood", params).then(resolve, reject);
      })
    },
    // 删除商品
    delPayMallGood: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "payMallGood/delPayMallGood", params).then(resolve, reject);
      })
    },
    // 获取商品详情
    getPayMallGoodDetail: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "payMallGood/getPayMallGoodDetail", params).then(resolve, reject);
      })
    },
    // 上下架商品
    setOnlineOrOfflinePayMallGood: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "payMallGood/setOnlineOrOfflinePayMallGood", params).then(resolve, reject);
      })
    },
    // 获取某个商品id下的所有规格
    getGoodsSpecificationsList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "payMallGood/getGoodsSpecificationsList", params).then(resolve, reject);
      })
    },
    // 获取规格列表
    getSpecificationsList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "payMallSpecifications/getPayMallSpecificationsList", params).then(resolve, reject);
      })
    },
    // 新增或修改规格信息
    addOrUpPayMallSpecifications: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "payMallSpecifications/addOrUpPayMallSpecifications", params).then(resolve, reject);
      })
    },
    // 删除规格
    delPayMallSpecifications: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "payMallSpecifications/delPayMallSpecifications", params).then(resolve, reject);
      })
    },
    // 获取规格详情
    getPayMallSpecificationsDetail: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "payMallSpecifications/getPayMallSpecificationsDetail", params).then(resolve, reject);
      })
    },
    // 上下架规格
    setOnlineOrOfflinePayMallSpecifications: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "payMallSpecifications/setOnlineOrOfflinePayMallSpecifications", params).then(resolve, reject);
      })
    },
    // 获取某个商品id下的所有赠品
    getGoodsGiftsList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "payMallGood/getGoodsGiftsList", params).then(resolve, reject);
      })
    },
    // 获取赠品列表
    getGiftsList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "payMallGifts/getPayMallGiftsList", params).then(resolve, reject);
      })
    },
    // 新增或修改赠品信息
    addOrUpPayMallGifts: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "payMallGifts/addOrUpPayMallGifts", params).then(resolve, reject);
      })
    },
    // 删除赠品
    delPayMallGifts: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "payMallGifts/delPayMallGifts", params).then(resolve, reject);
      })
    },
    // 获取赠品详情
    getPayMallGiftsDetail: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "payMallGifts/getPayMallGiftsDetail", params).then(resolve, reject);
      })
    },
    // 上下架赠品
    setOnlineOrOfflinePayMallGifts: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "payMallGifts/setOnlineOrOfflinePayMallGifts", params).then(resolve, reject);
      })
    },
    // 订单分页查询
    getOrderPageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "paymallOrder/selectPageList", params).then(resolve, reject);
      })
    },
    // 订单详情查询
    getPaymallOrderDetail: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "paymallOrder/getPaymallOrderDetail", params).then(resolve, reject);
      })
    },
    // 订单导出
    exportNewOrderData: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "paymallOrder/exportNewOrderData", params, 'blob').then(resolve, reject);
      })
    },

  },
  //肌肤测试
  skinTestManage: {
    /**
     * 完成奖励
     */
    // 新增或修改
    // /skinTestConfig/addOrUp
    addOrUpSkinTestConfig: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "skinTestConfig/addOrUp", params).then(resolve, reject);
      })
    },
    // 获取奖励详情
    // /skinTestConfig/getSkinTestConfig
    getSkinTestConfigDetail: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "skinTestConfig/getSkinTestConfig", params).then(resolve, reject);
      })
    },
    // userTagSort/getSkinTestList
    /**
     * 标签
     * 2023-12-12
     * by:瑚琏
     */
    // 获取分类列表（不分页）
    getTagSelectList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "userTagSort/getSkinTestList", params).then(resolve, reject);
      })
    },

    /**
     * 答题记录
     * 2023-12-12
     * by:瑚琏
      */
    // 获取答题消费者清单
    getRecordUserPageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "skinTestResultRel/getUserPageList", params).then(resolve, reject);
      })
    },
    // 获取答题记录（分页）
    getRecordPageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "skinTestResultRel/getPageList", params).then(resolve, reject);
      })
    },
    // 获取答题记录（不分页）
    getRecordSelectList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "skinTestResultRel/getSelectList", params).then(resolve, reject);
      })
    },
    // 获取答题日志
    getResultInfo: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "skinTestResultRel/getLogByResultId", params).then(resolve, reject);
      })
    },
    // 获取关联结果
    getResultDetail: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "skinTestResultRel/getDetail", params).then(resolve, reject);
      })
    },
    // 导出答题记录
    exportSkinTestRecordExcel: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "skinTestResultRel/exportExcel", params, 'blob').then(resolve, reject);
      })
    },

    /**
     * 数据统计
     */
    // skinTestResultRel/getStatisticalRecord
    // 获得统计结果
    getStatisticalRecord: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "skinTestResultRel/getStatisticalRecord", params).then(resolve, reject);
      })
    },

    // 获取分类列表
    /**
     * 课程分类关联模块
     * 2023-12-05 
     * by:瑚琏
     */
    // 获取分类列表
    getTypePageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "skinTestType/getPageList", params).then(resolve, reject);
      })
    },
    // 新增或修改问题分类
    addOrUpType: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "skinTestType/addOrUp", params).then(resolve, reject);
      })
    },
    // 逻辑删除问题分类
    delSkinTestType: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "skinTestType/delSkinTestType", params).then(resolve, reject);
      })
    },
    // 获取分类详情
    getTypeDetail: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "skinTestType/getDetail", params).then(resolve, reject);
      })
    },
    // 获取分类列表（不分页）
    getTypeSelectList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "skinTestType/getList", params).then(resolve, reject);
      })
    },

    /**
 * 题目模块
 * 2023-12-11 
 * by:瑚琏
 */
    // 获取题目列表
    getQuestionPageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "skinTestQuestion/getPageList", params).then(resolve, reject);
      })
    },
    // 获取题目详情
    getQuestionDetail: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "skinTestQuestion/getDetails", params).then(resolve, reject);
      })
    },
    // 删除题目
    delQuestion: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "skinTestQuestion/delSkinTestQuestion", params).then(resolve, reject);
      })
    },
    // 获取题目列表
    addOrUpQuestion: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "skinTestQuestion/addOrUp", params).then(resolve, reject);
      })
    },
    // 获取题目列表（不分页）
    gettQuestionSelectList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "skinTestQuestion/getIdNameList", params).then(resolve, reject);
      })
    },

    /**
 * 产品模块
 * 2023-12-11 
 * by:瑚琏
 */
    // 获取产品列表
    getProductPageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "skinTestProduct/getPageList", params).then(resolve, reject);
      })
    },
    // 获取产品详情
    getProductDetail: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "skinTestProduct/getDetail", params).then(resolve, reject);
      })
    },
    // 删除产品
    delProduct: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "skinTestProduct/delSkinTestProduct", params).then(resolve, reject);
      })
    },
    // 新增或修改产品
    addOrUpProduct: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "skinTestProduct/addOrUp", params).then(resolve, reject);
      })
    },
    // 获取产品列表（不分页）
    getProductSelectList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "skinTestProduct/getList", params).then(resolve, reject);
      })
    },


    /**
 * 分析模块
 * 2023-12-11 
 * by:瑚琏
 */
    // 获取分析列表
    getAnalysePageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "skinTestAnalyse/getPageList", params).then(resolve, reject);
      })
    },
    // 获取分析详情
    getAnalyseDetail: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "skinTestAnalyse/getDetail", params).then(resolve, reject);
      })
    },
    // 删除分析
    delAnalyse: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "skinTestAnalyse/delSkinTestAnalyse", params).then(resolve, reject);
      })
    },
    // 新增或修改分析
    addOrUpAnalyse: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "skinTestAnalyse/addOrUp", params).then(resolve, reject);
      })
    },
    // 获取分析列表（不分页）
    getAnalyseSelectList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "skinTestAnalyse/getList", params).then(resolve, reject);
      })
    },
  },
  //Banner管理
  bannerManage: {
    // 分页获取banner列表
    getBannerList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "mainCarousel/getPageList", params).then(resolve, reject);
      })
    },
    // 设置banner上下线
    setBannerStatus: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "mainCarousel/setOnlineOrOffline", params).then(resolve, reject);
      })
    },
    // 新增或修改banner
    addOrUpBanner: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "mainCarousel/addOrUp", params).then(resolve, reject);
      })
    },
    // 获取banner详情
    getBannerDetail: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "mainCarousel/getDetails", params).then(resolve, reject);
      })
    },
    // 删除banner
    delMainCarousel: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "mainCarousel/delMainCarousel", params).then(resolve, reject);
      })
    },
    // 分页获取开屏广告列表
    getListScreenAdvert: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "screenAdvert/getPageList", params).then(resolve, reject);
      })
    },
    // 删除开屏广告
    delScreenAdvert: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "screenAdvert/delScreenAdvert", params).then(resolve, reject);
      })
    },
    // 新增或修改开屏广告
    addOrUpScreenAdvert: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "screenAdvert/addOrUp", params).then(resolve, reject);
      })
    },
    // 获取开屏广告详情
    screenAdvertDetail: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "screenAdvert/getDetails", params).then(resolve, reject);
      })
    },
    // 设置开屏广告发布或不发布
    setOnlineOrOfflineAdvert: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "screenAdvert/setOnlineOrOffline", params).then(resolve, reject);
      })
    },
    // 热门内容相关接口
    // 分页获取列表
    getTopPageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "topContent/getPageList", params).then(resolve, reject);
      })
    },
    // 新增或修改banner
    addOrUpTop: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "topContent/addOrUp", params).then(resolve, reject);
      })
    },
    // 获取banner详情
    getBannerDetailTop: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "topContent/getDetails", params).then(resolve, reject);
      })
    },
    // 设置banner上下线
    setBannerStatusTop: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "topContent/setOnlineOrOffline", params).then(resolve, reject);
      })
    },
    // 删除banner
    delMainCarouselTop: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "topContent/delGameCarousel", params).then(resolve, reject);
      })
    },
  },
  //标签管理
  tagManage: {
    // 用户标签一、二级分类相关接口（TP5）
    getUserTagSortList: function (params) {
      return new Promise(function (resolve, reject) {
        mrzzapiCM.getAjax("post", "user_tag_sort/getList", params).then(resolve, reject);
      })
    },
    // 分页获取头衔列表
    getTitleList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "titleTag/getPageList", params).then(resolve, reject);
      })
    },
    // 新增或修改头衔
    addOrUpTitle: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "titleTag/addOrUp", params).then(resolve, reject);
      })
    },
    // 获取头衔详情
    getTitleDetail: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "titleTag/getDetails", params).then(resolve, reject);
      })
    },
    // 设置头衔上下线
    getTitleStatus: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "titleTag/setOnlineOrOffline", params).then(resolve, reject);
      })
    },
    // 分页获取标签列表（TP5）
    getTagList: function (params) {
      return new Promise(function (resolve, reject) {
        mrzzapiCM.getAjax("post", "label_table/getPageList", params).then(resolve, reject);
      })
    },
    // 获取所有用户标签（TP5）
    getAllTagList: function (params) {
      return new Promise(function (resolve, reject) {
        mrzzapiCM.getAjax("post", "label_table/getList", params).then(resolve, reject);
      })
    },
    // 新增或修改标签（TP5，内置企微同步）
    addOrUpTag: function (params) {
      return new Promise(function (resolve, reject) {
        mrzzapiCM.getAjax("post", "label_table/addOrUp", params).then(resolve, reject);
      })
    },
    // 获取标签详情（TP5）
    getTagDetail: function (params) {
      return new Promise(function (resolve, reject) {
        mrzzapiCM.getAjax("get", "label_table/getDetails", params).then(resolve, reject);
      })
    },
    // 获取标签下所有用户数据
    getFansTag: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "fansTag/getList", params).then(resolve, reject);
      })
    },
    // 给用户打标签
    addFansTag: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "fansTag/add", params).then(resolve, reject);
      })
    },
    // 批量删除用户标签
    delFansTag: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "fansTag/delTag", params).then(resolve, reject);
      })
    },
    // 批量删除用户标签
    delFansTag: function (params) {
      return new Promise(function (resolve, reject) {
        if (isTest) {
          var data = {}
          resolve({
            err: 0,
            data: data
          });
        } else {
          subapiCM.getAjax("post", "fansTag/delTag", params).then(resolve, reject);
        }
      })
    },
    // 分页获取稿件标签列表
    getContributeKinds: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "theme/getPageList", params).then(resolve, reject);
      })
    },
    // 删除稿件标签
    delTheme: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "theme/delTheme", params).then(resolve, reject);
      })
    },
    // 新增或修改稿件标签
    addOrUpTheme: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "theme/addOrUp", params).then(resolve, reject);
      })
    },
    // 获取稿件标签详情
    getThemeDetail: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "theme/getDetails", params).then(resolve, reject);
      })
    },
    // 分页获取rmf标签列表
    getRfmTagPageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "rfmTag/getPageList", params).then(resolve, reject);
      })
    },
    // 新增或编辑rmf标签
    addOrUpRfmTag: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "rfmTag/addOrUp", params).then(resolve, reject);
      })
    },
    // 删除rmf标签
    delRfmTag: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "rfmTag/delRfmTag", params).then(resolve, reject);
      })
    },
    // 删除rmf标签
    getRfmTagDetails: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "rfmTag/getDetails", params).then(resolve, reject);
      })
    },
  },
  //隐私管理
  privacyManage: {
    // 新增或修改隐私条款
    addOrUpPrivacy: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "privacyUse/addOrUp", params).then(resolve, reject);
      })
    },
    // 详情
    getPrivacyDetail: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "privacyUse/getDetails", params).then(resolve, reject);
      })
    },
  },
  //预约管理
  bookingManage: {
    // 发奖【id：新品预约记录id】
    setLotteryStatus: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "exchangeGifts/setLotteryStatus", params).then(resolve, reject);
      })
    },
    // 新品预约发奖，获取已发奖数量【giftId：新品id】
    getAwardedNumber: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "exchangeGifts/getAwardedNumber", params).then(resolve, reject);
      })
    },
    // 删除按钮配置
    delNewOrderButton: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "newOrderButton/delNewOrderButton", params).then(resolve, reject);
      })
    },
    // 新增或修改新品
    addOrUpNewOrderButton: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "newOrderButton/addOrUp", params).then(resolve, reject);
      })
    },
    // 获取新品详情
    getDetailsNewOrderButton: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "newOrderButton/selectDetails", params).then(resolve, reject);
      })
    },
    // 获取新品预约、护理预约按钮
    getPageListNewOrderButton: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "newOrderButton/getPageList", params).then(resolve, reject);
      })
    },
    // 新增或修改新品
    addOrUpNewOrderGoods: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "newOrderGoods/addOrUp", params).then(resolve, reject);
      })
    },
    // 删除新品
    delNewOrderGoods: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "newOrderGoods/delNewOrderGoods", params).then(resolve, reject);
      })
    },
    // 导出新品预约记录
    exportNewOrderData: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "newOrderGoods/exportNewOrderData", params, 'blob').then(resolve, reject);
      })
    },
    // 获取新品详情
    getDetailsNewOrderGoods: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "newOrderGoods/getDetails", params).then(resolve, reject);
      })
    },
    // 获取新品列表
    getPageListNewOrderGoods: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "newOrderGoods/getPageList", params).then(resolve, reject);
      })
    },
    // 获取护理预约列表
    getPageListNursingOrderDeploy: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "nursingOrderDeploy/getPageList", params).then(resolve, reject);
      })
    },
    // 获取护理预约详情
    getDetailsNursingOrderDeploy: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "nursingOrderDeploy/getDetails", params).then(resolve, reject);
      })
    },
    // 新增或修改护理预约
    addOrUpNursingOrderDeploy: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "nursingOrderDeploy/addOrUp", params).then(resolve, reject);
      })
    },
    // 删除护理预约
    delNursingOrderDeploy: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "nursingOrderDeploy/delNursingOrderDeploy", params).then(resolve, reject);
      })
    },
    // 导出护理预约记录
    exportNursingOrderDeploy: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "nursingOrderDeploy/exportNewOrderData", params, 'blob').then(resolve, reject);
      })
    },
  },
  //topLogo管理
  logoManage: {
    // 分页获取企微海报列表
    getWeChatQrCodePageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "businessWeChatQrCode/getPageList", params).then(resolve, reject);
      })
    },
    // 新增或修改企微海报
    addOrUpWeChatQrCode: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "businessWeChatQrCode/addOrUp", params).then(resolve, reject);
      })
    },
    // 删除企微海报
    delWeChatQrCode: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "businessWeChatQrCode/delTheme", params).then(resolve, reject);
      })
    },
    // 获取企微海报详情
    getWeChatQrCodeDetail: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "businessWeChatQrCode/getDetails", params).then(resolve, reject);
      })
    },
    // 分页获取首页弹窗列表
    getHomePopUpPageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "homePopUp/getPageList", params).then(resolve, reject);
      })
    },
    // 新增或修改首页弹窗
    addOrUpHomePopUp: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "homePopUp/addOrUp", params).then(resolve, reject);
      })
    },
    // 删除首页弹窗
    delHomePopUp: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "homePopUp/delMainCarousel", params).then(resolve, reject);
      })
    },
    // 获取首页弹窗详情
    getHomePopUpDetail: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "homePopUp/selectDetails", params).then(resolve, reject);
      })
    },
    // 设置首页弹窗上下线
    setHomePopUpLine: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "homePopUp/setOnlineOrOffline", params).then(resolve, reject);
      })
    },
    // 分页获取小程序分享图列表
    getAppletSharePageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "appletShare/getPageList", params).then(resolve, reject);
      })
    },
    // 新增或修改小程序分享图
    addOrUpAppletShare: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "appletShare/addOrUp", params).then(resolve, reject);
      })
    },
    // 删除小程序分享图
    delAppletShare: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "appletShare/delAppletShare", params).then(resolve, reject);
      })
    },
    // 获取小程序分享图详情
    getAppletShareDetail: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "appletShare/selectDetails", params).then(resolve, reject);
      })
    },
    // 设置小程序分享图上下线
    setAppletShareStatus: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "appletShare/setOnlineOrOffline", params).then(resolve, reject);
      })
    },
    // 分页获取logo列表
    getLogoPageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "logoIcon/getPageList", params).then(resolve, reject);
      })
    },
    // 新增或修改logo
    addOrUpLogo: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "logoIcon/addOrUp", params).then(resolve, reject);
      })
    },
    // 删除logo
    delLogoIcon: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "logoIcon/delLogoIcon", params).then(resolve, reject);
      })
    },
    // 获取logo详情
    getLogoDetail: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "logoIcon/getDetails", params).then(resolve, reject);
      })
    },
    // 设置LOGO上下线
    setLogoStatus: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "logoIcon/setOnlineOrOffline", params).then(resolve, reject);
      })
    },
    // 获取品牌故事和行业资讯列表
    getBrandList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "brand/getPageList", params).then(resolve, reject);
      })
    },
    // 新增或修改品牌背景图
    addOrUpBrandPic: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "brand/addOrUp", params).then(resolve, reject);
      })
    },
    // 获取品牌或资讯背景图详情
    getBrandPicDetail: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "brand/getDetails", params).then(resolve, reject);
      })
    },
  },
  //用户反馈（PHP 后端 API）
  userFeedback: {
    // 分页获取产品反馈列表
    getListFeedback: function (params) {
      return mrzzapiCM.getAjax('post', 'feedback/getPageList', params)
    },
    // 删除产品反馈
    delFeedback: function (params) {
      return mrzzapiCM.getAjax('post', 'feedback/delFeedback', params)
    },
    // 获取反馈详情
    getDetailFeedback: function (params) {
      return mrzzapiCM.getAjax('post', 'feedback/getDetail', params)
    },
    // 人工回复反馈
    addFeedbackReply: function (params) {
      return mrzzapiCM.getAjax('post', 'feedback/addFeedbackReply', params)
    },
    // 获取自动回复列表
    getListAutoReply: function (params) {
      return mrzzapiCM.getAjax('post', 'auto_reply/getList', params)
    },
    // 修改自动回复状态
    setStatus: function (params) {
      return mrzzapiCM.getAjax('post', 'auto_reply/setStatus', params)
    },
    // 获取自动回复内容列表
    getListAutoReplyContent: function (params) {
      return mrzzapiCM.getAjax('post', 'auto_reply_content/getList', params)
    },
    // 获取自动回复详情
    getDetailAutoReplyContent: function (params) {
      return mrzzapiCM.getAjax('get', 'auto_reply_content/getDetails', params)
    },
    // 删除自动回复内容
    delAutoReplyContent: function (params) {
      return mrzzapiCM.getAjax('post', 'auto_reply_content/delAutoReplyContent', params)
    },
    // 新增或修改自动回复内容
    addOrUpAutoReplyContent: function (params) {
      return mrzzapiCM.getAjax('post', 'auto_reply_content/addOrUp', params)
    },
    // 选择使用
    setStatusOnlineOrOffline: function (params) {
      return mrzzapiCM.getAjax('post', 'auto_reply_content/setStatusOnlineOrOffline', params)
    },
    // 导出反馈（PHP 后端返回 CSV）
    exportFeedback: function (params) {
      return mrzzapiCM.getAjax('post', 'feedback/exportFeedback', params, 'blob')
    },
    // 获取未回复反馈数（用于左侧菜单角标，PHP 后端 ISSUE-137）
    getUnrepliedCount: function (params) {
      return mrzzapiCM.getAjax('post', 'feedback/getUnrepliedCount', params)
    },
    // 获取评论举报列表
    getReplyReportPageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "replyReport/getPageList", params).then(resolve, reject);
      })
    },
    // 删除举报
    delReplyReport: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "replyReport/delReplyReport", params).then(resolve, reject);
      })
    },
    // 获取举报详情
    getReplyReportDetails: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "replyReport/getDetails", params).then(resolve, reject);
      })
    },
  },
  //活动管理
  activityManage: {
    // 导入抽奖中奖记录
    importExcelToUpdate: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "awardedRecord/importExcelToUpdate", params, 'blob').then(resolve, reject);
      })
    },
    // 绑定短链
    bindingUrlLink: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "appletShortUrl/getAppletShortUrlLink", params).then(resolve, reject);
      })
    },
    // 分页去重获取快递公司列表
    getCompanyPageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "awardedRecord/getCompanyPageList", params).then(resolve, reject);
      })
    },
    // 分页去重获取快递单号列表
    getOrderPageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "awardedRecord/getOrderPageList", params).then(resolve, reject);
      })
    },
    // 获取活动申请通知
    getApplyCount: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "activityApply/getApplyCount", params).then(resolve, reject);
      })
    },
    // 导出问卷记录
    exportReplyOneLevel: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "questionnaireSurvey/exportReplyOneLevel", params, 'blob').then(resolve, reject);
      })
    },
    // 导出排行榜活动排名记录
    exportRankingRecord: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "contributionRecord/exportRanking", params, 'blob').then(resolve, reject);
      })
    },
    // 发送消息通知
    addInfoActivityApply: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "activityApply/addInfo", params).then(resolve, reject);
      })
    },
    // 获取活动申请详情
    getActivityApplyDetails: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "activityApply/getDetails", params).then(resolve, reject);
      })
    },
    // 获取活动申请列表
    getActivityApplyPageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "activityApply/selectPageList", params).then(resolve, reject);
      })
    },
    // 手动核销接口
    setAwardedByWriteOff: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "awardedRecord/setAwardedByWriteOff", params).then(resolve, reject);
      })
    },
    // 新增或修改24好玩分享
    addOrUpTwentyFourShare: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "twentyFourShare/addOrUp", params).then(resolve, reject);
      })
    },
    // 新增或修改24好玩分享
    setOnlineOrOfflineTwentyFourShare: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "twentyFourShare/setOnlineOrOffline", params).then(resolve, reject);
      })
    },
    // 删除24好玩分享
    delTwentyFourShare: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "twentyFourShare/delTwentyFourShare", params).then(resolve, reject);
      })
    },
    // 获取24好玩分享列表
    getTwentyFourSharePageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "twentyFourShare/getPageList", params).then(resolve, reject);
      })
    },
    // 获取24好玩分享详情
    getTwentyFourShareDetails: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "twentyFourShare/getDetails", params).then(resolve, reject);
      })
    },
    // 获取拉新商品详情
    getPullNewGoodsDetails: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "pullNewGoods/getDetails", params).then(resolve, reject);
      })
    },
    // 删除拉新活动商品
    delPullGoods: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "pullNewGoods/delRankingAward", params).then(resolve, reject);
      })
    },
    // 新增拉新活动商品
    addOrUpPullGoods: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "pullNewGoods/addOrUp", params).then(resolve, reject);
      })
    },
    // 分页获取活动列表
    getPullGoodsPageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "pullNewGoods/getPageList", params).then(resolve, reject);
      })
    },
    // 获取签到列表
    getSignInList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "signIn/getPageList", params).then(resolve, reject);
      })
    },
    // 获取签到规则列表
    getsignRuleList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "signRule/getSignList", params).then(resolve, reject);
      })
    },
    // 新增或修改签到规则
    addOrUpSignRule: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "signRule/addOrUp", params).then(resolve, reject);
      })
    },
    // 获取签到规则详情
    getSignRuleDetails: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "signRule/getDetails", params).then(resolve, reject);
      })
    },
    // 分页获取活动列表（PHP 重做 Java activity/getPageList · 严格按 ActivityServiceImpl#getPageList 行为）
    // PHP 返回 {code:1,data,msg}，统一转为 Java 风格 {err:0,data,msg} 供 vue 消费
    getActivityPageList: function (params) {
      return new Promise(function (resolve, reject) {
        mrzzapiCM.getAjax("post", "zfs/activity_api/getPageList", params).then(function (res) {
          resolve(res && res.code === 1
            ? { err: 0, msg: res.msg, data: res.data }
            : { err: 1, msg: res && res.msg, data: null })
        }, reject);
      })
    },
    // 分页获取奖品列表（PHP 重做 Java prizeInformation/getPageList，refs ISSUE-173）
    // PHP 返回 {code:1,data,msg}，统一转为 Java 风格 {err:0,data,msg} 供 vue 消费
    getPrizePageList: function (params) {
      return new Promise(function (resolve, reject) {
        mrzzapiCM.getAjax("post", "api/prize_information/getPageList", params).then(function (res) {
          resolve(res && res.code === 1
            ? { err: 0, msg: res.msg, data: res.data }
            : { err: 1, msg: res && res.msg, data: null })
        }, reject);
      })
    },
    // 分页获取拉新记录
    getFansList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "activity/getFansList", params).then(resolve, reject);
      })
    },
    // 新增或修改奖品（refs ISSUE-173 切流 PHP）
    addOrUpPrize: function (params) {
      return new Promise(function (resolve, reject) {
        mrzzapiCM.getAjax("post", "api/prize_information/addOrUp", params).then(function (res) {
          resolve(res && res.code === 1
            ? { err: 0, msg: res.msg, data: res.data }
            : { err: 1, msg: res && res.msg, data: null })
        }, reject);
      })
    },
    // 获取奖品详情（refs ISSUE-173 切流 PHP）
    getDetailsPrize: function (params) {
      return new Promise(function (resolve, reject) {
        mrzzapiCM.getAjax("get", "api/prize_information/getDetails", params).then(function (res) {
          resolve(res && res.code === 1
            ? { err: 0, msg: res.msg, data: res.data }
            : { err: 1, msg: res && res.msg, data: null })
        }, reject);
      })
    },
    // 删除奖品（refs ISSUE-173 切流 PHP）
    delPrizeInformation: function (params) {
      return new Promise(function (resolve, reject) {
        mrzzapiCM.getAjax("post", "api/prize_information/delPrizeInformation", params).then(function (res) {
          resolve(res && res.code === 1
            ? { err: 0, msg: res.msg, data: res.data }
            : { err: 1, msg: res && res.msg, data: null })
        }, reject);
      })
    },
    // 导出中奖记录（PHP 重做 Java awardedRecord/exportAwarded · 22 列原版 + 用户手机号 + 6 个 POS 会员字段，共 29 列）
    exportAwarded: function (params) {
      return new Promise(function (resolve, reject) {
        mrzzapiCM.getAjax("post", "zfs/awarded_record_api/exportAwarded", params, 'blob').then(resolve, reject);
      })
    },
    // 删除活动
    delActivity: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "activity/delActivity", params).then(resolve, reject);
      })
    },
    // 获取活动详情
    getActivityDetails: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "activity/selectDetailsById", params).then(resolve, reject);
      })
    },
    // 新增或修改活动
    addOrUpActivity: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "activity/addOrUp", params).then(resolve, reject);
      })
    },
    // 获取所有门店
    getStoreList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "store/getPageList", params).then(resolve, reject);
      })
    },
    // 分页获取排行榜列表
    getRankingPageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "rankingAward/getPageList", params).then(resolve, reject);
      })
    },
    // 获取排行榜列表
    getRankingList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "activity/getList", params).then(resolve, reject);
      })
    },
    // 获取排行榜配置列表
    getRankingAwardList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "rankingAward/getPageList", params).then(resolve, reject);
      })
    },
    // 获取本次活动下最新的奖励信息值
    getNewsAwarded: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "rankingAward/getNewsAwarded", params).then(resolve, reject);
      })
    },
    // 获取排行榜配置详情
    getDetailRankingAward: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "rankingAward/getDetails", params).then(resolve, reject);
      })
    },
    // 获取排行榜名单
    getRankingListByLimit: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "contributionRecord/getRankingListByLimit", params).then(resolve, reject);
      })
    },
    // 新增排名奖励
    addOrUpRankingAward: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "rankingAward/addOrUp", params).then(resolve, reject);
      })
    },
    // 发放奖品
    sendAwarded: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "rankingAward/sendAwarded", params).then(resolve, reject);
      })
    },
    // 删除排行榜
    delRankingAward: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "rankingAward/delRankingAward", params).then(resolve, reject);
      })
    },
    // 获取直播列表
    getLivePageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "liveBroadcast/selectPageList", params).then(resolve, reject);
      })
    },
    // 删除直播列表
    delLiveBroadcast: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "liveBroadcast/delLiveBroadcast", params).then(resolve, reject);
      })
    },
    // 新增或修改直播
    addOrUpLive: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "liveBroadcast/addOrUp", params).then(resolve, reject);
      })
    },
    // 获取直播详情
    getLiveDetails: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "liveBroadcast/selectDetails", params).then(resolve, reject);
      })
    },
    // 设置直播上下线
    setLiveOnlineOrOffline: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "liveBroadcast/setOnlineOrOffline", params).then(resolve, reject);
      })
    },
    // 获取直播中奖清单
    liveLotteryrecordList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "liveLotteryrecord/selectPageList", params).then(resolve, reject);
      })
    },    // 获取直播中奖详情
    liveLotteryGetDetail: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "liveLotteryrecord/getDetail", params).then(resolve, reject);
      })
    },    // 删除一条直播中奖记录
    liveLotteryDel: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "liveLotteryrecord/delLiveLotteryrecord", params).then(resolve, reject);
      })
    },    // 新增或修改直播中奖记录
    liveLotteryAddOrUp: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "liveLotteryrecord/addOrUp", params).then(resolve, reject);
      })
    },
    // 导出直播中奖记录
    exportLiveLotteryrecord: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "liveLotteryrecord/exportLiveLotteryrecord", params, 'blob').then(resolve, reject);
      })
    },
    // 设置为回放
    setPlayback: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "liveBroadcast/setPlayback", params).then(resolve, reject);
      })
    },
    // 分页获取惊喜配置列表
    getSurprisePageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "surpriseActivities/getPageList", params).then(resolve, reject);
      })
    },
    // 新增或修改配置
    addOrUpSurprise: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "surpriseActivities/addOrUp", params).then(resolve, reject);
      })
    },
    // 新增或修改配置
    getSurpriseDetails: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "surpriseActivities/getDetails", params).then(resolve, reject);
      })
    },
    // 删除惊喜配置
    delSurpriseActivities: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "surpriseActivities/delSurpriseActivities", params).then(resolve, reject);
      })
    },
    // 删除惊喜配置
    setSurpriseOnlineOrOffline: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "surpriseActivities/setOnlineOrOffline", params).then(resolve, reject);
      })
    },
    // 设置活动上下线
    setActivityOnlineOrOffline: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "activity/setOnlineOrOffline", params).then(resolve, reject);
      })
    },
    // 获取rfm人群标签
    getRfmTagList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "rfmTag/getList", params).then(resolve, reject);
      })
    },
    // 分页获取中奖记录
    getAwardedRecordPageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "awardedRecord/selectPageList", params).then(resolve, reject);
      })
    },
    // 分页获取集赞记录
    getPraiseRecordPageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "activityPraise/selectPageList", params).then(resolve, reject);
      })
    },
    // 分页获取砍价记录
    getHaggleRecordPageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "activity/getHaggleRecordPageList", params).then(resolve, reject);
      })
    },
    // 分页获取24好玩游戏列表
    getTwentyFourFunPageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "twentyFourFun/selectPageList", params).then(resolve, reject);
      })
    },
    // 新增或修改24好玩活动
    addOrUpTwentyFourFun: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "twentyFourFun/addOrUp", params).then(resolve, reject);
      })
    },
    // 删除24好玩活动
    delTwentyFourFun: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "twentyFourFun/delTwentyFourFun", params).then(resolve, reject);
      })
    },
    // 24好玩活动上下线
    setGameStatus: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "twentyFourFun/setGameStatus", params).then(resolve, reject);
      })
    },
    // 24好玩活动详情
    getDetailsTwentyFourFun: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "twentyFourFun/getDetails", params).then(resolve, reject);
      })
    },
    // 分页获取分享链路记录
    getSharePullNewPageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "activityShareClick/getPageList", params).then(resolve, reject);
      })
    },
    // 导出拉新关系链路
    exportFansRelationAwarded: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "fans/exportRelationAwarded", params, 'blob').then(resolve, reject);
      })
    },
    // 导出中奖关系链路记录
    exportRelationAwarded: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "awardedRecord/exportRelationAwarded", params, 'blob').then(resolve, reject);
      })
    },
    // 导出分享链路记录
    exportActivityShareClick: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "activityShareClick/export", params, 'blob').then(resolve, reject);
      })
    },
    // 导出砍价记录
    exportBargainReport: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "activity/exportHaggle", params, 'blob').then(resolve, reject);
      })
    },
    // 导出拼团记录
    exportCollage: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "collageRecord/exportCollage", params, 'blob').then(resolve, reject);
      })
    },
    // 导出集赞记录
    exportPraiseRecord: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "activityPraise/export", params, 'blob').then(resolve, reject);
      })
    },
    // 导出竖向导出砍价助力记录
    exportVertical: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "productHaggleHelp/exportVertical", params, 'blob').then(resolve, reject);
      })
    },
    // 导出拼团助力数据
    exportCollageRecord: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "collageRecord/export", params, 'blob').then(resolve, reject);
      })
    },
    // 游戏banner图相关接口
    // 分页获取列表
    getGameCarouselList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "gameCarousel/getPageList", params).then(resolve, reject);
      })
    },
    // 新增或修改
    addOrUpGameCarousel: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "gameCarousel/addOrUp", params).then(resolve, reject);
      })
    },
    // 上下线
    setGameStatusCarousel: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "gameCarousel/setOnlineOrOffline", params).then(resolve, reject);
      })
    },
    // 删除
    delOrUpGameCarousel: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "gameCarousel/delGameCarousel", params).then(resolve, reject);
      })
    },
    // 获取详情
    getGameCarousel: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "gameCarousel/getDetails", params).then(resolve, reject);
      })
    },
    // 话题中心相关接口
    // 分页获取列表
    getTopiclList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "topicContent/selectPageList", params).then(resolve, reject);
      })
    },
    // 新增或修改
    addOrUpTopic: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "topicContent/addOrUp", params).then(resolve, reject);
      })
    },
    // 上下线
    setTopicStatusCarousel: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "topicContent/setOnlineOrOffline", params).then(resolve, reject);
      })
    },
    // 删除
    delOrUpTopic: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "topicContent/delTopicContent", params).then(resolve, reject);
      })
    },
    // 获取详情
    getTopic: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "topicContent/selectDetails", params).then(resolve, reject);
      })
    },
    //分页获取活跃排行榜配置列表
    getLiveRankingList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "integralTop/getPageList", params).then(resolve, reject);
      })
    },
    //新增或修改活跃排行榜配置列表
    addOrUpLiveRanking: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "integralTop/addOrUp", params).then(resolve, reject);
      })
    },
    //删除活跃排行榜配置
    delLiveRanking: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "integralTop/delIntegralTop", params).then(resolve, reject);
      })
    },
    // 获取活跃排行榜配置详情
    getLiveRanking: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "integralTop/getDetail", params).then(resolve, reject);
      })
    },
    // 获取活跃总排行前100名
    getLiveRankingTop: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "integralTop/getTop", params).then(resolve, reject);
      })
    },
    // 获取某个用户的当前活跃排名
    getLiveRankingByOpenid: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "integralTop/getTopByOpenid", params).then(resolve, reject);
      })
    },
    // 获取活跃排行榜名单
    getTopList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "activityIntegralTop/getTop", params).then(resolve, reject);
      })
    },
    // 导出活跃排行榜活动排名记录
    exportIntegralTop: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "activityIntegralTop/exportIntegralTop", params, 'blob').then(resolve, reject);
      })
    },
  },
  //第三方数据管理
  thirdManage: {
    // 获取同步状态
    getSyncStatus: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "enterpriseWechatCustomerBase/getSyncStatus", params).then(resolve, reject);
      })
    },
    // 获取客户群详情
    getDetailsCustomerBaseGroup: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "customerBaseGroup/getDetails", params).then(resolve, reject);
      })
    },
    // 删除客户群组
    delCustomerBaseGroup: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "customerBaseGroup/delBrand", params).then(resolve, reject);
      })
    },
    // 新增或修改客户群组
    addOrUpCustomerBaseGroup: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "customerBaseGroup/addOrUp", params).then(resolve, reject);
      })
    },
    // 获取客户群组列表
    getListCustomerBaseGroup: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "customerBaseGroup/getList", params).then(resolve, reject);
      })
    },
    // 分页获取企业微信标签列表
    getPageListWechatTagBase: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "enterpriseWechatTagBase/getPageList", params).then(resolve, reject);
      })
    },
    // 获取企业微信标签列表
    getListWechatTagBase: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "enterpriseWechatTagBase/getList", params).then(resolve, reject);
      })
    },
    // 获取企业微信标签详情
    getDetailsWechatTagBase: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "enterpriseWechatTagBase/getDetails", params).then(resolve, reject);
      })
    },
    // 获取企业微信标签同步状态
    getSyncWechatTagStatus: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "enterpriseWechatTagBase/getSyncStatus", params).then(resolve, reject);
      })
    },
    // 同步最新企业微信标签信息
    syncDataWechatTagBase: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "enterpriseWechatTagBase/syncData", params).then(resolve, reject);
      })
    },
    // 分页获取客户群组列表
    getPageListCustomerBaseGroup: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "customerBaseGroup/getPageList", params).then(resolve, reject);
      })
    },
    // 同步最新企业微信客户群信息
    syncDataWechatCustomerBase: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "enterpriseWechatCustomerBase/syncData", params).then(resolve, reject);
      })
    },
    // 获取客户群列表
    getListWechatCustomerBase: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "enterpriseWechatCustomerBase/getList", params).then(resolve, reject);
      })
    },
    // 分页获取客户群列表
    getPageListWechatCustomerBase: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "enterpriseWechatCustomerBase/getPageList", params).then(resolve, reject);
      })
    },
    // 获取客户群详情
    getDetailsWechatCustomerBase: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "enterpriseWechatCustomerBase/getDetails", params).then(resolve, reject);
      })
    },
    // 分页获取企微二维码列表
    getPageListWechatQrCode: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "enterpriseWechatQrCode/getPageList", params).then(resolve, reject);
      })
    },
    // 企业微信二维码上下线
    setOnlineOrOfflineWechatQrCode: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "enterpriseWechatQrCode/setOnlineOrOffline", params).then(resolve, reject);
      })
    },
    // 删除企业微信二维码
    delEnterpriseWechatQrCode: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "enterpriseWechatQrCode/delEnterpriseWechatQrCode", params).then(resolve, reject);
      })
    },
    // 获取企业微信二维码详情
    getDetailsWechatQrCode: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "enterpriseWechatQrCode/getDetails", params).then(resolve, reject);
      })
    },
    // 新增或修改企业微信二维码
    addOrUpWechatQrCode: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "enterpriseWechatQrCode/addOrUp", params).then(resolve, reject);
      })
    },
    // 新增或修改企微成员
    addOrUpWechatMember: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "enterpriseWechatMember/addOrUp", params).then(resolve, reject);
      })
    },
    // 删除企微成员
    delEnterpriseWechatMember: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "enterpriseWechatMember/delEnterpriseWechatMember", params).then(resolve, reject);
      })
    },
    // 获取企微成员详情
    getDetailsWechatMember: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "enterpriseWechatMember/getDetails", params).then(resolve, reject);
      })
    },
    // 分页获取企微成员列表
    getPageListWechatMember: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "enterpriseWechatMember/getPageList", params).then(resolve, reject);
      })
    },
    // 设置上线或下线企微成员
    setOnlineOrOfflineWechatMember: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "enterpriseWechatMember/setOnlineOrOffline", params).then(resolve, reject);
      })
    },
    // 导出系列销售数据
    exportSeriesSales: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "offlineSeries/exportSeriesSales", params, 'blob').then(resolve, reject);
      })
    },
    // 导出系列产品销售数据
    exportSeriesProduct: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "offlineProduct/exportSeriesProduct", params, 'blob').then(resolve, reject);
      })
    },
    // 导出新品/明星品销售数据
    exportNewProductOrStarProduct: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "offlineProduct/exportNewProductOrStarProduct", params, 'blob').then(resolve, reject);
      })
    },
    // 分页获取系列列表
    getOfflineSeriesPageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "offlineSeries/getPageList", params).then(resolve, reject);
      })
    },
    // 获取系列列表
    getOfflineSeriesList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "offlineSeries/getList", params).then(resolve, reject);
      })
    },
    // 上下线系列
    setOnlineOrOfflineOfflineSeries: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "offlineSeries/setOnlineOrOffline", params).then(resolve, reject);
      })
    },
    // 删除系列
    delOfflineSeries: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "offlineSeries/delOfflineSeries", params).then(resolve, reject);
      })
    },
    // 获取系列详情
    getOfflineSeriesDetails: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "offlineSeries/getDetails", params).then(resolve, reject);
      })
    },
    // 新增/修改系列
    addOrUpOfflineSeries: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "offlineSeries/addOrUp", params).then(resolve, reject);
      })
    },
    // 获取线下产品详情
    getOfflineProductsDetails: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "offlineProduct/getDetails", params).then(resolve, reject);
      })
    },
    // 上下线线下产品
    setOnlineOrOfflineOfflineProducts: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "offlineProduct/setOnlineOrOffline", params).then(resolve, reject);
      })
    },
    // 新增/修改线下产品
    addOrUpOfflineProducts: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "offlineProduct/addOrUp", params).then(resolve, reject);
      })
    },
    // 删除线下产品
    delOfflineProducts: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "offlineProduct/delOfflineProducts", params).then(resolve, reject);
      })
    },
    // 分页获取新品/明星品列表
    getOfflineProductPageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "offlineProduct/getPageList", params).then(resolve, reject);
      })
    },
    // 分页获取公众号积分商城兑换记录
    getMemberChangeList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "queryBingKun/getMemberChangeList", params).then(resolve, reject);
      })
    },
    // 导出获取公众号兑换记录
    exportExchange: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "queryBingKun/exportExchange", params, 'blob').then(resolve, reject);
      })
    },
    // 日常销售数据
    getDailyData: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "queryBingKun/getDailyData", params).then(resolve, reject);
      })
    },
    // 导出门店销售数据
    exportStoreSales: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "queryBingKun/exportStoreSales", params, 'blob').then(resolve, reject);
      })
    },
    // 分页获取中奖记录
    getAwardedRecordPageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "awardedRecord/selectPageList", params).then(resolve, reject);
      })
    },
    // 分页获取集赞记录
    getPraiseRecordPageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "activityPraise/selectPageList", params).then(resolve, reject);
      })
    },
    // 分页获取砍价记录
    getHaggleRecordPageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "activity/getHaggleRecordPageList", params).then(resolve, reject);
      })
    },
    // 分页获取24好玩游戏列表
    getTwentyFourFunPageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "twentyFourFun/selectPageList", params).then(resolve, reject);
      })
    },
    // 新增或修改24好玩活动
    addOrUpTwentyFourFun: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "twentyFourFun/addOrUp", params).then(resolve, reject);
      })
    },
    // 删除24好玩活动
    delTwentyFourFun: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "twentyFourFun/delTwentyFourFun", params).then(resolve, reject);
      })
    },
    // 24好玩活动上下线
    setGameStatus: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "twentyFourFun/setGameStatus", params).then(resolve, reject);
      })
    },
    // 24好玩活动详情
    getDetailsTwentyFourFun: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "twentyFourFun/getDetails", params).then(resolve, reject);
      })
    },
    // 分页获取分享链路记录
    getSharePullNewPageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "activityShareClick/getPageList", params).then(resolve, reject);
      })
    },
    // 导出中奖关系链路记录
    exportRelationAwarded: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "awardedRecord/exportRelationAwarded", params, 'blob').then(resolve, reject);
      })
    },
    // 导出分享链路记录
    exportActivityShareClick: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "activityShareClick/export", params, 'blob').then(resolve, reject);
      })
    },
    // 导出砍价记录
    exportBargainReport: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "activity/exportHaggle", params, 'blob').then(resolve, reject);
      })
    },
    // 导出拼团记录
    exportCollage: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "collageRecord/exportCollage", params, 'blob').then(resolve, reject);
      })
    },
    // 导出集赞记录
    exportPraiseRecord: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "activityPraise/export", params, 'blob').then(resolve, reject);
      })
    },
    // 导出竖向导出砍价助力记录
    exportVertical: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "productHaggleHelp/exportVertical", params, 'blob').then(resolve, reject);
      })
    },
    // 导出拼团助力数据
    exportCollageRecord: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "collageRecord/export", params, 'blob').then(resolve, reject);
      })
    },
    // 游戏banner图相关接口
    // 分页获取列表
    getGameCarouselList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "gameCarousel/getPageList", params).then(resolve, reject);
      })
    },
    // 新增或修改
    addOrUpGameCarousel: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "gameCarousel/addOrUp", params).then(resolve, reject);
      })
    },
    // 上下线
    setGameStatusCarousel: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "gameCarousel/setOnlineOrOffline", params).then(resolve, reject);
      })
    },
    // 删除
    delOrUpGameCarousel: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "gameCarousel/delGameCarousel", params).then(resolve, reject);
      })
    },
    // 获取详情
    getGameCarousel: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "gameCarousel/getDetails", params).then(resolve, reject);
      })
    },
    // 话题中心相关接口
    // 分页获取列表
    getTopiclList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "topicContent/selectPageList", params).then(resolve, reject);
      })
    },
    // 新增或修改
    addOrUpTopic: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "topicContent/addOrUp", params).then(resolve, reject);
      })
    },
    // 上下线
    setTopicStatusCarousel: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "topicContent/setOnlineOrOffline", params).then(resolve, reject);
      })
    },
    // 删除
    delOrUpTopic: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "topicContent/delTopicContent", params).then(resolve, reject);
      })
    },
    // 获取详情
    getTopic: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "topicContent/selectDetails", params).then(resolve, reject);
      })
    },

  },
  //开单助手管理
  diyCRMManage: {
    /**
     * 优惠券分组模块
     * 2023-11-24
     * by:瑚琏
     */
    // 获取列表
    getCouponGroupPageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "diycrmCouponGroup/getPageList", params).then(resolve, reject);
      })
    },
    // 获取列表（不分页）
    getCouponGroupSelectList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "diycrmCouponGroup/selectList", params).then(resolve, reject);
      })
    },
    // 新增或修改
    addOrUpCouponGroup: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "diycrmCouponGroup/addOrUp", params).then(resolve, reject);
      })
    },
    // 批量删除
    delBatchCouponGroup: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "diycrmCouponGroup/delBatch", params).then(resolve, reject);
      })
    },
    // 删除
    delCouponsGroup: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "diycrmCouponGroup/del", params).then(resolve, reject);
      })
    },
    // 获取详情
    getCouponGroupDetail: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "diycrmCouponGroup/getDetails", params).then(resolve, reject);
      })
    },

    /**
     * 优惠券配置模块
     * 2023-11-24
     * by:瑚琏
     */
    // 获取列表
    getCouponConfigPageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "diycrmCouponConfig/getPageList", params).then(resolve, reject);
      })
    },
    // 新增或修改
    addOrUpCouponConfig: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "diycrmCouponConfig/addOrUp", params).then(resolve, reject);
      })
    },
    // 删除
    delCouponConfig: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "diycrmCouponConfig/del", params).then(resolve, reject);
      })
    },
    // 批量删除
    delBatchCouponConfig: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "diycrmCouponConfig/delBatch", params).then(resolve, reject);
      })
    },
    // 获取详情
    getCouponConfigDetail: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "diycrmCouponConfig/getDetails", params).then(resolve, reject);
      })
    },

    /**
     * 优惠券发放记录模块
     * 2023-11-24
     * by:瑚琏
     */
    // 获取列表
    getCouponDetailsPageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "diycrmCouponDetails/getPageList", params).then(resolve, reject);
      })
    },
    // 导出发放记录
    exportCouponDetails: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "diycrmCouponDetails/exportDiycrmCouponDetails", params, 'blob').then(resolve, reject);
      })
    },
    // 新增发放记录
    addCouponDetails: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "diycrmCouponDetails/add", params).then(resolve, reject);
      })
    },
    // 核销发放记录
    setVerificationCouponDetails: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "diycrmCouponDetails/setVerification", params).then(resolve, reject);
      })
    },
    // 获取发放记录详情
    getCouponDetailsDetails: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "diycrmCouponDetails/getDetails", params).then(resolve, reject);
      })
    },


    /**
     * 开单助手门店配置模块
     * 2023-11-27
     * by:瑚琏
     */
    // 获取列表
    getStoreConfigPageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "diycrmStoreConfig/getPageList", params).then(resolve, reject);
      })
    },
    // 新增或修改门店配置
    addOrUpStoreConfig: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "diycrmStoreConfig/addOrUp", params).then(resolve, reject);
      })
    },
    // 删除门店配置
    delStoreConfig: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "diycrmStoreConfig/del", params).then(resolve, reject);
      })
    },
    // 获取门店配置详情
    getStoreConfigDetails: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "diycrmStoreConfig/getDetails", params).then(resolve, reject);
      })
    },

    /**
     * 开单助手门店清单模块
     * 2023-11-27
     * by:瑚琏
     */
    // 获取列表
    getStoreListPageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "diycrmStoreList/getPageList", params).then(resolve, reject);
      })
    },
    // 新增或修改门店清单
    addOrUpStoreList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "diycrmStoreList/addOrUp", params).then(resolve, reject);
      })
    },
    // 删除门店
    delStoreList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "diycrmStoreList/del", params).then(resolve, reject);
      })
    },
    // 获取门店详情
    getStoreListDetails: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "diycrmStoreList/getDetails", params).then(resolve, reject);
      })
    },
    // 获取门店清单列表（不分页） 
    getStoreListSelectList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "diycrmStoreList/selectList", params).then(resolve, reject);
      })
    },


    // 获取开单助手订单信息
    getPageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "wechatDiyorder/getPageList", params).then(resolve, reject);
      })
    },
    // 获取开单助手订单详情
    getDetailsByOrderno: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "wechatDiyorderproduct/getDetailsByOrderno", params).then(resolve, reject);
      })
    },
    // 导出订单记录
    exportWechatDiyorder: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "wechatDiyorder/exportWechatDiyorder", params, 'blob').then(resolve, reject);
      })
    },
  },
  //培训通
  trainManage: {
    /**
     * 日常签到记录
     */
    // 获取日常签到记录列表
    // train-daily-sign-in/page
    getDailySignInPageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "train-daily-sign-in/page", params).then(resolve, reject);
      })
    },


    /**
     * 受欢迎课程模块
     * 2023-12-19 
     * by:瑚琏
     */
    // 删除受欢迎课程
    deletePopularCourse: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "train-popular-course/delete", params).then(resolve, reject);
      })
    },
    // 批量删除受欢迎课程
    deleteBatchPopularCourse: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "train-popular-course/deleteBatch", params).then(resolve, reject);
      })
    },
    // 获取受欢迎课程列表
    getPopularCoursePageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "train-popular-course/page", params).then(resolve, reject);
      })
    },
    // 新增或修改受欢迎课程
    saveOrUpPopularCourse: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "train-popular-course/savePopularCourse", params).then(resolve, reject);
      })
    },

    /**
     * 活动模块
     * 2023-12-19 
     * by:瑚琏
     */
    // 删除打卡活动中的打卡材料
    deleteClockActivityMaterial: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "train-activity/deleteClockActivityMaterial", params).then(resolve, reject);
      })
    },
    // 根据活动ID查询打卡活动
    loadClockActivityById: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "train-activity/loadClockActivityById", params).then(resolve, reject);
      })
    },
    // 根据活动ID查询考试活动
    loadExamActivityById: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "train-activity/loadExamActivityById", params).then(resolve, reject);
      })
    },
    // 新增或修改打卡活动 type : 10
    saveOrUpdateClockActivity: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "train-activity/saveOrUpdateClockActivity", params).then(resolve, reject);
      })
    },
    // 新增或修改考试活动 type : 11
    saveOrUpdateExamActivity: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "train-activity/saveOrUpdateExamActivity", params).then(resolve, reject);
      })
    },

    /**
     * 头衔模块
     * 2023-12-19 
     * by:瑚琏
     */
    // 删除头衔
    deleteTitle: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "train-title/delete", params).then(resolve, reject);
      })
    },
    // 批量删除头衔
    batchDeleteTitle: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "train-title/deleteBatch", params).then(resolve, reject);
      })
    },
    // 分页查询头衔列表
    getTitlePageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "train-title/page", params).then(resolve, reject);
      })
    },
    // 新增或修改头衔
    addOrUpTitle: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "train-title/saveOrUpdate", params).then(resolve, reject);
      })
    },
    // 获取头衔详情
    getTitleDetail: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "train-title/detail", params).then(resolve, reject);
      })
    },
    // 获取头衔下拉选择列表（不分页）
    getTitleSelectList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "train-title/selectTitleList", params).then(resolve, reject);
      })
    },
    // 获取头衔规则下拉选择列表（不分页）
    getTitleRuleSelectList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "train-title/selectTitleRule", params).then(resolve, reject);
      })
    },

    /**
     * 头衔发放记录
     */
    // train-fans-title/page
    // 分页查询头衔的发放记录
    getTrainFansTitlePageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "train-fans-title/page", params).then(resolve, reject);
      })
    },

    // train-fans-title/delete
    // 删除头衔的发放记录
    deleteTrainFansTitle: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "train-fans-title/page", params).then(resolve, reject);
      })
    },

    // train-fans-title/deleteBatch
    // 批量删除头衔的发放记录
    deleteBatchTrainFansTitle: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "train-fans-title/page", params).then(resolve, reject);
      })
    },
    // train-fans-title/getDetail
    // 获取头衔的发放记录详情
    getTrainFansTitleDetail: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "train-fans-title/getDetail", params).then(resolve, reject);
      })
    },

    /**
     * 课程分类关联模块
     * 2023-12-05 
     * by:瑚琏
     */
    // 新增课程分类关联
    addNoticeCourseClassificationAssociatedCourses: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "train-course-classification-associated-courses/save", params).then(resolve, reject);
      })
    },
    // 删除课程分类关联
    deleteNoticeCourseClassificationAssociatedCourses: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "train-course-classification-associated-courses/delete", params).then(resolve, reject);
      })
    },

    /**
     * 公告模块
     * 2023-11-16 
     * by:瑚琏
     */
    // 获取公告列表
    getNoticePageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "train-notice/page", params).then(resolve, reject);
      })
    },
    // 新增公告
    addNotice: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "train-notice/save", params).then(resolve, reject);
      })
    },
    // 修改公告
    updateNotice: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "train-notice/update", params).then(resolve, reject);
      })
    },
    // 删除公告
    deleteNotice: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "train-notice/delete", params).then(resolve, reject);
      })
    },
    // 批量删除公告
    deleteBatchNotice: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "train-notice/deleteBatch", params).then(resolve, reject);
      })
    },
    // 获取公告详情
    getNoticeDetail: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "train-notice/detail", params).then(resolve, reject);
      })
    },

    /**
     * 课程模块
     * 2023-11-16
     * by:瑚琏
     */
    // 获取课程列表（不分页）
    getCourseSelectList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "train-course/selectList", params).then(resolve, reject);
      })
    },
    // 获取课程详情
    getCourseDetail: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "train-course/getWebCourseDetail", params).then(resolve, reject);
      })
    },
    // 获取课程列表
    getCoursePageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "train-course/page", params).then(resolve, reject);
      })
    },
    // 新增或修改课程列表
    addOrUpCourse: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "train-course/saveCourse", params).then(resolve, reject);
      })
    },
    // 删除课程
    deleteCourse: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "train-course/deleteCourseById", params).then(resolve, reject);
      })
    },
    // 批量删除课程
    deleteBatchCourse: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "train-course/deleteBatch", params).then(resolve, reject);
      })
    },
    // 复制课程
    copyTrainCourse: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "train-course/copyTrainCourse", params).then(resolve, reject);
      })
    },
    // 获取受欢迎课程列表
    getPopularCourseList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "train-course/queryPopularCourseList", params).then(resolve, reject);
      })
    },

    /**
     * 课程路线模块
     * 2023-11-30
     * by:瑚琏
     */
    // 获取课程路线列表
    getCoursePathPageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "train-course-path/page", params).then(resolve, reject);
      })
    },
    // 获取课程路线列表
    addOrUpCoursePath: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "train-course-path/saveCoursePath", params).then(resolve, reject);
      })
    },
    // 获取课程路线列表（不分页）
    getCoursePathSelectList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "train-course-path/selectCoursePath", params).then(resolve, reject);
      })
    },
    // 删除课程路线
    delCoursePath: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "train-course-path/delete", params).then(resolve, reject);
      })
    },
    // 批量删除课程路线
    deleteBatchCoursePath: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "train-course-path/deleteBatch", params).then(resolve, reject);
      })
    },
    // 获取课程路线详情
    getCoursePathDetail: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "train-course-path/getWebCoursePathDetail", params).then(resolve, reject);
      })
    },

    /**
     * 多媒体资源模块
     * 2023-11-16
     * by:瑚琏
     */
    // 获取多媒体资源选择列表（不分页）
    getMultimediaSelectPageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "train-course-multimedia/selectMultimediaList", params).then(resolve, reject);
      })
    },
    // 获取多媒体资源列表
    getMultimediaPageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "train-course-multimedia/page", params).then(resolve, reject);
      })
    },
    // 新增多媒体资源（废弃）
    addMultimedia: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "train-course-multimedia/save", params).then(resolve, reject);
      })
    },
    // 新增或修改多媒体资源
    saveWithEdit: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "train-course-multimedia/saveWithEdit", params).then(resolve, reject);
      })
    },
    // 修改多媒体资源（废弃）
    updateMultimedia: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "train-course-multimedia/update", params).then(resolve, reject);
      })
    },
    // 删除多媒体资源
    deleteMultimedia: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "train-course-multimedia/delete", params).then(resolve, reject);
      })
    },
    // 批量删除多媒体资源
    deleteBatchMultimedia: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "train-course-multimedia/deleteBatch", params).then(resolve, reject);
      })
    },
    // 获取多媒体资源详情
    getMultimediaDetail: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "train-course-multimedia/detail", params).then(resolve, reject);
      })
    },

    /**
     * 下载资源模块
     * 2023-11-16
     * by:瑚琏
     */
    // 获取下载资源选择列表（不分页）
    getDownloadSelectPageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "train-course-download/selectDownloadList", params).then(resolve, reject);
      })
    },
    // 获取下载资源列表
    getDownloadPageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "train-course-download/page", params).then(resolve, reject);
      })
    },
    // 新增或修改下载资源
    addOrUpDownload: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "train-course-download/saveWithEdit", params).then(resolve, reject);
      })
    },
    // 删除下载资源
    deleteDownload: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "train-course-download/delete", params).then(resolve, reject);
      })
    },
    // 批量删除下载资源
    deleteBatchDownload: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "train-course-download/deleteBatch", params).then(resolve, reject);
      })
    },
    // 获取下载资源详情
    getDownloadDetail: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "train-course-download/detail", params).then(resolve, reject);
      })
    },

    /**
     * 完课证书模块
     * 创建时间：2023-11-20
     * 更新时间：2023-11-20
     * by:瑚琏
     */
    // 获取完课证书选择列表（不分页）
    getCertificateSelectList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "train-certificate/selectCertificateList", params).then(resolve, reject);
      })
    },
    // 获取完课证书列表
    getCertificatePageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "train-certificate/page", params).then(resolve, reject);
      })
    },
    // 新增完课证书
    addCertificate: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "train-certificate/save", params).then(resolve, reject);
      })
    },
    // 修改完课证书
    updateCertificate: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "train-certificate/update", params).then(resolve, reject);
      })
    },
    // 删除完课证书
    deleteCertificate: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "train-certificate/delete", params).then(resolve, reject);
      })
    },
    // 批量删除完课证书
    deleteBatchCertificate: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "train-certificate/deleteBatch", params).then(resolve, reject);
      })
    },
    // 获取完课证书详情
    getCertificateDetail: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "train-certificate/detail", params).then(resolve, reject);
      })
    },

    /**
     * 完课证书发放记录模块
     */
    // 获取完课证书发放记录列表
    getCertificateRecordPageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "train-certificate-record/page", params).then(resolve, reject);
      })
    },

    /**
     * 激励模板模块
     * 创建时间：2023-11-20
     * 更新时间：2023-11-20
     * by:瑚琏
     */
    // 获取激励模板选择列表（不分页）
    getIncentiveTemplateSelectList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "train-incentive-template/selectIncentiveTemplateList", params).then(resolve, reject);
      })
    },
    // 获取激励模板列表
    getIncentiveTemplatePageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "train-incentive-template/page", params).then(resolve, reject);
      })
    },
    // 新增激励模板
    addIncentiveTemplate: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "train-incentive-template/save", params).then(resolve, reject);
      })
    },
    // 修改激励模板
    updateIncentiveTemplate: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "train-incentive-template/update", params).then(resolve, reject);
      })
    },
    // 删除激励模板
    deleteIncentiveTemplate: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "train-incentive-template/delete", params).then(resolve, reject);
      })
    },
    // 批量删除激励模板
    deleteBatchIncentiveTemplate: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "train-incentive-template/deleteBatch", params).then(resolve, reject);
      })
    },
    // 获取激励模板详情
    getIncentiveTemplateDetail: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "train-incentive-template/detail", params).then(resolve, reject);
      })
    },

    /**
     * 小程序奖品模块
     * 创建时间：2023-11-20
     * 更新时间：2023-11-20
     * by:瑚琏
     */
    // 获取小程序奖品选择列表（不分页）
    getPrizeSelectList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "train-prize/selectPrizeInfoList", params).then(resolve, reject);
      })
    },

    /**
     * 头衔模块
     * 创建时间：2023-11-20
     * 更新时间：2023-11-20
     * by:瑚琏
     */
    // 获取培训通头衔下拉列表（不分页）
    getTitleSelectList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "train-title/selectTitleList", params).then(resolve, reject);
      })
    },


    /**
     * 讲师模块
     * 2023-11-16
     * by:瑚琏
     */
    // 获取讲师选择列表（不分页）
    getLecturerSelectPageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "train-lecturer/selectLecturerList", params).then(resolve, reject);
      })
    },
    // 获取讲师列表
    getLecturerPageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "train-lecturer/page", params).then(resolve, reject);
      })
    },
    // 新增或修改讲师
    addOrUpLecturer: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "train-lecturer/saveLecturer", params).then(resolve, reject);
      })
    },
    // 删除讲师
    deleteLecturer: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "train-lecturer/delete", params).then(resolve, reject);
      })
    },
    // 批量删除讲师
    deleteBatchLecturer: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "train-lecturer/deleteBatch", params).then(resolve, reject);
      })
    },
    // 获取讲师详情
    getLecturerDetail: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "train-lecturer/getLecturerDetail", params).then(resolve, reject);
      })
    },

    /**
     * 课程分类模块
     * 2023-11-17
     * by:瑚琏
     */
    // 获取课程分类列表
    getCourseClassificationPageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "train-course-classification/page", params).then(resolve, reject);
      })
    },
    // 新增或修改课程分类
    addOrUpCourseClassification: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "train-course-classification/saveWithEdit", params).then(resolve, reject);
      })
    },
    // 删除课程分类
    deleteCourseClassification: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "train-course-classification/delete", params).then(resolve, reject);
      })
    },
    // 批量删除课程分类
    deleteBatchCourseClassification: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "train-course-classification/deleteBatch", params).then(resolve, reject);
      })
    },
    // 获取课程分类详情
    getCourseClassificationDetail: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "train-course-classification/detail", params).then(resolve, reject);
      })
    },
    // 获取课程分类列表（不分页）
    getCourseClassificationSelectList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "train-course-classification/queryClassificationAll", params).then(resolve, reject);
      })
    },


    /**
     * 试题模块
     * 2023-11-4
     * by:瑚琏
     */
    // 获取考试试题列表
    getPageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "train-questions/page", params).then(resolve, reject);
      })
    },
    // 获取考试试题列表（不分页）
    getQuestionsList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "train-questions/list", params).then(resolve, reject);
      })
    },
    // 获取考试试题详情
    getQuestionsDetail: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "train-questions/detail", params).then(resolve, reject);
      })
    },
    // 批量删除考试试题
    deleteBatchQuestions: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "train-questions/deleteBatch", params).then(resolve, reject);
      })
    },
    // 删除考试试题
    delQuestions: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "train-questions/delete", params).then(resolve, reject);
      })
    },
    // 新增考试试题
    addQuestions: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "train-questions/save", params).then(resolve, reject);
      })
    },
    // 修改考试试题
    updateQuestions: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "/train-questions/update", params).then(resolve, reject);
      })
    },
    // 根基历史试题ID获取试题详情
    // train-exam-user/loadHisQuestionById
    loadHisQuestionById: function (
      params
    ) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "train-exam-user/loadHisQuestionById", params).then(resolve, reject);
      })
    },


    /** 试题标签模块 */
    // POST /train-questions-label/delete 删除
    deleteQuestionLabel: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "train-questions-label/delete", params).then(resolve, reject);
      })
    },
    // POST /train-questions-label/deleteBatch 根据list删除
    deleteBatchQuestionLabel: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "train-questions-label/deleteBatch", params).then(resolve, reject);
      })
    },
    // POST /train-questions-label/page 分页查询
    getQuestionLabelPageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "train-questions-label/page", params).then(resolve, reject);
      })
    },
    // POST /train-questions-label/save 添加
    addQuestionLabel: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "train-questions-label/save", params).then(resolve, reject);
      })
    },
    // POST /train-questions-label/selectList web-查询所有标签
    getQuestionLabelSelectList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "train-questions-label/selectList", params).then(resolve, reject);
      })
    },
    // POST /train-questions-label/update 修改
    updateQuestionLabel: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "train-questions-label/update", params).then(resolve, reject);
      })
    },
    // post train-questions-label/detail 查询详情
    getQuestionLabelDetail: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "train-questions-label/detail", params).then(resolve, reject);
      })
    },
    /**
     * 考试模块
     * 创建时间：2023-11-15
     * 更新时间：2023-11-17
     * by:瑚琏
     */
    // 获取考试选择列表（不分页）
    getExamsSelectPageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "train-exam/loadSelectList", params).then(resolve, reject);
      })
    },
    // 获取考试列表
    getExamPageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "train-exam/page", params).then(resolve, reject);
      })
    },
    // 删除考试
    deleteExam: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "train-exam/delete", params).then(resolve, reject);
      })
    },
    // 批量删除考试
    deleteBatchExams: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "train-exam/deleteBatch", params).then(resolve, reject);
      })
    },
    // 新增或修改考试
    sendExam: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "train-exam/sendExam", params).then(resolve, reject);
      })
    },
    // 获取考试详情
    getExamDetail: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "train-exam/detail", params).then(resolve, reject);
      })
    },

    /**
     * 考试记录模块
     */
    // 获取考试记录列表
    getExamRecordPageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "train-exam-user/page", params).then(resolve, reject);
      })
    },
    // 考试记录详情
    getExamRecordDetail: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "train-exam-user/loadExamUserInfo", params).then(resolve, reject);
      })
    },

    /**
     * 错题本模块
     */
    // 获取错题本列表
    getWrongQuestionPageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "train-question-mistake/page", params).then(resolve, reject);
      })
    },


    /**
     * 活动签到模块
     * 创建时间：2023-12-28
     * 更新时间：2023-12-28
     * 前端by：瑚琏
     * 后端by：南北
     * 类型：欧诗漫消费者运营部自研
     */
    // 获取签到活动分页列表
    getActivitySignInPageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "train-activity-sign-in/page", params).then(resolve, reject);
      })
    },
    // 获取签到活动详情
    getActivitySignInDetail: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "train-activity-sign-in/getDetail", params).then(resolve, reject);
      })
    },
    // 删除签到活动
    delActivitySignIn: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "train-activity-sign-in/delete", params).then(resolve, reject);
      })
    },
    // 新增或编辑签到活动
    addOrUpActivitySignIn: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "train-activity-sign-in/saveWithEdit", params).then(resolve, reject);
      })
    },
    // 签到活动清单导出
    exportTrainActivitySignIn: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "train-activity-sign-in/exportTrainActivitySignIn", params, 'blob').then(resolve, reject);
      })
    },
    // 活动签到分页列表
    getActivitySignInRecordPageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "train-sign-in-details/page", params).then(resolve, reject);
      })
    },
    // 活动签到记录导出
    exportTrainActivitySignInRecord: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "train-sign-in-details/exportTrainSignInDetails", params, 'blob').then(resolve, reject);
      })
    },

    /** 签到活动评估问卷模块 */
    // 获取评估问卷配置
    // train-feedback-info/getDetail
    getFeedbackInfoDetail: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "train-feedback-info/getDetail", params).then(resolve, reject);
      })
    },
    // 修改评估问卷模板配置
    // train-feedback-info/update
    updateFeedbackInfo: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "train-feedback-info/update", params).then(resolve, reject);
      })
    },

    /**
     * 学习记录
     */
    // 获取学习记录列表
    // train-study-history/getPageList
    getStudyHistoryPageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "train-study-history/getPageList", params).then(resolve, reject);
      })
    },
    // 导出学习记录
    exportTrainStudyHistory: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "train-study-history/exportExcel", params, 'blob').then(resolve, reject);
      })
    },
    // 学习记录详情
    // train-study-history/detail
    getStudyHistoryDetail: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "train-study-history/detail", params).then(resolve, reject);
      })
    },


    /**
     * 朋友圈
     */
    // 获取朋友圈列表
    // friendShare/selectPageList
    getFriendSharePageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "friendShare/selectPageList", params).then(resolve, reject);
      })
    },
    // 获取朋友圈详情
    // friendShare/detail
    getFriendShareDetail: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "friendShare/detail", params).then(resolve, reject);
      })
    },

  },

  //门店管理
  storeManage: {
    /**
     * 门店活动
     * 门店BA展示二维码，用户扫码后，领取礼品
     */
    // 获取门店活动分页列表
    // storeActivity/getPageList
    getStoreActivityPageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "storeActivity/getPageList", params).then(resolve, reject);
      })
    },
    // 新增或编辑门店活动
    // storeActivity/addOrUp
    addOrUpStoreActivity: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "storeActivity/addOrUp", params).then(resolve, reject);
      })
    },
    // 删除门店活动
    // storeActivity/delete
    deleteStoreActivity: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "storeActivity/delete", params).then(resolve, reject);
      })
    },
    // 获取门店活动列表不分页
    // storeActivity/selectList
    getStoreActivitySelectList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "storeActivity/selectList", params).then(resolve, reject);
      })
    },
    // 获取门店活动详情
    // storeActivity/detail
    getStoreActivityDetail: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "storeActivity/detail", params).then(resolve, reject);
      })
    },
    // 门店活动扫码日志
    // storeActivityLog/page
    getStoreActivityLogPageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "storeActivityLog/page", params).then(resolve, reject);
      })
    },
    // 抽奖活动选择列表不分页
    // activity/selectList
    getActivitySelectList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "activity/selectList", params).then(resolve, reject);
      })
    },

    /**
     * 门店模块
     * 2023-11-17
     * by:瑚琏
     */
    //获取门店选择列表（不分页）
    getStoreSelectList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "store/getSelectList", params).then(resolve, reject);
      })
    },

    /**
     * 组织架构模块
     * 2023-11-17
     * by:瑚琏
     */
    //获取组织架构选择列表（不分页）
    getStoreSortSelectList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "storeSort/getSelectList", params).then(resolve, reject);
      })
    },

    /**
     * 角色模块
     * 创建时间：2023-11-22
     * 更新时间：2023-11-22
     * by:瑚琏
     */
    // 获取角色选择列表（不分页）
    getRoleSortSelectList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "authoritySort/getRoleSortSelectList", params).then(resolve, reject);
      })
    },
    // 角色导出
    exportUserStorerole: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "userStorerole/exportUserStorerole", params, 'blob').then(resolve, reject);
      })
    },

    //根据线下门店code获取门店线下数据
    getOffOfflineStoreData: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "queryBingKun/getOffOfflineStoreData", params).then(resolve, reject);
      })
    },
    // 导出线下门店数据
    exportOfflineStore: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "queryBingKun/exportOfflineStore", params, 'blob').then(resolve, reject);
      })
    },
    //分页获取BA分享转化率列表
    getActivityForwardPageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "activityForward/getPageList", params).then(resolve, reject);
      })
    },
    // 导出BA分享转化率列表
    exportActivityForwardRanking: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "activityForward/exportRanking", params, 'blob').then(resolve, reject);
      })
    },
    // 更新父级部门
    setParentById: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "storeSort/setParentById", params).then(resolve, reject);
      })
    },
    // 导出ba完成记录
    exportBaComplete: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "baComplete/exportComplete", params, 'blob').then(resolve, reject);
      })
    },
    //分页获取完成BA奖励列表
    getBaComplete: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "baComplete/getPageList", params).then(resolve, reject);
      })
    },
    //分页获取BA奖励列表
    getBaBasicReward: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "baBasicReward/getPageList", params).then(resolve, reject);
      })
    },
    // 新增或修改ba奖励
    addBaBasicReward: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "baBasicReward/addOrUp", params).then(resolve, reject);
      })
    },
    // 删除ba奖励
    delBaBasicReward: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "baBasicReward/delBaBasicReward", params).then(resolve, reject);
      })
    },
    // 获取ba详情
    getBaBasicRewardDetails: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "baBasicReward/getDetails", params).then(resolve, reject);
      })
    },
    // 上下线ba奖励
    setOnlineOrOfflineBaBasicReward: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "baBasicReward/setOnlineOrOffline", params).then(resolve, reject);
      })
    },
    // 绑定线下门店
    setOfflineStoreCode: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "store/setOfflineStoreCode", params).then(resolve, reject);
      })
    },
    // 更新用户具体数据权限
    fansDataAuthority: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "fansDataAuthority/addOrUp", params).then(resolve, reject);
      })
    },
    // 更新角色数据开关
    setStoreOrMiddleGroundOrDailySales: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "fans/setStoreOrMiddleGroundOrDailySales", params).then(resolve, reject);
      })
    },
    //分页获取角色列表
    getListRoleSort: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "authoritySort/getPageList", params).then(resolve, reject);
      })
    },
    // 删除角色
    delRoleSort: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "roleSort/delRole", params).then(resolve, reject);
      })
    },
    // 获取组织架构
    getUserStoreroleConnectDetails: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "userStorerole/getUserStoreroleConnectDetails", params).then(resolve, reject);
      })
    },
    // 获取手机号关联的全部角色
    getListByPhone: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "userStorerole/getListByPhone", params).then(resolve, reject);
      })
    },
    // 获取默认角色列表
    selectDefaultRolePageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "userDefaultrole/selectPageList", params).then(resolve, reject);
      })
    },
    // 更新默认角色
    upUserDefaultrole: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "userDefaultrole/upUserDefaultrole", params).then(resolve, reject);
      })
    },
    // 删除默认角色
    delUserDefaultrole: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "userDefaultrole/delUserDefaultrole", params).then(resolve, reject);
      })
    },
    // 新增或修改角色
    // addRoleSort: function (params) {
    //   return new Promise(function (resolve, reject) {
    //     subapiCM.getAjax("post", "roleSort/addOrUp", params).then(resolve, reject);
    //   })
    // },
    // 获取角色详情
    getRoleSortDetails: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "roleSort/getDetails", params).then(resolve, reject);
      })
    },
    // 部门架构绑定/解绑
    setBindUnbindStore: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "store/setBindUnbind", params).then(resolve, reject);
      })
    },
    // 获取门店分类树
    getTreeStoreSort: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "storeSort/getTree", params).then(resolve, reject);
      })
    },
    // 获取门店分类详情
    getStoreSortDetails: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "storeSort/getDetails", params).then(resolve, reject);
      })
    },
    // 获取分类父类
    getOtherList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "storeSort/getOtherList", params).then(resolve, reject);
      })
    },
    // 新增门店分类
    addOrUpStoreSort: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "storeSort/addOrUp", params).then(resolve, reject);
      })
    },
    // 分页获取门店分类列表
    getStoreSortPageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "storeSort/getPageList", params).then(resolve, reject);
      })
    },
    // 分页获取门店列表
    getStorePageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "store/getPageList", params).then(resolve, reject);
      })
    },
    // 获取虚拟门店列表
    getSelectStoreList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "store/selectStoreList", params).then(resolve, reject);
      })
    },
    // 新增虚拟门店
    addOrUpStore: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "store/addOrUp", params).then(resolve, reject);
      })
    },
    // 解绑导购
    delClerk: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "clerk/delClerk", params).then(resolve, reject);
      })
    },
    // 迁移门店
    moveClerkStore: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "clerk/moveClerkStore", params).then(resolve, reject);
      })
    },
    // 迁移门店
    moveClerkStore: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "clerk/moveClerkStore", params).then(resolve, reject);
      })
    },
    //获取门店详情
    getStoreDetails: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "store/getDetails", params).then(resolve, reject);
      })
    },
    //关闭门店
    closeStore: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "store/closeStore", params).then(resolve, reject);
      })
    },
    //关闭门店
    closeStore: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "store/closeStore", params).then(resolve, reject);
      })
    },
    // 导出门店数据
    exportStore: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "store/exportStore", params, 'blob').then(resolve, reject);
      })
    },
    // 导出导购数据
    exportClerk: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "clerk/exportClerk", params, 'blob').then(resolve, reject);
      })
    },
    // 分页获取导购列表
    getClerkPageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "clerk/getPageList", params).then(resolve, reject);
      })
    },
    // 新增或修改导购
    addOrUpClerk: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "clerk/addOrUp", params).then(resolve, reject);
      })
    },
    // 分页获取门店二维码列表
    getStoreQrCodePageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "storeQrCode/getPageList", params).then(resolve, reject);
      })
    },
    // 新增或修改门店二维码
    addOrUpStoreQrCode: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "storeQrCode/addOrUp", params).then(resolve, reject);
      })
    },
    // 获取门店二维码详情
    getStoreQrCodeDetails: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "storeQrCode/getDetails", params).then(resolve, reject);
      })
    },
    // 获取导购详情
    getClerkDetails: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "clerk/getDetails", params).then(resolve, reject);
      })
    },
    // 分页获取角色关联列表
    getUserstoreroleList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "userStorerole/selectPageList", params).then(resolve, reject);
      })
    },
    // 获取角色关联详情
    getUserstoreroleDetails: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "userStorerole/getUserstoreroleDetails", params).then(resolve, reject);
      })
    },
    // 新增或修改角色关联关系
    addOrUpUserStorerole: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "userStorerole/addOrUpUserStorerole", params).then(resolve, reject);
      })
    },
    // 删除角色关联关系
    delUserStorerole: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "userStorerole/delUserStorerole", params).then(resolve, reject);
      })
    },
    // 修复组织架构绑定
    repairOrgBind: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "userStorerole/repairOrgBind", params).then(resolve, reject);
      })
    },
    // 预览修复组织架构绑定
    previewRepairOrgBind: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "userStorerole/previewRepairOrgBind", params).then(resolve, reject);
      })
    },
    // 获取城市组/代理商集合
    //storeSort/getSelectListEntity 
    getSelectListEntity: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "storeSort/getSelectListEntity", params).then(resolve, reject);
      })
    },
    // 获取角色权限roleId包含'D'
    //userStorerole/getSelectList
    getUerStoreroleDSelectList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "userStorerole/getSelectList", params).then(resolve, reject);
      })
    },
    // 获取省份与城市组间角色的关联关系列表
    // userStoreroleAgents/getPageList
    getUserStoreroleAgentsPageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "userStoreroleAgents/getPageList", params).then(resolve, reject);
      })
    },
    // 新增或修改省份与城市组间角色的关联关系
    // userStoreroleAgents/addOrUp
    addOrUpUserStoreroleAgent: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "userStoreroleAgents/addOrUp", params).then(resolve, reject);
      })
    },
    // 删除省份与城市组间角色的关联关系
    // userStoreroleAgents/delete
    deleteUserStoreroleAgent: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "userStoreroleAgents/delete", params).then(resolve, reject);
      })
    },
    // 获取省份与城市组间角色的关联关系详情
    // userStoreroleAgents/getDetails
    getUserStoreroleAgentDetail: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "userStoreroleAgents/getDetails", params).then(resolve, reject);
      })
    },
    // 获得管理通流程分页列表
    // maOa/getPageList
    getMaOaPageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "maOa/getPageList", params).then(resolve, reject);
      })
    },
    // 获得管理通流程详情
    // maOa/getDetail
    getMaOaDetails: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "maOa/getDetails", params).then(resolve, reject);
      })
    },
    // 获取管理通数据统计
    // maOa/getStatistics
    getMaOaStatistics: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "maOa/getStatistics", params).then(resolve, reject);
      })
    }
  },
  //礼品管理
  giftManage: {
    // 获取礼品选择不分页列表
    getmyGiftSelectList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "myGift/selectList", params).then(resolve, reject);
      })
    },
    // 获取礼品橱窗列表
    getmyGiftList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "myGift/selectPageList", params).then(resolve, reject);
      })
    },
    // 新增或修改礼品
    addOrUpGift: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "myGift/addOrUp", params).then(resolve, reject);
      })
    },
    // 删除礼品
    delMyGift: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "myGift/delMyGift", params).then(resolve, reject);
      })
    },
    // 获取礼品详情
    getGiftDetail: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "myGift/selectGiftDetails", params).then(resolve, reject);
      })
    },
    // 上下架礼品
    setOnlineOrOfflineGift: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "myGift/setOnlineOrOffline", params).then(resolve, reject);
      })
    },
    // 获取兑换列表
    getExchangeList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "exchangeGifts/getPageList", params).then(resolve, reject);
      })
    },
    // 获取兑换列表
    getExchangeList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "exchangeGifts/getPageList", params).then(resolve, reject);
      })
    },
    // 导入积分兑换列表
    importExcelToUpdate: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "exchangeGifts/importExcelToUpdate", params, 'blob').then(resolve, reject);
      })
    },
    // 获取兑换人详情
    getFansDetails: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "fans/getDetails", params).then(resolve, reject);
      })
    },
    // 获取门店详情
    getStoreDetails: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "store/getDetails", params).then(resolve, reject);
      })
    },
    // 导出礼品数据
    exportExchangeGifts: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "exchangeGifts/exportExchangeGifts", params, 'blob').then(resolve, reject);
      })
    },
    // 发送消息通知
    addInfoExchangeGifts: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "exchangeGifts/addInfo", params).then(resolve, reject);
      })
    },
    // 发送到货消息
    sendArrivalMsg: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "fans/send2", params).then(resolve, reject);
      })
    },
  },
  //商品库管理
  goodsManage: {
    // 分页获取基础商品列表
    getProductBase: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "productBase/getPageList", params).then(resolve, reject);
      })
    },
    // 获取基础商品列表
    getProductBaseList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "productBase/getList", params).then(resolve, reject);
      })
    },
    // 获取商品详情
    getProductBaseDetail: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "productBase/getDetails", params).then(resolve, reject);
      })
    },
    // 新增基础商品
    addOrUpProductBase: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "productBase/addOrUp", params).then(resolve, reject);
      })
    },
    // 删除基础商品
    delProductBase: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "productBase/delProductBase", params).then(resolve, reject);
      })
    },
    // 分页获取活动商品列表
    getActivitySub: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "activitySub/selectPageList", params).then(resolve, reject);
      })
    },
    // 获取商品列表
    getProductHaggleList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "productHaggle/getList", params).then(resolve, reject);
      })
    },
    // 获取活动商品详情
    getActivitySubDetail: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "activitySub/getDetails", params).then(resolve, reject);
      })
    },
    // 新增活动商品
    addOrUpActivitySub: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "activitySub/addOrUp", params).then(resolve, reject);
      })
    },
    // 删除活动商品
    delActivitySub: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "activitySub/delProductBase", params).then(resolve, reject);
      })
    },
    // 分页获取砍价商品列表
    getProductHaggle: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "productHaggle/getPageList", params).then(resolve, reject);
      })
    },
    // 新增或修改砍价商品
    addOrUpProductHaggle: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "productHaggle/addOrUp", params).then(resolve, reject);
      })
    },
    // 获取砍价商品详情
    getProductHaggleDetail: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "productHaggle/getDetails", params).then(resolve, reject);
      })
    },
    // 分页获取拼团商品列表
    getCollageGoodsList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "collageGoods/getPageList", params).then(resolve, reject);
      })
    },
    // 新增或修改拼团商品
    addOrUpCollageGoods: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "collageGoods/addOrUp", params).then(resolve, reject);
      })
    },
    // 获取拼团商品详情
    getCollageGoodsDetail: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "collageGoods/getDetails", params).then(resolve, reject);
      })
    },
    // 获取拼团记录列表
    getCollageRecordPageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "collageRecord/getCollageRecordPageList", params).then(resolve, reject);
      })
    },
    // 分页获取商品分类列表
    getGoodsSortList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "goodsSort/getPageList", params).then(resolve, reject);
      })
    },
    // 新增或修改商品分类
    addOrUpGoodsSort: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "goodsSort/addOrUp", params).then(resolve, reject);
      })
    },
    // 删除商品分类
    delGoodsSort: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "goodsSort/delGoodsSort", params).then(resolve, reject);
      })
    },
    // 获取商品分类详情
    getGoodsSortDetail: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "goodsSort/getDetails", params).then(resolve, reject);
      })
    },
    // 获取商品分类列表
    getGoodsSortList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "goodsSort/getList", params).then(resolve, reject);
      })
    },
    // 获取拼团商品列表
    getCollageGoodsLists: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "collageGoods/getList", params).then(resolve, reject);
      })
    },
    // 分页获取盲盒商品列表
    getBlindBoxGoodsList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "blindBoxGoods/getPageList", params).then(resolve, reject);
      })
    },
    // 获取盲盒商品列表
    getBlindGoodsList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "blindBoxGoods/getList", params).then(resolve, reject);
      })
    },
    // 新增或修改盲盒商品
    addBlindBoxGoods: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "blindBoxGoods/addOrUp", params).then(resolve, reject);
      })
    },
    // 获取盲盒商品详情
    getBlindBoxGoodsDetail: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "blindBoxGoods/getDetails", params).then(resolve, reject);
      })
    },
    // 24好玩奖品相关信息
    // 分页获取奖品列表
    getFunGiftSortList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "funGift/selectPageList", params).then(resolve, reject);
      })
    },
    // 分页获取奖品列表
    getFunGiftSortListAll: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "twentyFourFun/selectList", params).then(resolve, reject);
      })
    },
    // 新增或修改
    addOrUpFunGift: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "funGift/addOrUp", params).then(resolve, reject);
      })
    },
    // 获取盲盒商品详情
    getFunGiftDetail: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "funGift/getDetails", params).then(resolve, reject);
      })
    },
    // 删除奖品
    delFunGift: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "funGift/delFunGift", params).then(resolve, reject);
      })
    },
  },
  //数据报表
  dataManage: {
    // 统计稿件数（瀑布流的稿件数，待审核，已审核通过，腾讯安全未通过，腾讯安全通过）
    getSelectStatistics: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "dataReport/selectStatistics", params).then(resolve, reject);
      })
    },
    // 统计用户粉丝数量排名
    getSelectFansRanking: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "dataReport/selectFansRanking", params).then(resolve, reject);
      })
    },
    // 统计官方推荐数量排名
    getSelectRecommendRanking: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "dataReport/selectRecommendRanking", params).then(resolve, reject);
      })
    },
    // 统计活动的访问次数、人数，转发次数，人数
    getSelectActivityStatistics: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "dataReport/selectActivityStatistics", params).then(resolve, reject);
      })
    },
    // 获取本月每天的的签到/未签到占比
    getProportionList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "dataReport/getProportionList", params).then(resolve, reject);
      })
    },
    // 用户转化率占比
    getSelectUserConversionRate: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "dataReport/selectUserConversionRate", params).then(resolve, reject);
      })
    },
    // 当前所有用户的积分总数
    getSelectSumIntegral: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "dataReport/selectSumIntegral", params).then(resolve, reject);
      })
    },
    // 获取每日积分数量及各积分类型数量
    getIntegralLists: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "dataReport/getIntegralList", params).then(resolve, reject);
      })
    },
    // 深注册用户积分排名（累计获得）
    getDeepIntegralRanking: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "dataReport/getDeepIntegralRanking", params).then(resolve, reject);
      })
    },
    // 省市门店汇总排名
    getProvinceOrCity: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "dataReport/getProvinceOrCity", params).then(resolve, reject);
      })
    },
    // 获取门店粉丝数既门店粉丝量排名
    getStoreAndFans: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "dataReport/getStoreAndFans", params).then(resolve, reject);
      })
    },
    // 门店累计消耗积分
    getStoreIntegral: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "dataReport/getStoreIntegral", params).then(resolve, reject);
      })
    },
    // 门店累计核销产品件数
    getStoreStatus: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "dataReport/getStoreStatus", params).then(resolve, reject);
      })
    },
    // 产品相关数据报表
    getDataProducts: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "dataReport/getDataProductsPageList", params).then(resolve, reject);
      })
    },
    // 活动相关数据报表
    getDataActivity: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "dataReport/getDataActivityPageList", params).then(resolve, reject);
      })
    },
    // 投稿相关数据报表
    getDataRecord: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "dataReport/getDataRecordPageList", params).then(resolve, reject);
      })
    },
    // 品牌故事相关数据报表
    getDataBrandStory: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "dataReport/getDataBrandStoryPageList", params).then(resolve, reject);
      })
    },
    // 官方发布相关数据报表
    getDataOfficial: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "dataReport/getDataOfficial", params).then(resolve, reject);
      })
    },
    // 用户访问小程序日留存
    getDailyRetain: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "dataReport/getDailyRetain", params).then(resolve, reject);
      })
    },
    // 用户访问小程序周留存
    getWeeklyRetain: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "dataReport/getWeeklyRetain", params).then(resolve, reject);
      })
    },
    // 用户访问小程序月留存
    getMonthlyRetain: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "dataReport/getMonthlyRetain", params).then(resolve, reject);
      })
    },
    // 用户访问小程序数据概况
    getDailySummary: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "dataReport/getDailySummary", params).then(resolve, reject);
      })
    },
    // 用户访问小程序日趋势
    getDailyVisitTrend: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "dataReport/getDailyVisitTrend", params).then(resolve, reject);
      })
    },
    // 用户访问小程序周趋势
    getWeeklyVisitTrend: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "dataReport/getWeeklyVisitTrend", params).then(resolve, reject);
      })
    },
    // 用户访问小程序月趋势
    getMonthlyVisitTrend: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "dataReport/getMonthlyVisitTrend", params).then(resolve, reject);
      })
    },
    // 获取小程序新增或活跃用户的画像分布数据
    getUserPortrait: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "dataReport/getUserPortrait", params).then(resolve, reject);
      })
    },
    // 获取小程序小程序启动性能，运行性能
    getPerformanceData: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "dataReport/getPerformanceData", params).then(resolve, reject);
      })
    },
    // 获取小程序访问分布数据
    getVisitDistribution: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "dataReport/getVisitDistribution", params).then(resolve, reject);
      })
    },
    // 获取小程序访问页面
    getVisitPage: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "dataReport/getVisitPage", params).then(resolve, reject);
      })
    },
    // rfm人群种类列表
    getRfmList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "dataReport/getRfmPageList", params).then(resolve, reject);
      })
    },
    // 获取rfm中位数
    getRfmDto: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "dataReport/getRfmDto", params).then(resolve, reject);
      })
    },
    // 导出rfm人群
    exportRfmList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "dataReport/exportRfmList", params, 'blob').then(resolve, reject);
      })
    },
    // 导出访问页面。目前只提供按 page_visit_pv 排序的 top200
    exportVisitPage: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "dataReport/exportVisitPage", params, 'blob').then(resolve, reject);
      })
    },
    // 导出用户小程序访问分布数据
    exVisitDistribution: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "dataReport/exVisitDistribution", params, 'blob').then(resolve, reject);
      })
    },
    // 导出小程序启动性能，运行性能等数据
    exportPerformanceData: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "dataReport/exportPerformanceData", params, 'blob').then(resolve, reject);
      })
    },
    // 导出用户访问小程序数据趋势
    exportDataVisitTrend: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "dataReport/exportDataVisitTrend", params, 'blob').then(resolve, reject);
      })
    },
    // 导出访问留存报表
    exportDataRetain: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "dataReport/exportDataRetain", params, 'blob').then(resolve, reject);
      })
    },
    // 导出官方发布相关数据
    exportDataOfficial: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "dataReport/exportDataOfficial", params, 'blob').then(resolve, reject);
      })
    },
    // 导出活动相关数据
    exportDataActivity: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "dataReport/exportDataActivity", params, 'blob').then(resolve, reject);
      })
    },
    // 导出品牌故事相关数据
    exportDataBrandStory: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "dataReport/exportDataBrandStory", params, 'blob').then(resolve, reject);
      })
    },
    // 导出产品相关数据
    exportDataProducts: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "dataReport/exportDataProducts", params, 'blob').then(resolve, reject);
      })
    },
    // 导出投稿相关数据
    exportDataRecord: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "dataReport/exportDataRecord", params, 'blob').then(resolve, reject);
      })
    },
    // 导出省市门店总排名
    exportProvinceOrCity: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "dataReport/exportProvinceOrCity", params, 'blob').then(resolve, reject);
      })
    },
    // 导出门店相关数据
    exportStoreRelated: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "dataReport/exportStoreRelated", params, 'blob').then(resolve, reject);
      })
    },
    // 导出稿件报表数据
    exportStatistics: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "dataReport/exportStatistics", params, 'blob').then(resolve, reject);
      })
    },
    // 导出每日积分数量相关报表数据
    exportDailyIntegral: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "dataReport/exportIntegral", params, 'blob').then(resolve, reject);
      })
    },
    // 导出深注册用户积分排名（累计获得）
    exportDeepIntegral: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "dataReport/exportDeepIntegral", params, 'blob').then(resolve, reject);
      })
    },
    // 导出用户转化率
    exportUserConversionRate: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "dataReport/exportUserConversionRate", params, 'blob').then(resolve, reject);
      })
    },
    // 导出活动参与热度数据
    exportActivityStatistics: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "dataReport/exportActivityStatistics", params, 'blob').then(resolve, reject);
      })
    },
    // 导出签到相关报表数据
    exportSignIn: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "dataReport/exportSignIn", params, 'blob').then(resolve, reject);
      })
    },
    // 导出投稿粉丝或官方推荐粉丝
    exportRanking: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "dataReport/exportRanking", params, 'blob').then(resolve, reject);
      })
    },
  },
  //监测报表
  monitorManage: {
    // 活动监测
    selectActivityMonitorPageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "dataReport/selectActivityMonitorPageList", params).then(resolve, reject);
      })
    },
    // 投稿监测
    selectRecordMonitorPageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "dataReport/selectRecordMonitorPageList", params).then(resolve, reject);
      })
    },
    // 产品监测
    selectProductsMonitorPageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "dataReport/selectProductsMonitorPageList", params).then(resolve, reject);
      })
    },
    // 品牌故事监测
    selectStoryMonitorPageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "dataReport/selectStoryMonitorPageList", params).then(resolve, reject);
      })
    },
  },
  //系统设置
  settings: {
    // 分页获取角色列表
    getRolePageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "permission/part/getPageList", params).then(resolve, reject);
      })
    },
    // 获取所有角色
    getRoleLists: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "permission/part/getList", params).then(resolve, reject);
      })
    },
    // 获取所有菜单（树形）以及角色拥有的菜单id
    getMenuTreeSelectedByRole: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "permission/part/getMenuTreeSelectedByRole", params).then(resolve, reject);
      })
    },
    // 获取所有菜单（树形）
    getMenuTree: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "permission/menu/getMenuTree", params).then(resolve, reject);
      })
    },
    // 新增或更新角色
    addOrUpRole: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "permission/part/update", params).then(resolve, reject);
      })
    },
    // 设置角色上下线
    setRoleOnlineOrOffline: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "permission/part/setOnlineOrOffline", params).then(resolve, reject);
      })
    },
    // 设置用户上下线
    setUserOnlineOrOffline: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "permission/user/setOnlineOrOffline", params).then(resolve, reject);
      })
    },
    // 分页获取用户列表
    getUserList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "permission/user/getPageList", params).then(resolve, reject);
      })
    },
    // 新增系统用户（改用PHP端，Java端502）
    addSystemUser: function (params) {
      return new Promise(function (resolve, reject) {
        var mrzzapiCM = require('./mrzzapiCommon.js').default
        mrzzapiCM.getAjax("post", "wechat_official.wechat_official/addSysUser", params).then(function(res) {
          // 转换为 Java 端的响应格式
          if (res.code == 200) {
            resolve({ err: 0, data: res.data, msg: res.msg })
          } else {
            resolve({ err: 1, msg: res.msg || '操作失败' })
          }
        }, reject)
      })
    },
    // 更新用户
    updateSystemUser: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "permission/user/update", params).then(resolve, reject);
      })
    },
    // 获取用户信息
    getUserInfo: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "permission/user/getDetail", params).then(resolve, reject);
      })
    },
    // 修改密码
    updatePassWord: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "permission/account/updatePassWord", params).then(resolve, reject);
      })
    },
  },
  // 公共接口
  common: {
    upload: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("options", "core/sys/upload", params).then(resolve, reject);
      })
    },
  },
  // 养蚌游戏
  clamGame: {
    /**
     * 礼品配置
     */
    // 删除礼品
    deleteGift: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "clamGiftConfig/delete", params).then(resolve, reject);
      })
    },
    // 批量删除礼品
    deleteBatchGift: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "clamGiftConfig/deleteBatch", params).then(resolve, reject);
      })
    },
    // 礼品详情
    getGiftDetail: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "clamGiftConfig/getDetail", params).then(resolve, reject);
      })
    },
    // 获取礼品不分页选择列表
    getGiftSelectList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "clamGiftConfig/getWebList", params).then(resolve, reject);
      })
    },
    // 获取礼品分页列表
    getGiftPageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "clamGiftConfig/getWebPageList", params).then(resolve, reject);
      })
    },
    // 新增或修改礼品
    addOrUpGift: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "clamGiftConfig/saveOrUpdate", params).then(resolve, reject);
      })
    },

    /**
     * 完成奖励记录配置
     */
    // 删除完成奖励
    deleteCompletePrize: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "clamRewardCompleteConfig/delete", params).then(resolve, reject);
      })
    },
    // 批量删除完成奖励
    deleteBatchCompletePrize: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "clamRewardCompleteConfig/deleteBatch", params).then(resolve, reject);
      })
    },
    // 完成奖励详情
    getCompletePrizeDetail: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "clamRewardCompleteConfig/getDetail", params).then(resolve, reject);
      })
    },
    // 获取完成奖励分页列表
    getCompletePrizePageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "clamRewardCompleteConfig/getWebPageList", params).then(resolve, reject);
      })
    },
    // 新增或修改完成奖励
    addOrUpCompletePrize: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "clamRewardCompleteConfig/saveOrUpdate", params).then(resolve, reject);
      })
    },

    /**
     * 公告
     */
    // 删除公告
    deleteNotice: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "clamGameNotice/delete", params).then(resolve, reject);
      })
    },
    // 批量删除公告
    deleteBatchNotice: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "clamGameNotice/deleteBatch", params).then(resolve, reject);
      })
    },
    // 获取公告详情
    getNoticeDetail: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "clamGameNotice/getDetail", params).then(resolve, reject);
      })
    },
    // 分页获取公告列表
    getNoticePageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "clamGameNotice/getWebPageList", params).then(resolve, reject);
      })
    },
    // 新增或修改公告
    addOrUpNotice: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "clamGameNotice/saveOrUpdate", params).then(resolve, reject);
      })
    },

    /**
     * 珍珠蚌配置
     */
    // 删除珍珠蚌配置
    deleteClam: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "clam/delete", params).then(resolve, reject);
      })
    },
    // 批量删除珍珠蚌配置
    deleteBatchClam: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "clam/deleteBatch", params).then(resolve, reject);
      })
    },
    // 获取珍珠蚌配置详情
    getClamDetail: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "clam/getDetail", params).then(resolve, reject);
      })
    },
    // 分页获取珍珠蚌配置列表
    getClamPageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "clam/getWebPageList", params).then(resolve, reject);
      })
    },
    // 新增或修改珍珠蚌配置
    addOrUpClam: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "clam/saveOrUpdate", params).then(resolve, reject);
      })
    },

    /**
     * 游戏基础配置
     */
    // 获取珍珠蚌配置详情
    getClamConfigDetail: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "clamGameConfig/getDetail", params).then(resolve, reject);
      })
    },
    // 新增或修改珍珠蚌配置
    addOrUpClamConfig: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "clamGameConfig/saveOrUpdate", params).then(resolve, reject);
      })
    },
    // 分页获取珍珠蚌配置列表
    getClamConfigPageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "clamGameConfig/getWebPageList", params).then(resolve, reject);
      })
    },

    /**
     * 食物配置
     */
    // 删除食物配置
    deleteFood: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "clamGameFood/delete", params).then(resolve, reject);
      })
    },
    // 批量删除食物配置
    deleteBatchFood: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "clamGameFood/deleteBatch", params).then(resolve, reject);
      })
    },
    // 获取食物配置详情
    getFoodDetail: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "clamGameFood/getDetail", params).then(resolve, reject);
      })
    },
    // 分页获取食物配置列表
    getFoodPageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "clamGameFood/getWebPageList", params).then(resolve, reject);
      })
    },
    // 新增或修改食物配置
    addOrUpFood: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "clamGameFood/saveOrUpdate", params).then(resolve, reject);
      })
    },


    /**
     * 领养记录
     */
    // 分页获取珍珠蚌领养记录列表
    getAdoptPageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "clamGameAdopt/getWebPageList", params).then(resolve, reject);
      })
    },

    /**
     * 动态记录
     */
    // 分页获取珍珠蚌领养记录列表
    getAdoptPageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "clamGameAdopt/getWebPageList", params).then(resolve, reject);
      })
    },

    /**
     * 动态记录
     */
    // 分页获取动态记录列表
    getDynamicPageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "clamGameDynamic/getWebPageList", params).then(resolve, reject);
      })
    },

    /**
     * 登录记录
     */
    // 分页获取登录记录列表
    getRegistrationPageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "clamGameRegistration/getWebPageList", params).then(resolve, reject);
      })
    },

    /**
     * 背包记录
     */
    // 分页获取登录记录列表
    getKnapsackPageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "clamGameKnapsack/getWebPageList", params).then(resolve, reject);
      })
    },
  },

  // 我敲蚌游戏
  clockInGame: {
    /**
      * 游戏配置
      */
    // 获取游戏配置详情
    getClockInConfigDetail: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "woodenFishConfig/getWoodenFishConfig", params).then(resolve, reject);
      })
    },
    // 新增或修改游戏配置
    addOrUpClockInConfig: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "woodenFishConfig/addOrUp", params).then(resolve, reject);
      })
    },

    /**
  * 卡片配置
  */
    // 新增或修改
    addOrUpCard: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "woodenFishPrizeCard/addOrUp", params).then(resolve, reject);
      })
    },
    // 删除
    deleteCard: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "woodenFishPrizeCard/delete", params).then(resolve, reject);
      })
    },
    // 详情
    getCardDetail: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "woodenFishPrizeCard/detail", params).then(resolve, reject);
      })
    },
    // 不分页
    getCardSelectList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "woodenFishPrizeCard/selectList ", params).then(resolve, reject);
      })
    },
    // 分页
    getCardPageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "woodenFishPrizeCard/page", params).then(resolve, reject);
      })
    },

    /**
     * 音效
     */
    // 不分页
    getMusicSelectList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "woodenFishMusicConfig/getSelectList", params).then(resolve, reject);
      })
    },
    // 分页
    getMusicPageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "woodenFishMusicConfig/page", params).then(resolve, reject);
      })
    },
    // 新增或修改
    addOrUpMusic: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "woodenFishMusicConfig/addOrUp", params).then(resolve, reject);
      })
    },
    // 删除
    deleteMusic: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "woodenFishMusicConfig/delete", params).then(resolve, reject);
      })
    },
    // 详情
    getMusicDetail: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "woodenFishMusicConfig/detail", params).then(resolve, reject);
      })
    },

    /**
     * 敲击明细
     */
    // 分页
    getBeatPageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "woodenFishBeatDetails/page", params).then(resolve, reject);
      })
    },
    // 导出
    exportBeat: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "woodenFishBeatDetails/export", params, 'blob').then(resolve, reject);
      })
    },

    /**
     * 奖励明细
     */
    // 分页
    getAwardedPageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "woodenFishAwardedRecord/page", params).then(resolve, reject);
      })
    },
    // 导出
    exportAwarded: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "woodenFishAwardedRecord/export", params, 'blob').then(resolve, reject);
      })
    },


    /**
     * 赠送明细
     */
    // 分页获得赠送记录
    getSendPageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "woodenFishSendAwardedRecord/getSendCardPageList", params).then(resolve, reject);
      })
    },
    // 分页获得领取记录
    getReceivePageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "woodenFishSendAwardedRecord/getReceiveCardPageList", params).then(resolve, reject);
      })
    },

    /**
     * 音乐关联明细
     */
    // 分页
    getMusicRelationPageList: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("post", "woodenFishMusic/page", params).then(resolve, reject);
      })
    },
    // 获取用户基本信息
    getUserInfo: function (params) {
      return new Promise(function (resolve, reject) {
        subapiCM.getAjax("get", "woodenFishUser/getUserInfo", params).then(resolve, reject);
      })
    },
  },

  // 敲蚌活动管理（PHP Mrzz 后端）
  muyuActivity: {
    // 获取活动列表
    getActivityList: function (params) {
      return mrzzapiCM.getAjax('post', 'muyu/muyu_activity/getActivityList', params)
    },
    // 获取活动详情
    getActivityDetail: function (params) {
      return mrzzapiCM.getAjax('post', 'muyu/muyu_activity/getActivityDetail', params)
    },
    // 新增或修改活动
    addOrUpdateActivity: function (params) {
      return mrzzapiCM.getAjax('post', 'muyu/muyu_activity/addOrUpdateActivity', params)
    },
    // 删除活动
    deleteActivity: function (params) {
      return mrzzapiCM.getAjax('post', 'muyu/muyu_activity/deleteActivity', params)
    },
    // 更新活动状态
    updateActivityStatus: function (params) {
      return mrzzapiCM.getAjax('post', 'muyu/muyu_activity/updateActivityStatus', params)
    },
    // 获取奖品列表
    getPrizeList: function (params) {
      return mrzzapiCM.getAjax('post', 'muyu/muyu_activity/getPrizeList', params)
    },
    // 新增或修改奖品
    addOrUpdatePrize: function (params) {
      return mrzzapiCM.getAjax('post', 'muyu/muyu_activity/addOrUpdatePrize', params)
    },
    // 删除奖品
    deletePrize: function (params) {
      return mrzzapiCM.getAjax('post', 'muyu/muyu_activity/deletePrize', params)
    },
    // 获取抽奖记录列表
    getLotteryRecordList: function (params) {
      return mrzzapiCM.getAjax('post', 'muyu/muyu_activity/getLotteryRecordList', params)
    },
    // 获取珍珠记录列表
    getPearlRecordList: function (params) {
      return mrzzapiCM.getAjax('post', 'muyu/muyu_activity/getPearlRecordList', params)
    },
    // 获取敲击记录列表（PHP端，支持 activityId 筛选 + 用户画像）
    getBeatRecordList: function (params) {
      return mrzzapiCM.getAjax('post', 'muyu/muyu_activity/getBeatRecordList', params)
    },
    // 礼品选择列表（PHP 后端，支持模糊查询）
    getGiftSelectList: function (params) {
      return mrzzapiCM.getAjax('post', 'gift_config/selectList', params)
    },

    // ========== 数据统计 ==========
    getStatisticsOverview: function (params) {
      return mrzzapiCM.getAjax('post', 'muyu/muyu_statistics/getOverview', params)
    },
    getDailyTrend: function (params) {
      return mrzzapiCM.getAjax('post', 'muyu/muyu_statistics/getDailyTrend', params)
    },
    getFunnel: function (params) {
      return mrzzapiCM.getAjax('post', 'muyu/muyu_statistics/getFunnel', params)
    },
    getStockStatus: function (params) {
      return mrzzapiCM.getAjax('post', 'muyu/muyu_statistics/getStockStatus', params)
    },
    getUserGroupByFansLevel: function (params) {
      return mrzzapiCM.getAjax('post', 'muyu/muyu_statistics/getUserGroupByFansLevel', params)
    },
    getUserGroupByStore: function (params) {
      return mrzzapiCM.getAjax('post', 'muyu/muyu_statistics/getUserGroupByStore', params)
    },
    getUserGroupByMember: function (params) {
      return mrzzapiCM.getAjax('post', 'muyu/muyu_statistics/getUserGroupByMember', params)
    },
    getBeatRanking: function (params) {
      return mrzzapiCM.getAjax('post', 'muyu/muyu_statistics/getBeatRanking', params)
    },
    getSendCardRanking: function (params) {
      return mrzzapiCM.getAjax('post', 'muyu/muyu_statistics/getSendCardRanking', params)
    },
    exportStatistics: function (params) {
      return mrzzapiCM.getAjax('post', 'muyu/muyu_statistics/exportStatistics', params, 'blob')
    },
  }
}

export default subapi;
