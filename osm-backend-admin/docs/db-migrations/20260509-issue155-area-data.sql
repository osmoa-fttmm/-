-- ISSUE-155 · Milestone 1 · Step 1
-- 创建 osm-content.osm_area_data + osm_area_version 两表
-- 执行环境：osm-content RDS (rm-bp1t70309v10ei25p5o.mysql.rds.aliyuncs.com)
-- 执行人 / 时间：OSM2 #07 agent · 2026-05-09 17:18

USE `osm-content`;

CREATE TABLE IF NOT EXISTS `osm_area_data` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `code` VARCHAR(12) NOT NULL COMMENT 'GB/T 2260 编码（来自 element-china-area-data v5.0.2 包内 value）',
  `name` VARCHAR(64) NOT NULL COMMENT '名称（来自 element-china-area-data v5.0.2 包内 label）',
  `parent_code` VARCHAR(12) NOT NULL DEFAULT '0' COMMENT '父级编码 · 0 表示省级根',
  `level` TINYINT UNSIGNED NOT NULL COMMENT '1=省 2=市 3=区/县',
  `pinyin` VARCHAR(64) NOT NULL DEFAULT '' COMMENT '全拼小写（PHP CLI 用 overtrue/pinyin 计算）',
  `short_code` VARCHAR(8) NOT NULL DEFAULT '' COMMENT '首字母简码',
  `sort` INT UNSIGNED NOT NULL DEFAULT 0,
  `status` TINYINT UNSIGNED NOT NULL DEFAULT 1 COMMENT '1=启用 0=停用',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_code` (`code`),
  KEY `idx_parent` (`parent_code`, `status`, `sort`),
  KEY `idx_level` (`level`, `status`),
  KEY `idx_pinyin` (`short_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='省市区行政区划 · ISSUE-155';

CREATE TABLE IF NOT EXISTS `osm_area_version` (
  `id` TINYINT UNSIGNED NOT NULL DEFAULT 1,
  `version` BIGINT UNSIGNED NOT NULL DEFAULT 1 COMMENT '单调递增版本号',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  CHECK (`id` = 1)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='省市区数据版本单行表 · ISSUE-155';

INSERT INTO `osm_area_version` (`id`, `version`) VALUES (1, 1)
  ON DUPLICATE KEY UPDATE `version` = `version`;

-- 备注：RDS MySQL 8.0.24 实测 SHOW CREATE TABLE 不回显 CHECK 约束，但语法兼容。
-- 业务侧通过 DEFAULT id=1 + INSERT id=1 兜底单行约束。
