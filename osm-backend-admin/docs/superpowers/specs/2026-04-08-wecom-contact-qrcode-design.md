# BA 企微「联系我」二维码 — 设计文档

## 概述

在小程序 `pages/home/maps` 的门店弹窗（`store-popup` 组件）中，为每个导购（BA）展示其企业微信「联系我」二维码，替换当前硬编码的静态图片。客户扫码可直接添加该 BA 为企微好友。

## 技术决策

| 决策项 | 选择 | 理由 |
|--------|------|------|
| 后端 | TP5（远程 `mrzz.osmyxy.com`） | TP8 已停用 |
| 二维码类型 | `type=1, scene=2` | 单人 + 二维码联系 |
| 有效期 | 永久（`is_temp=false`） | 无需重复生成 |
| 添加验证 | `skip_verify=true` | 客户扫码直接添加 |
| state 参数 | 不使用 | 客户已通过 unionid 关联 |
| 生成时机 | 回调触发 + 预生成缓存 | 生成一次永久有效 |
| 离职处理 | 不主动删除二维码 | clerk 标记删除后自然不展示 |
| 关联方式 | 手机号匹配（clerk.telephone = 企微成员.mobile） | 现有关联机制 |
| 测试成员 | `zhangzhiwei` | 先单人验证再批量 |

## 数据变更

### 企微成员表新增字段

在 `/wecom/user` 页面对应的企微成员表中新增：

| 字段 | 类型 | 说明 |
|------|------|------|
| `contact_way_config_id` | varchar(64) | `add_contact_way` 返回的 config_id，用于后续更新/删除 |
| `contact_way_qr_code` | varchar(512) | 二维码图片 URL |

## 后端改动（TP5）

### 1. 生成二维码 Service 方法

封装 `add_contact_way` 调用：

```
输入：企微 userid（如 "zhangzhiwei"）
调用企微 API：
  POST https://qyapi.weixin.qq.com/cgi-bin/externalcontact/add_contact_way?access_token=ACCESS_TOKEN
  {
    "type": 1,
    "scene": 2,
    "skip_verify": true,
    "user": ["zhangzhiwei"]
  }
返回：config_id + qr_code
写入：更新企微成员表对应记录的 contact_way_config_id 和 contact_way_qr_code
```

### 2. 触发时机

1. **回调触发**：企微回调收到成员新增/变更事件 → 检查 `follow_user=1` 且 `contact_way_config_id` 为空 → 自动生成
2. **手动/脚本**：先用 `zhangzhiwei` 测试通过
3. **批量生成**：测试通过后，遍历所有 `follow_user=1` 且无二维码的成员逐个生成

### 3. getStoreDetail 接口改造

现有流程：`Store → Clerk(by shop_id) → 返回 clerkList`

新增逻辑：
- 收集 clerkList 中所有 `telephone`
- 批量查询企微成员表，通过 `mobile` 匹配
- 将 `contact_way_qr_code` 作为 `qrCode` 字段注入每个 clerk 对象

返回数据结构变更：
```json
{
  "clerkList": [
    {
      "name": "张三",
      "telephone": "13800138000",
      "fansInfo": { "headimgurl": "..." },
      "qrCode": "https://p.qpic.cn/wwhead/xxx/0"
    }
  ]
}
```

## 小程序改动

### store-popup 组件

1. BA 卡片右侧二维码区域：
   - 有 `qrCode` → 展示该 URL 图片（`<image src="{{item.qrCode}}">`）
   - 无 `qrCode` → 不展示二维码（当前硬编码静态图仅为测试用途，直接移除）
2. 点击二维码 → `wx.previewImage` 放大查看，方便长按识别

## 实施顺序

1. TP5 加字段：企微成员表加 `contact_way_config_id`、`contact_way_qr_code`
2. TP5 写生成方法：封装 `add_contact_way` 调用
3. 手动测试：用 `zhangzhiwei` 调一次，确认二维码生成成功
4. TP5 改 getStoreDetail：clerkList 带上 `qrCode`
5. 小程序改 store-popup：替换硬编码图片为动态 `qrCode`
6. 端到端验证：小程序打开门店弹窗，确认 `zhangzhiwei` 的二维码正确展示
7. 批量生成：为所有 `follow_user=1` 的成员批量生成二维码
8. 回调集成：在企微成员新增回调中自动触发生成

## 涉及文件

| 位置 | 文件 | 改动 |
|------|------|------|
| TP5 远程 | 企微成员表 | 加两个字段 |
| TP5 远程 | WeCom Service（新增方法） | 封装 add_contact_way |
| TP5 远程 | getStoreDetail 接口 | clerkList 关联 qrCode |
| TP5 远程 | 企微回调处理 | 新增成员时自动生成二维码 |
| 小程序 | `components/store-popup/store-popup.wxml` | 替换静态图片 |
| 小程序 | `components/store-popup/store-popup.js` | previewImage 逻辑 |

## 企微 API 参考

- 创建：`POST /cgi-bin/externalcontact/add_contact_way`
- 查询：`POST /cgi-bin/externalcontact/get_contact_way`
- 更新：`POST /cgi-bin/externalcontact/update_contact_way`
- 删除：`POST /cgi-bin/externalcontact/del_contact_way`
- 列表：`POST /cgi-bin/externalcontact/list_contact_way`

每个企业最多配置 50 万个「联系我」。非临时会话模式二维码永久有效。
