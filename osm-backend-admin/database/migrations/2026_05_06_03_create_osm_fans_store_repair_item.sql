CREATE TABLE `osm_fans_store_repair_item` (
  `id`             VARCHAR(32) NOT NULL,
  `run_id`         VARCHAR(32) NOT NULL,
  `openid`         VARCHAR(64) NOT NULL,
  `phone`          VARCHAR(32) DEFAULT NULL,
  `is_pos_member`  TINYINT     NOT NULL DEFAULT 0,
  `target_source`  VARCHAR(16) NOT NULL COMMENT 'pos/fallback/skip',
  `from_store_id`        VARCHAR(32) DEFAULT NULL COMMENT 'start 阶段 resolve 的 from（snapshot）',
  `actual_from_store_id` VARCHAR(32) DEFAULT NULL COMMENT 'apply 前 SELECT 的 from（CAS 用）',
  `to_store_id`          VARCHAR(32) DEFAULT NULL COMMENT 'start 阶段 resolve 的 target',
  `actual_to_store_id`   VARCHAR(32) DEFAULT NULL COMMENT 'apply 前 re-resolve 的 target',
  `before_json`    LONGTEXT    DEFAULT NULL,
  `status`         TINYINT     NOT NULL DEFAULT 0
                   COMMENT '0=pending 1=success 2=failed 3=skipped (drift 不独立 仍 status=1)',
  `error_msg`      VARCHAR(500) DEFAULT NULL,
  `create_at`      DATETIME    NOT NULL,
  `update_at`      DATETIME    DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_run_status` (`run_id`, `status`)
) ENGINE=InnoDB COMMENT='门店绑定修复明细';
