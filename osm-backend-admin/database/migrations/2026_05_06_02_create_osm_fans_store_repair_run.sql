CREATE TABLE `osm_fans_store_repair_run` (
  `id`               VARCHAR(32) NOT NULL,
  `status`           TINYINT     NOT NULL DEFAULT 0
                     COMMENT '0=draft 1=running 2=success 3=partial_failed 4=cancelled 5=cancelling 6=success_with_drift',
  `total_count`      INT         NOT NULL DEFAULT 0,
  `done_count`       INT         NOT NULL DEFAULT 0 COMMENT '含 drift item',
  `failed_count`     INT         NOT NULL DEFAULT 0,
  `skipped_count`    INT         NOT NULL DEFAULT 0,
  `pos_count`        INT         NOT NULL DEFAULT 0,
  `fallback_count`   INT         NOT NULL DEFAULT 0,
  `drift_count`      INT         NOT NULL DEFAULT 0 COMMENT 'apply 前 resolve 与 start 快照漂移的 item 数（done_count 子集）',
  `concurrent_skipped_count` INT NOT NULL DEFAULT 0 COMMENT 'CAS 失败的 item 数（skipped_count 子集）',
  `problem_store_ids` TEXT       DEFAULT NULL COMMENT 'JSON 数组',
  `options_json`     TEXT        DEFAULT NULL COMMENT '{nonPosBehavior, batchSize, problemStoreSnapshot[]}',
  `create_at`        DATETIME    NOT NULL,
  `update_at`        DATETIME    DEFAULT NULL,
  `finish_at`        DATETIME    DEFAULT NULL,
  `create_by`        VARCHAR(64) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_status_create_at` (`status`, `create_at`),
  KEY `idx_create_by_status` (`create_by`, `status`)
) ENGINE=InnoDB COMMENT='门店绑定批量修复任务头';
