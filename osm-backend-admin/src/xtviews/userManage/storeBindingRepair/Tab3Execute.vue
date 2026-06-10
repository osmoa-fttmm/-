<template>
  <div v-if="startMeta">
    <div
      v-if="phase === 'confirm'"
      class="confirm-panel"
    >
      <h3>⚠ 二次确认</h3>
      <p>即将修复 <b>{{ startMeta.total }}</b> 条用户门店绑定</p>
      <p>POS 命中 {{ startMeta.pos }} / fallback 降级 {{ startMeta.fallback }} / 跳过 {{ startMeta.skipped }}</p>
      <p class="danger"><b>此操作不可撤销。</b></p>
      <div>
        请输入 "{{ startMeta.total }}" 确认：
        <el-input
          v-model="confirmInput"
          style="width:160px;margin:0 8px"
        />
        <el-button
          type="danger"
          :disabled="String(startMeta.total) !== confirmInput"
          @click="startExecute"
        >
          开始执行
        </el-button>
      </div>
    </div>

    <div
      v-else-if="phase === 'running'"
      class="progress-panel"
    >
      <h3>任务执行中</h3>
      <p class="run-id">runId: <code>{{ runId }}</code></p>
      <el-progress
        :percentage="percentage"
        :status="progressStatus"
      />
      <p class="counters">
        已完成 {{ totals.done }} / {{ startMeta.total }} | 失败 {{ totals.failed }} | 跳过 {{ totals.skipped }} | 漂移 {{ totals.drift }}（success 子集） | CAS 跳过 {{ totals.concurrent_skipped }}
      </p>
      <p>当前批：{{ batchIdx }}</p>
      <el-button
        :disabled="cancelling"
        @click="onCancel"
      >
        {{ cancelling ? '取消中...' : '取消任务' }}
      </el-button>
    </div>

    <div
      v-else-if="phase === 'done'"
      class="done-panel"
    >
      <h3>任务已结束</h3>
      <p>状态：<el-tag :type="finalTagType">{{ finalStatus }}</el-tag></p>
      <p>成功 {{ totals.done }}（含漂移 {{ totals.drift }}）/ 失败 {{ totals.failed }} / 跳过 {{ totals.skipped }}</p>
      <el-button
        type="primary"
        @click="$emit('finished')"
      >
        查看任务详情
      </el-button>
    </div>
  </div>
</template>

<script>
import mrzzapi from '@/api/mrzzapi_z'

const POLL_IDLE_MS = 200

export default {
  name: 'Tab3Execute',
  props: {
    runId: {
      type: String,
      default: ''
    },
    startMeta: {
      type: Object,
      default: null
    }
  },
  data() {
    return {
      phase: 'confirm',
      confirmInput: '',
      totals: {
        done: 0,
        failed: 0,
        skipped: 0,
        drift: 0,
        concurrent_skipped: 0
      },
      batchIdx: 0,
      finalStatus: '',
      cancelling: false,
      polling: false
    }
  },
  computed: {
    percentage() {
      const t = this.startMeta ? this.startMeta.total : 0
      if (t === 0) return 100
      const finished = this.totals.done + this.totals.failed + this.totals.skipped
      return Math.min(100, Math.round((finished / t) * 100))
    },
    progressStatus() {
      if (this.phase === 'done') {
        if (this.totals.failed > 0) return 'exception'
        return 'success'
      }
      return null
    },
    finalTagType() {
      if (this.finalStatus === 'success') return 'success'
      if (this.finalStatus === 'success_with_drift') return 'warning'
      if (this.finalStatus === 'partial_failed') return 'danger'
      if (this.finalStatus === 'cancelled') return 'info'
      return ''
    }
  },
  watch: {
    runId() {
      this.resetState()
    }
  },
  beforeDestroy() {
    this.polling = false
  },
  methods: {
    resetState() {
      this.phase = 'confirm'
      this.confirmInput = ''
      this.totals = {
        done: 0,
        failed: 0,
        skipped: 0,
        drift: 0,
        concurrent_skipped: 0
      }
      this.batchIdx = 0
      this.finalStatus = ''
      this.polling = false
    },
    async startExecute() {
      this.phase = 'running'
      this.polling = true
      while (this.polling) {
        let res
        try {
          res = await mrzzapi._z.fansStoreRepair.runBatch({
            runId: this.runId,
            batchSize: 200
          })
        } catch (e) {
          this.$message.error('runBatch 异常：' + e.message)
          break
        }
        if (res.code !== 200) {
          this.$message.error(res.msg || 'runBatch 失败')
          break
        }
        const d = res.data
        this.totals.done += d.done
        this.totals.failed += d.failed
        this.totals.skipped += d.skipped
        this.totals.drift += d.drift
        this.totals.concurrent_skipped += d.concurrent_skipped
        this.batchIdx++

        if (d.cancelled) {
          this.finalStatus = 'cancelled'
          this.phase = 'done'
          break
        }
        if (d.finished) {
          if (this.totals.failed > 0) {
            this.finalStatus = 'partial_failed'
          } else if (this.startMeta.total > 0 && this.totals.drift / this.startMeta.total > 0.05) {
            this.finalStatus = 'success_with_drift'
          } else {
            this.finalStatus = 'success'
          }
          this.phase = 'done'
          break
        }
        // 200ms idle 节流
        await new Promise((r) => setTimeout(r, POLL_IDLE_MS))
      }
      this.polling = false
    },
    onCancel() {
      this.cancelling = true
      mrzzapi._z.fansStoreRepair.cancel({ runId: this.runId }).then((res) => {
        if (res.code === 200) {
          this.$message.info('已请求取消，正在执行的批次结束后停止')
        }
      }).finally(() => {
        this.cancelling = false
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.confirm-panel,
.progress-panel,
.done-panel {
  padding: 24px 16px;
}
.danger {
  color: #f56c6c;
  font-size: 14px;
}
.run-id {
  color: #999;
  font-size: 12px;
}
.counters {
  margin: 12px 0;
}
</style>
