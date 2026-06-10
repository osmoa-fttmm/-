CREATE TABLE `osm_problem_store` (
  `id`            VARCHAR(32) NOT NULL COMMENT '32位hex主键',
  `store_id`      VARCHAR(32) NOT NULL COMMENT 'osm_store.id',
  `source`        TINYINT     NOT NULL DEFAULT 1 COMMENT '1=规则识别 2=手动追加 3=手动排除',
  `note`          VARCHAR(255) DEFAULT NULL COMMENT '运营备注',
  `del_flag`      TINYINT     NOT NULL DEFAULT 0 COMMENT '0=有效 1=删除',
  `create_at`     DATETIME    NOT NULL,
  `update_at`     DATETIME    DEFAULT NULL,
  `create_by`     VARCHAR(64) DEFAULT NULL COMMENT 'admin user',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_store_id` (`store_id`),
  KEY `idx_source_del` (`source`, `del_flag`)
) ENGINE=InnoDB COMMENT='待修复的小程序门店配置';
