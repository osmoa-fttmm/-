# 企业微信待办事项

## 已完成

- [x] 企业微信基础配置（corpid/secret/agentId）
- [x] 部门同步 + 左树右表 Web 页面
- [x] 成员同步 + 分页列表 Web 页面
- [x] 通讯录标签同步
- [x] 通讯录变更回调配置 + 回调日志页面
- [x] 客户标签获取（14 个标签组，70+ 标签）
- [x] Web 管理页面（独立一级菜单，5 个子页面）
- [x] 数据库菜单权限配置

## 待办

### 1. OAuth2 授权获取手机号等敏感字段

**背景**：企业微信 2022 年安全升级后，自建应用无法通过 API 批量获取手机号、头像、邮箱。

**实现步骤**：
1. 在企业微信后台 → 应用管理 → AgentId 1000002 → 设置应用主页 URL 为 OAuth2 授权链接：
   ```
   https://open.weixin.qq.com/connect/oauth2/authorize?appid=ww7b2398785fafe440&redirect_uri=https%3A%2F%2Fmrzz.osmyxy.com%2Fapi%2Fwechat_official%2Fwecom_manage%2FoauthCallback&response_type=code&scope=snsapi_privateinfo&state=wecom_auth&agentid=1000002#wechat_redirect
   ```
2. PHP 后端实现 `oauthCallback` 方法：用 code 调用 `auth/getuserinfo` 获取 userid + user_ticket，再调 `auth/getuserdetail` 获取手机号
3. 将手机号更新到 `osm_wecom_user` 表
4. 员工操作：在企业微信工作台点开应用即完成授权（无感）

### 2. 微信开放平台绑定企业微信（unionid 打通）

**背景**：标签双向同步需要通过 unionid 关联企业微信客户和小程序用户。

**操作步骤**：
1. 登录 [微信开放平台](https://open.weixin.qq.com) → 管理中心
2. 确认小程序和公众号已绑定在同一开放平台下
3. 绑定企业微信 → 管理员扫码授权
4. 绑定后 `externalcontact/get` API 返回的客户信息会带 unionid

### 3. 客户标签同步到本地数据库

**背景**：已验证 API 可获取 14 个标签组 70+ 标签，但尚未存入本地。

**实现**：
- 新建 `osm_wecom_corp_tag_group` 和 `osm_wecom_corp_tag` 表
- PHP 后端 `syncCorpTags` 方法调用 `externalcontact/get_corp_tag_list`
- Web 客户标签页面展示标签组和标签

### 4. 标签绑定（企业微信标签 ↔ 小程序标签）

**背景**：在 `/tagManage/userTag/index` 的操作列增加"绑定企业微信标签"功能。

**实现**：
- 新建 `osm_tag_binding` 映射表（小程序标签ID ↔ 企业微信标签ID）
- Web 标签管理页面增加绑定弹窗，选择对应的企业微信客户标签
- 当企业微信客户打标签时（通过回调通知），自动在小程序侧打上映射的标签

**前置依赖**：待办 #2（unionid 打通）和 #3（客户标签同步）

### 5. 通讯录同步 Secret IP 白名单问题

**现象**：通讯录同步 Secret 调用 `user/list` 返回 48009。

**原因**：企业微信 2022 年 8 月 15 日后新增的 IP 不能调用 `user/get` 和 `user/list`，只能用 `user/list_id`。

**影响**：不大，当前用应用 Secret 可以获取基本信息（姓名、部门、职位、状态），手机号通过 OAuth2 解决（待办 #1）。

## 配置信息

| 项目 | 值 |
|------|-----|
| 企业ID (corpid) | ww7b2398785fafe440 |
| AgentId | 1000002 |
| 应用 Secret | eMC9R_AV7e_swnvsGCpIlvLghAvoI8Da8dEl76H37EI |
| 通讯录 Secret | G_Xlf6mr2rLiM6Eq2LsDsGNjGsj2lXo5flOzJQew4BY |
| 回调 URL | https://mrzz.osmyxy.com/api/wechat_official/wecom_manage/callback |
| 回调 Token | uD8CbHdxSQyMtSyUPL2Dl70v6JzzKO2 |
| 回调 EncodingAESKey | 52cxT9QObQ89SQp5GYKJu83F8qfYgKfKyrRH3iILJwK |
| 服务器 IP | 101.37.182.77 |
| 可信域名 | mrzz.osmyxy.com |
