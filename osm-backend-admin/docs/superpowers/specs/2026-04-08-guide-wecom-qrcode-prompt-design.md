# 导购个人页企微二维码状态提示 — 设计文档

## 概述

在小程序 `packagePerson/pages/index/index`（导购门店管理首页）中，新增企微二维码状态卡片。导购进入页面时自动检查其企微授权和二维码状态，根据状态展示不同提示，支持自助生成二维码。

## 技术决策

| 决策项 | 选择 | 理由 |
|--------|------|------|
| 接口设计 | 新增独立接口 | 开闭原则，不修改现有 getStoreInfoByid |
| 用户识别 | openid → fans.phone → wecom_user.mobile | 现有关联链路 |
| 生成接口 | 新增 generateMyContactWayQrCode(openid) | 小程序不知道自己的企微 userid |
| 幂等性 | 已有 config_id 不重复生成 | 复用 _createContactWay 的幂等逻辑 |
| 错误处理 | 失败提示「联系管理员」 | 导购无法自行解决 API 错误 |

## 后端改动（TP5）

### 1. 新增接口：getMyQrCodeStatus

```
POST api/wechat_official/wecom_manage/getMyQrCodeStatus
入参：openid
链路：openid → osm_fans(phone) → osm_wecom_user(mobile)
返回：
{
  "oauth_done": true/false,     // 企微是否已授权（mobile 或 avatar 非空）
  "has_qr_code": true/false,    // 是否已有二维码
  "qr_code": "https://..."      // 二维码 URL（has_qr_code=true 时）
}

特殊情况：
- openid 查不到 fans 或 fans 无手机号 → 返回 { status: "no_bindphone" }
- fans.phone 匹配不到企微成员（含未加入企微 和 已加入但未授权导致 mobile 为空两种情况）→ 返回 { status: "not_found" }
- 匹配到企微成员，已授权但无二维码 → 返回 { status: "no_qrcode", oauth_done: true, has_qr_code: false }
- 已有二维码 → 返回 { status: "ready", oauth_done: true, has_qr_code: true, qr_code: "..." }
```

### 2. 新增接口：generateMyContactWayQrCode

```
POST api/wechat_official/wecom_manage/generateMyContactWayQrCode
入参：openid
链路：openid → fans.phone → wecom_user.userid → _createContactWay(userid)
返回：
  成功：{ config_id, qr_code }
  已有二维码：直接返回已有的 { config_id, qr_code }（不重复生成）
  失败：error msg
```

## 小程序改动

### packagePerson/pages/index/index

**新增 data 字段：**
```javascript
wecomStatus: null,  // { oauth_done, has_qr_code, qr_code }
wecomLoading: false,
wecomGenerating: false,
```

**新增方法：**
- `checkWecomStatus()` — 在 getStoreInfo 成功后调用，请求 getMyQrCodeStatus
- `onGenerateWecomQr()` — 点击「生成二维码」按钮，调用 generateMyContactWayQrCode
- `onViewWecomQr()` — 点击「查看」按钮，wx.previewImage

**卡片位置：** 同步卡片之后、导航网格之前

**四种状态展示：**

1. **未找到企微账号**（status="not_found"）
   - 黄色警告风格
   - 文字：「未找到您的企微账号。如已加入企业微信，请前往工作台完成员工授权；如未加入，请联系管理员。」
   - 覆盖两种情况：非企微员工 / 企微员工但未授权（mobile 为空匹配不上）

2. **已授权，无二维码**（status="no_qrcode"）
   - 蓝色提示风格 + 「生成二维码」按钮
   - 点击生成 → 按钮 disable + loading 状态（防抖）
   - 成功：toast「生成成功」+ 刷新卡片为状态 4
   - 失败：toast「生成失败，请联系管理员」

4. **已有二维码**（status="ready"）
   - 绿色完成风格 + 「查看」按钮
   - 点击查看 → wx.previewImage 放大预览

**不展示条件：** 非导购用户（!isGuide）不展示；wecomStatus 为 null（加载中或接口失败）不展示；status="no_bindphone" 不展示。

**防抖：** 「生成二维码」按钮通过 wecomGenerating 状态控制，点击后立即 disable，接口返回后恢复。

## 涉及文件

| 位置 | 文件 | 改动 |
|------|------|------|
| TP5 远程 | `WecomManage.php` | 新增 getMyQrCodeStatus, generateMyContactWayQrCode |
| 小程序 | `packagePerson/pages/index/index.js` | 新增 checkWecomStatus, onGenerateWecomQr, onViewWecomQr |
| 小程序 | `packagePerson/pages/index/index.wxml` | 新增企微状态卡片 |
| 小程序 | `packagePerson/pages/index/index.wxss` | 卡片样式（复用 sync-card 风格） |
| Web 后台 | `src/api/mrzzapi_z.js` | 注册两个新 API 端点 |
