/**
  礼品手动发放 - 任务详情 + 进度轮询
  对称 inboxSend/detail.vue，差异：基本信息显示礼品信息（替代站内信文案）
 */
<template>
  <div v-loading="loading" class="gift-detail-main">
    <div class="header-bar">
      <el-button size="small" icon="el-icon-arrow-left" @click="goBack">返回列表</el-button>
      <span class="title">任务详情</span>
    </div>

    <el-card v-if="task.id" class="box-card" shadow="hover">
      <div slot="header"><i class="el-icon-info" /> 基本信息</div>
      <el-descriptions :column="2" border size="small">
        <el-descriptions-item label="任务名称">{{ task.task_name || '-' }}</el-descriptions-item>
        <el-descriptions-item label="任务ID">
          <span style="font-family: Menlo, Monaco, Consolas, monospace; font-size: 12px">{{ task.id }}</span>
        </el-descriptions-item>
        <el-descriptions-item label="礼品名称">{{ task.gift_name || '-' }}</el-descriptions-item>
        <el-descriptions-item label="礼品ID">
          <span style="font-family: Menlo, Monaco, Consolas, monospace; font-size: 12px">{{ task.gift_id || '-' }}</span>
        </el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="statusTag" size="small">{{ statusLabel }}</el-tag>
          <el-tag v-if="+task.recalled === 1" type="danger" size="small" effect="plain" style="margin-left: 6px">已撤回</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="选取方式">{{ targetTypeLabel }}</el-descriptions-item>
        <el-descriptions-item label="发送通知">
          <el-tag :type="+task.send_notice === 1 ? 'success' : 'info'" size="mini">
            {{ +task.send_notice === 1 ? '已发站内信' : '未发通知' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="创建人">{{ task.create_by_name || task.create_by || '-' }}</el-descriptions-item>
        <el-descriptions-item label="创建时间">{{ task.create_at || '-' }}</el-descriptions-item>
        <el-descriptions-item label="完成时间">{{ task.finish_at || '-' }}</el-descriptions-item>
        <el-descriptions-item v-if="+task.recalled === 1" label="撤回时间">{{ task.recalled_at || '-' }}</el-descriptions-item>
        <el-descriptions-item v-if="+task.recalled === 1" label="撤回影响">{{ task.recall_count }} 条</el-descriptions-item>
      </el-descriptions>
    </el-card>

    <el-card v-if="task.id" class="box-card" shadow="hover">
      <div slot="header">
        <i class="el-icon-data-line" /> 执行进度
        <span v-if="polling" class="poll-tip">
          <i class="el-icon-loading" /> 实时刷新中（5s）
        </span>
      </div>
      <el-descriptions :column="3" border size="small" class="mb-12">
        <el-descriptions-item label="总人数"><b>{{ task.total_count }}</b></el-descriptions-item>
        <el-descriptions-item label="成功"><span style="color: #67C23A; font-weight: 600">{{ task.success_count }}</span></el-descriptions-item>
        <el-descriptions-item label="失败"><span style="color: #F56C6C; font-weight: 600">{{ task.fail_count }}</span></el-descriptions-item>
      </el-descriptions>
      <el-progress
        :percentage="percent"
        :stroke-width="14"
        :color="task.fail_count > 0 ? '#E6A23C' : '#67C23A'"
        :text-inside="true"
      />
    </el-card>

    <el-card v-if="task.id && task.failed_list && task.failed_list.length > 0" class="box-card" shadow="hover">
      <div slot="header"><i class="el-icon-warning" /> 失败明细（最多展示 100 条）</div>
      <el-table :data="task.failed_list" size="mini" border max-height="400">
        <el-table-column prop="openid" label="openid" min-width="200" show-overflow-tooltip />
        <el-table-column prop="error_msg" label="失败原因" min-width="240" show-overflow-tooltip />
        <el-table-column prop="send_at" label="时间" width="160" />
      </el-table>
    </el-card>

    <div v-if="task.id" class="footer-actions">
      <el-button
        v-if="+task.recalled === 0 && +task.status !== 1"
        size="small"
        type="danger"
        plain
        icon="el-icon-refresh-left"
        @click="recall"
      >撤回此任务</el-button>
      <el-button
        v-if="+task.fail_count > 0 && +task.recalled === 0 && +task.status === 3"
        size="small"
        type="warning"
        plain
        icon="el-icon-refresh"
        @click="retryFailed"
      >重发失败 ({{ task.fail_count }})</el-button>
    </div>
  </div>
</template>

<script>
import mrzzapi from '@/api/mrzzapi'

const STATUS_MAP = { 1: '待处理', 2: '处理中', 3: '已完成', 4: '已失败' }
const STATUS_TAG = { 1: 'info', 2: '', 3: 'success', 4: 'danger' }
const TARGET_TYPE_MAP = { 1: '手动多选 / Excel 导入', 2: '按筛选条件' }

export default {
  data() {
    return {
      taskId: '',
      task: {},
      loading: false,
      polling: false,
      pollTimer: null
    }
  },
  computed: {
    statusLabel() {
      return STATUS_MAP[+this.task.status] || '-'
    },
    statusTag() {
      return STATUS_TAG[+this.task.status] || 'info'
    },
    targetTypeLabel() {
      return TARGET_TYPE_MAP[+this.task.target_type] || '-'
    },
    percent() {
      const total = +this.task.total_count || 0
      const done = (+this.task.success_count || 0) + (+this.task.fail_count || 0)
      return total > 0 ? Math.round(done * 100 / total) : 0
    }
  },
  created() {
    this.taskId = this.$route.params.id
    if (!this.taskId) {
      this.$message.error('缺少 id 参数')
      return
    }
    this.fetchDetail()
  },
  beforeDestroy() {
    this.stopPolling()
  },
  methods: {
    fetchDetail() {
      this.loading = true
      mrzzapi.giftSend.getDetail({ id: this.taskId }).then((res) => {
        this.loading = false
        if (res.code === 1 || res.code === 200) {
          this.task = res.data || {}
          if (+this.task.status === 1 || +this.task.status === 2) {
            this.startPolling()
          } else {
            this.stopPolling()
          }
        } else {
          this.$message.error(res.msg || '加载失败')
        }
      }).catch(() => { this.loading = false })
    },
    startPolling() {
      if (this.pollTimer) return
      this.polling = true
      this.pollTimer = setInterval(() => this.pollProgress(), 5000)
    },
    stopPolling() {
      this.polling = false
      if (this.pollTimer) {
        clearInterval(this.pollTimer)
        this.pollTimer = null
      }
    },
    pollProgress() {
      mrzzapi.giftSend.getProgress({ id: this.taskId }).then((res) => {
        if (res.code === 1 || res.code === 200) {
          this.task = {
            ...this.task,
            status: res.data.status,
            success_count: res.data.success_count,
            fail_count: res.data.fail_count,
            total_count: res.data.total_count,
            finish_at: res.data.finish_at,
            update_at: res.data.update_at
          }
          if (+this.task.status === 3 || +this.task.status === 4) {
            this.stopPolling()
            this.fetchDetail()
          }
        }
      }).catch(() => {})
    },
    recall() {
      this.$confirm(
        `确定撤回任务「${this.task.task_name}」吗？已发放但用户未核销的礼品将被软删除（小程序"我的礼品"将不再显示），已被用户扫码领取的礼品不受影响。`,
        '撤回确认',
        { confirmButtonText: '确定撤回', cancelButtonText: '取消', type: 'warning' }
      ).then(() => {
        mrzzapi.giftSend.recall({ id: this.taskId }).then((res) => {
          if (res.code === 1 || res.code === 200) {
            const recalled = res.data.recall_count || 0
            const skipped = res.data.skipped_consumed_count || 0
            let msg = `撤回成功，软删 ${recalled} 条`
            if (skipped > 0) msg += `；另有 ${skipped} 份已被用户领取，未撤回`
            this.$message.success(msg)
            this.fetchDetail()
          } else {
            this.$message.error(res.msg || '撤回失败')
          }
        })
      }).catch(() => {})
    },
    retryFailed() {
      this.$confirm(`确定重发 ${this.task.fail_count} 条失败记录吗？`, '提示', {
        confirmButtonText: '确定', cancelButtonText: '取消', type: 'warning'
      }).then(() => {
        mrzzapi.giftSend.retryFailed({ id: this.taskId }).then((res) => {
          if (res.code === 1 || res.code === 200) {
            this.$message.success('已重新加入队列')
            this.fetchDetail()
          } else {
            this.$message.error(res.msg || '重发失败')
          }
        })
      }).catch(() => {})
    },
    goBack() {
      this.$router.push('/integralMall/giftSendTask/index')
    }
  }
}
</script>

<style lang="scss" scoped>
.gift-detail-main {
  padding: 20px;
  .header-bar {
    display: flex;
    align-items: center;
    margin-bottom: 16px;
    .title {
      margin-left: 14px;
      font-size: 18px;
      font-weight: bold;
    }
  }
  .box-card {
    margin-bottom: 16px;
    ::v-deep .el-card__header {
      padding: 12px 20px;
      font-weight: 600;
      font-size: 14px;
      background: #fafafa;
      i { margin-right: 6px; color: #409EFF; }
    }
  }
  .poll-tip {
    float: right;
    font-size: 12px;
    color: #909399;
    font-weight: normal;
    i { margin-right: 4px; }
  }
  .mb-12 { margin-bottom: 12px; }
  .footer-actions {
    padding: 12px 20px;
    text-align: right;
    background: #fff;
    border-top: 1px solid #ebeef5;
    position: sticky;
    bottom: 0;
  }
}
</style>
