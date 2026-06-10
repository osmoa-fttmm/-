-- 菜单注册（用户手工执行）
--
-- 数据库：osm-content（PHP 与 Java 共享的业务主库）
--   - PHP 通过 application/database.php 的 connection 'osm_content'
--     映射到物理库 osm-content（prefix=osm_）
--   - Java 通过 application.yml 直连 osm-content
--   - 本工具的 3 张新表（osm_problem_store / osm_fans_store_repair_run /
--     osm_fans_store_repair_item）也都建在此库
-- RDS host：rm-bp1t70309v10ei25p.mysql.rds.aliyuncs.com
-- 表名：sys_menu（RuoYi/MyBatis-Plus 风格，
--        cn.surto.manage.core.module.permission.entity.SysMenu）
--
-- 已确认现有数据（参考兄弟节点 sort 与 parent_ids 格式）：
--   父菜单「用户管理」: id=c26d98e1602244cebcfe4f0a9b9f6a4e
--   兄弟示例：
--     userManage_deactivate (sort=3, href=/userManage/deactivate)
--     userManage_avatar     (sort=4, href=/userManage/avatar)
--   parent_ids 格式：'1,c26d98e1602244cebcfe4f0a9b9f6a4e,'
--                  （祖先链逗号分隔 + 末尾逗号）
--
-- INSERT 语句（直接在 osm-content 库执行，无需替换占位）：

INSERT INTO sys_menu (
  id, parent_id, parent_ids, name, type, sort, href,
  icon, is_show, code, permission,
  create_by, create_at, del_flag
) VALUES (
  REPLACE(UUID(), '-', ''),
  'c26d98e1602244cebcfe4f0a9b9f6a4e',
  '1,c26d98e1602244cebcfe4f0a9b9f6a4e,',
  '修复门店绑定',
  1,                                    -- type: 1=菜单
  5,                                    -- sort: 排在 avatar (sort=4) 之后
  '/userManage/storeBindingRepair',
  NULL,
  1,                                    -- is_show: 显示
  'userManage_storeBindingRepair',      -- code: 必须与 Vue 路由 meta.roles 完全一致
  NULL,                                 -- permission (shiro 预留)
  'admin',
  NOW(),
  0
);

-- 验证：
-- SELECT id, name, href, code, parent_id
-- FROM sys_menu WHERE code='userManage_storeBindingRepair';

-- 角色挂载（用户后续操作）：
-- 在后台「角色管理」页面给 admin 自己的角色勾选「修复门店绑定」即可，
-- 无需手工写 sys_role_menu。
