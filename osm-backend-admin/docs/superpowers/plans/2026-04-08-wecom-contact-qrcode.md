# BA 企微「联系我」二维码 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 在小程序门店弹窗中为每个导购展示其企微「联系我」二维码，替代当前硬编码的静态图片。

**Architecture:** TP5 后端新增 `add_contact_way` 封装方法，在企微回调/手动触发时为成员生成永久二维码并存入 `osm_wecom_user` 表。`getStoreDetail` 接口通过手机号关联企微成员表，将 `qr_code` 注入 clerkList。小程序 `store-popup` 组件用动态 URL 替换静态图。

**Tech Stack:** PHP ThinkPHP 5 (远程 TP5), WeChat Mini Program (WXML/JS), 企微 API (`externalcontact/add_contact_way`)

**Agent 分工:**
- OSM2 #09 (后端PHP): Task 1-4（远程 TP5 改动）
- OSM2 #07 (小程序前端): Task 5（store-popup 组件改动）

**远程服务器:** `ssh root@101.37.182.77` → `/www/wwwroot/mrzz.osmyxy.com`
**小程序本地:** `/Users/zhangzhiwei/Desktop/code/miniprogram/osm-miniprogram`

---

## File Structure

| 位置 | 文件 | 改动类型 | 说明 |
|------|------|----------|------|
| 远程 TP5 | `osm_wecom_user` 表 | ALTER TABLE | 加 `contact_way_config_id`, `contact_way_qr_code` 字段 |
| 远程 TP5 | `application/api/controller/wechat_official/WecomManage.php` | 修改 | 新增 `generateContactWayQrCode()`, `batchGenerateContactWayQrCode()` 方法；修改 `handleContactChange()` 回调 |
| 远程 TP5 | `application/api/controller/NearbyStore.php` | 修改 | `getStoreDetail()` 方法中 clerkList 关联企微二维码 |
| 本地小程序 | `components/store-popup/store-popup.wxml` | 修改 | 动态二维码图片 + 条件展示 |
| 本地小程序 | `components/store-popup/store-popup.js` | 修改 | 新增 `onPreviewQrCode` 方法 |

---

### Task 1: 数据库加字段

**Files:**
- ALTER: `osm_wecom_user` 表 (database: `osm_content`, via `Db::connect('database.osm_content')`)

- [ ] **Step 1: 通过 SSH 执行 ALTER TABLE**

```bash
ssh root@101.37.182.77 "mysql -h rm-bp1t70309v10ei25p5o.mysql.rds.aliyuncs.com -u cc -p'cc@20210324#' osm-content -e \"
ALTER TABLE osm_wecom_user
ADD COLUMN contact_way_config_id VARCHAR(64) DEFAULT '' COMMENT 'add_contact_way返回的config_id',
ADD COLUMN contact_way_qr_code VARCHAR(512) DEFAULT '' COMMENT '联系我二维码URL';
\""
```

Expected: Query OK

- [ ] **Step 2: 验证字段已加上**

```bash
ssh root@101.37.182.77 "mysql -h rm-bp1t70309v10ei25p5o.mysql.rds.aliyuncs.com -u cc -p'cc@20210324#' osm-content -e \"DESCRIBE osm_wecom_user\" | grep contact_way"
```

Expected: 看到 `contact_way_config_id` 和 `contact_way_qr_code` 两行

---

### Task 2: TP5 后端 — 新增生成二维码方法

**Files:**
- Modify: 远程 `application/api/controller/wechat_official/WecomManage.php`

**上下文说明:**
- `WecomManage` 类继承 `app\common\controller\Api`
- 使用 `Db::connect($this->dbConnect)` 操作 `osm_content` 数据库，其中 `$this->dbConnect = 'database.osm_content'`
- 已有 `getContactToken()` 方法获取「客户联系」secret 的 access_token（hardcoded secret: `G_Xlf6mr2rLiM6Eq2LsDsGNjGsj2lXo5flOzJQew4BY`）
- 已有 `getAccessToken()` 方法获取应用 secret 的 access_token
- HTTP 调用风格：`file_get_contents` + `stream_context_create`

- [ ] **Step 1: 在 WecomManage.php 中新增 `generateContactWayQrCode` 方法**

在 `getUserList()` 方法之前（约 line 565 前）插入以下代码：

```php
    /**
     * 为指定企微成员生成「联系我」二维码
     * 调用企微 API: externalcontact/add_contact_way
     * 参数: userid (企微 UserID)
     * 生成后存入 osm_wecom_user 表的 contact_way_config_id 和 contact_way_qr_code
     */
    public function generateContactWayQrCode()
    {
        $userid = $this->request->post('userid', '');
        if (empty($userid)) {
            $this->error('userid 必填', null, 400, 'json');
        }

        $db = Db::connect($this->dbConnect);
        $user = $db->table('osm_wecom_user')->where('userid', $userid)->find();
        if (!$user) {
            $this->error('成员不存在', null, 404, 'json');
        }

        // 如果已有 config_id，先用 get_contact_way 检查是否还有效
        if (!empty($user['contact_way_config_id'])) {
            $token = $this->getContactToken();
            if ($token) {
                $checkUrl = "https://qyapi.weixin.qq.com/cgi-bin/externalcontact/get_contact_way?access_token={$token}";
                $checkCtx = stream_context_create(['http' => [
                    'method' => 'POST',
                    'header' => 'Content-Type: application/json',
                    'content' => json_encode(['config_id' => $user['contact_way_config_id']]),
                    'timeout' => 10,
                ]]);
                $checkRes = json_decode(file_get_contents($checkUrl, false, $checkCtx), true);
                if (($checkRes['errcode'] ?? -1) == 0) {
                    // 已有有效的二维码
                    $this->success('该成员已有有效二维码', [
                        'config_id' => $user['contact_way_config_id'],
                        'qr_code' => $user['contact_way_qr_code'],
                    ], 200, 'json');
                    return;
                }
            }
        }

        $result = $this->_createContactWay($userid);
        if ($result === false) {
            $this->error('生成二维码失败', null, 500, 'json');
        }

        $this->success('生成成功', $result, 200, 'json');
    }

    /**
     * 批量为所有 follow_user=1 且无二维码的成员生成「联系我」二维码
     */
    public function batchGenerateContactWayQrCode()
    {
        $db = Db::connect($this->dbConnect);
        $users = $db->table('osm_wecom_user')
            ->where('follow_user', 1)
            ->where('contact_way_config_id', '')
            ->select();

        $success = 0;
        $failed = 0;
        $results = [];

        foreach ($users as $user) {
            $result = $this->_createContactWay($user['userid']);
            if ($result !== false) {
                $success++;
                $results[] = ['userid' => $user['userid'], 'status' => 'ok'];
            } else {
                $failed++;
                $results[] = ['userid' => $user['userid'], 'status' => 'fail'];
            }
            // 避免频率限制，每次间隔 200ms
            usleep(200000);
        }

        $this->success("批量生成完成: 成功 {$success}, 失败 {$failed}", [
            'success' => $success,
            'failed' => $failed,
            'details' => $results,
        ], 200, 'json');
    }

    /**
     * 内部方法：调用企微 API 创建「联系我」并存入数据库
     * @param string $userid 企微 UserID
     * @return array|false 成功返回 ['config_id' => ..., 'qr_code' => ...]，失败返回 false
     */
    private function _createContactWay($userid)
    {
        $token = $this->getContactToken();
        if (!$token) {
            Log::write("[ContactWay] getContactToken failed for userid={$userid}");
            return false;
        }

        $url = "https://qyapi.weixin.qq.com/cgi-bin/externalcontact/add_contact_way?access_token={$token}";
        $body = json_encode([
            'type' => 1,
            'scene' => 2,
            'skip_verify' => true,
            'user' => [$userid],
        ], JSON_UNESCAPED_UNICODE);

        $ctx = stream_context_create(['http' => [
            'method' => 'POST',
            'header' => 'Content-Type: application/json',
            'content' => $body,
            'timeout' => 10,
        ]]);

        $res = json_decode(file_get_contents($url, false, $ctx), true);

        if (($res['errcode'] ?? -1) != 0) {
            Log::write("[ContactWay] add_contact_way failed for userid={$userid}: " . json_encode($res));
            return false;
        }

        $configId = $res['config_id'] ?? '';
        $qrCode = $res['qr_code'] ?? '';

        $db = Db::connect($this->dbConnect);
        $db->table('osm_wecom_user')->where('userid', $userid)->update([
            'contact_way_config_id' => $configId,
            'contact_way_qr_code' => $qrCode,
        ]);

        Log::write("[ContactWay] generated for userid={$userid}, config_id={$configId}");

        return ['config_id' => $configId, 'qr_code' => $qrCode];
    }
```

- [ ] **Step 2: 验证方法已正确添加**

```bash
ssh root@101.37.182.77 "grep -n 'function generateContactWayQrCode\|function batchGenerateContactWayQrCode\|function _createContactWay' /www/wwwroot/mrzz.osmyxy.com/application/api/controller/wechat_official/WecomManage.php"
```

Expected: 看到三个方法名及其行号

- [ ] **Step 3: 用 zhangzhiwei 测试生成二维码**

```bash
curl -X POST "https://mrzz.osmyxy.com/api/wechat_official/wecom_manage/generateContactWayQrCode" \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "userid=zhangzhiwei"
```

Expected: 返回 `{"code":200,"data":{"config_id":"xxx","qr_code":"https://p.qpic.cn/..."}}`

- [ ] **Step 4: 验证数据库写入**

```bash
ssh root@101.37.182.77 "mysql -h rm-bp1t70309v10ei25p5o.mysql.rds.aliyuncs.com -u cc -p'cc@20210324#' osm-content -e \"SELECT userid, contact_way_config_id, contact_way_qr_code FROM osm_wecom_user WHERE userid='zhangzhiwei'\""
```

Expected: `contact_way_config_id` 和 `contact_way_qr_code` 都有值

- [ ] **Step 5: 在 Web 后台注册 API 路由（如需要）**

检查 TP5 路由是否自动映射（FastAdmin 风格控制器通常自动路由）。如果不是，需在 `mrzzapi_z.js` 中添加：

```javascript
// 在 src/api/mrzzapi_z.js 的 wecom 对象中新增
generateContactWayQrCode: (p) => mrzzapiCM.getAjax('post', 'wechat_official.wecom_manage/generateContactWayQrCode', p),
batchGenerateContactWayQrCode: (p) => mrzzapiCM.getAjax('post', 'wechat_official.wecom_manage/batchGenerateContactWayQrCode', p),
```

File: `/Users/zhangzhiwei/Desktop/code/backend/osm-backend-admin/src/api/mrzzapi_z.js` (约 line 558 附近)

---

### Task 3: TP5 后端 — 改造 getStoreDetail 接口

**Files:**
- Modify: 远程 `application/api/controller/NearbyStore.php:279-360`

**上下文说明:**
- `getStoreDetail()` 已有批量查 fansInfo 的逻辑（通过 `telephone` 匹配 `osm_fans.phone`）
- 使用 `ContentStoreModel`, `ContentClerkModel`, `ContentFansModel`
- 数据库连接：NearbyStore 使用的是 `Db::connect('database.osm_content')` 还是默认连接需确认。但 `osm_wecom_user` 在 `osm_content` 数据库中。

- [ ] **Step 1: 在 getStoreDetail 方法中，fansMap 组装完成后，新增企微二维码查询**

在 `$fansMap` 组装完毕后（约 line 343）、`$clerkList = []` 循环之前，插入以下代码：

```php
        // 批量查企微「联系我」二维码（通过手机号匹配企微成员）
        $wecomQrMap = [];
        if (!empty($phones)) {
            $wecomDb = Db::connect('database.osm_content');
            $wecomUsers = $wecomDb->table('osm_wecom_user')
                ->where('mobile', 'in', $phones)
                ->where('contact_way_qr_code', 'neq', '')
                ->field('mobile, contact_way_qr_code')
                ->select();
            foreach ($wecomUsers as $wu) {
                $wecomQrMap[$wu['mobile']] = $wu['contact_way_qr_code'];
            }
        }
```

- [ ] **Step 2: 在 clerkList 循环中注入 qrCode 字段**

修改现有的 clerkList 组装循环，在 `$clerkItem["fansInfo"] = ...` 之后加一行：

```php
        $clerkList = [];
        foreach ($rawClerkList as $clerk) {
            $clerkItem = $clerk->toArray();
            $clerkItem["fansInfo"] = isset($fansMap[$clerkItem["telephone"]]) ? $fansMap[$clerkItem["telephone"]] : null;
            $clerkItem["qrCode"] = isset($wecomQrMap[$clerkItem["telephone"]]) ? $wecomQrMap[$clerkItem["telephone"]] : '';
            $clerkList[] = $clerkItem;
        }
```

- [ ] **Step 3: 验证 getStoreDetail 返回 qrCode**

找一个 zhangzhiwei 所关联的门店 storeId 进行测试：

```bash
# 先查 zhangzhiwei 的手机号
ssh root@101.37.182.77 "mysql -h rm-bp1t70309v10ei25p5o.mysql.rds.aliyuncs.com -u cc -p'cc@20210324#' osm-content -e \"SELECT userid, mobile FROM osm_wecom_user WHERE userid='zhangzhiwei'\""

# 用手机号查导购所在门店
ssh root@101.37.182.77 "mysql -h rm-bp1t70309v10ei25p5o.mysql.rds.aliyuncs.com -u cc -p'cc@20210324#' osm-content -e \"SELECT id, shop_id, telephone, name FROM osm_clerk WHERE telephone='<手机号>' AND status=1 AND del_flag=0\""

# 用 shop_id 反查 store.id
ssh root@101.37.182.77 "mysql -h rm-bp1t70309v10ei25p5o.mysql.rds.aliyuncs.com -u cc -p'cc@20210324#' osm-content -e \"SELECT id, name, relation_id FROM osm_store WHERE relation_id='<shop_id>' AND del_flag=0\""

# 调用 getStoreDetail 验证
curl -X POST "https://mrzz.osmyxy.com/api/nearby_store/getStoreDetail" \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "storeId=<store_id>"
```

Expected: clerkList 中 zhangzhiwei 对应的 clerk 有 `"qrCode": "https://p.qpic.cn/..."` 字段

- [ ] **Step 4: Commit TP5 后端改动**

```bash
ssh root@101.37.182.77 "cd /www/wwwroot/mrzz.osmyxy.com && git add application/api/controller/wechat_official/WecomManage.php application/api/controller/NearbyStore.php && git commit -m 'feat(wecom): add contact way QR code generation and getStoreDetail integration'"
```

---

### Task 4: TP5 后端 — 回调自动生成二维码

**Files:**
- Modify: 远程 `application/api/controller/wechat_official/WecomManage.php` — `handleContactChange()` 方法

**上下文说明:**
- `handleContactChange()` 在 line 2349 处，处理 `create_user` 和 `update_user` 事件
- 回调写入/更新 `osm_wecom_user` 表后，需要检查该成员是否 `follow_user=1` 且没有二维码

- [ ] **Step 1: 在 handleContactChange 的 create_user/update_user case 中，写入数据库后新增二维码生成逻辑**

在 `case 'create_user': case 'update_user':` 分支末尾、`break;` 之前，插入：

```php
                // 自动生成「联系我」二维码（如果配置了客户联系且尚未生成）
                $updatedUser = $db->table('osm_wecom_user')->where('userid', $userid)->find();
                if ($updatedUser && !empty($updatedUser['follow_user']) && empty($updatedUser['contact_way_config_id'])) {
                    $this->_createContactWay($userid);
                }
```

注意：此处 `follow_user` 字段是通过 `syncUsers` 批量同步的，回调时可能还没同步 `follow_user` 状态。所以这段代码主要覆盖的场景是：手动同步成员后、企微再推回调更新时。如果 `follow_user` 尚未同步到位，批量生成可以兜底。

- [ ] **Step 2: 验证回调代码已正确插入**

```bash
ssh root@101.37.182.77 "grep -A5 'contact_way_config_id' /www/wwwroot/mrzz.osmyxy.com/application/api/controller/wechat_official/WecomManage.php | head -15"
```

- [ ] **Step 3: Commit**

```bash
ssh root@101.37.182.77 "cd /www/wwwroot/mrzz.osmyxy.com && git add application/api/controller/wechat_official/WecomManage.php && git commit -m 'feat(wecom): auto-generate contact way QR on callback create/update_user'"
```

---

### Task 5: 小程序 — store-popup 展示动态二维码

**Files:**
- Modify: `/Users/zhangzhiwei/Desktop/code/miniprogram/osm-miniprogram/components/store-popup/store-popup.wxml:64-67`
- Modify: `/Users/zhangzhiwei/Desktop/code/miniprogram/osm-miniprogram/components/store-popup/store-popup.js`

**上下文说明:**
- `store-popup.wxml` line 64-67 是二维码区域，当前硬编码静态图片
- `store-popup.js` 中 `baList` 来自 `storeData.clerkList`，每个元素现在会包含 `qrCode` 字段
- 组件使用 `create.Component` 模式（无 store 绑定版本），标准微信小程序语法

- [ ] **Step 1: 修改 store-popup.wxml — 用动态 qrCode 替换硬编码图片**

将 line 64-67 从：

```xml
                <view class="sd-ba-qr-side">
                  <image class="sd-ba-qrcode" src="https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/store/cd753d0e64a77c8d24d822952f5e5ce5.png"
                    mode="aspectFit" show-menu-by-longpress="{{true}}" lazy-load />
                </view>
```

改为：

```xml
                <view class="sd-ba-qr-side" wx:if="{{item.qrCode}}" catchtap="onPreviewQrCode" data-url="{{item.qrCode}}">
                  <image class="sd-ba-qrcode" src="{{item.qrCode}}"
                    mode="aspectFit" show-menu-by-longpress="{{true}}" lazy-load />
                </view>
```

关键改动：
- `wx:if="{{item.qrCode}}"` — 没有二维码的 BA 不展示该区域
- `src="{{item.qrCode}}"` — 使用后端返回的动态 URL
- `catchtap="onPreviewQrCode"` — 点击放大预览
- `data-url="{{item.qrCode}}"` — 传递图片 URL 给事件

- [ ] **Step 2: 在 store-popup.js 的 methods 中新增 onPreviewQrCode**

在 `onRoutePlan` 方法之后（约 line 159 前）插入：

```javascript
    /**
     * 预览企微二维码（放大查看，方便长按识别）
     */
    onPreviewQrCode: function (e) {
      var url = e.currentTarget.dataset.url
      if (url) {
        wx.previewImage({
          current: url,
          urls: [url]
        })
      }
    },
```

- [ ] **Step 3: 在微信开发者工具中编译验证**

1. 打开微信开发者工具，加载 osm-miniprogram 项目
2. 进入 pages/home/maps 页面
3. 点击地图上任意门店 marker，打开 store-popup 弹窗
4. 确认：
   - zhangzhiwei 关联的门店中，该 BA 卡片右侧显示了企微二维码图片
   - 其他没有 qrCode 的 BA 不显示二维码区域
   - 点击二维码可以调起 `wx.previewImage` 放大查看
   - 长按二维码图片可以弹出微信原生菜单（识别二维码）

- [ ] **Step 4: Commit 小程序改动**

```bash
cd /Users/zhangzhiwei/Desktop/code/miniprogram/osm-miniprogram
git add components/store-popup/store-popup.wxml components/store-popup/store-popup.js
git commit -m "feat(store-popup): show dynamic WeCom contact QR code per BA"
```

---

### Task 6: 端到端验证 + 批量生成

- [ ] **Step 1: 端到端验证 zhangzhiwei**

完整流程验证：
1. 确认 `osm_wecom_user` 表中 zhangzhiwei 有 `contact_way_qr_code`
2. 确认 zhangzhiwei 的手机号在 `osm_clerk` 表中有对应记录且关联了某门店
3. 调用 `getStoreDetail` 验证该门店返回的 clerkList 中包含 `qrCode`
4. 在微信开发者工具中打开该门店弹窗，确认二维码展示正常
5. 用另一部手机扫描二维码，确认可以添加 zhangzhiwei 为企微好友

- [ ] **Step 2: 批量生成所有 follow_user=1 成员的二维码**

```bash
curl -X POST "https://mrzz.osmyxy.com/api/wechat_official/wecom_manage/batchGenerateContactWayQrCode"
```

Expected: 返回成功/失败计数

- [ ] **Step 3: 验证批量结果**

```bash
ssh root@101.37.182.77 "mysql -h rm-bp1t70309v10ei25p5o.mysql.rds.aliyuncs.com -u cc -p'cc@20210324#' osm-content -e \"SELECT COUNT(*) as total, SUM(CASE WHEN contact_way_qr_code != '' THEN 1 ELSE 0 END) as has_qr FROM osm_wecom_user WHERE follow_user=1\""
```

Expected: `has_qr` 应等于 `total`（所有配置了客户联系的成员都有二维码）

- [ ] **Step 4: 在 Web 后台注册批量生成按钮的 API（可选）**

如果需要在 `/wecom/user` 页面加一个「批量生成二维码」按钮，在 `mrzzapi_z.js` 中添加 API 定义（已在 Task 2 Step 5 中完成），然后在 `src/xtviews/wecom/user/index.vue` 的 `tableHeaderRight` slot 中添加按钮。

---

## 注意事项

1. **`generateContactWayQrCode` 和 `batchGenerateContactWayQrCode` 需要加入 `noNeedLogin` 或由已登录用户调用。** 当前 `WecomManage` 的 `noNeedLogin` 列表中已有部分方法（callback 等），测试时可临时加入，生产环境应通过 Web 后台登录态调用。

2. **NearbyStore 控制器的数据库连接需确认。** `getStoreDetail` 使用的 `ContentStoreModel` 等 Model 可能连的是 `osm_content` 数据库，也可能是默认数据库。`osm_wecom_user` 表在 `osm_content` 数据库中，所以查企微二维码时使用 `Db::connect('database.osm_content')` 确保连接正确。

3. **企微 API 频率限制：** `add_contact_way` 无明确官方频率限制文档，但批量生成时加了 200ms 间隔以防万一。如遇到 errcode 45009（频率超限），可加大间隔。
