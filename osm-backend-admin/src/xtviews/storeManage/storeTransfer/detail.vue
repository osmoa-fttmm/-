/**
  门店转移 - 详情页
 */
<template>
  <div class="store-transfer-detail" v-loading="pageLoading">
    <div class="title">
      转移任务详情
      <el-button size="mini" style="float:right;margin-top:2px" @click="goBack">
        <i class="el-icon-back"></i> 返回列表
      </el-button>
    </div>

    <!-- 顶部信息卡 -->
    <el-card class="box-card info-card" shadow="hover">
      <div slot="header">
        <i class="el-icon-document-checked"></i> 任务信息
        <el-tag
          :type="statusTag"
          :style="taskInfo.status === 1 ? {} : {}"
          size="small"
          style="margin-left: 12px"
        >
          {{ statusLabel }}
        </el-tag>
      </div>
      <el-descriptions :column="3" border size="small">
        <el-descriptions-item label="任务ID">{{ taskInfo.id || '-' }}</el-descriptions-item>
        <el-descriptions-item label="任务名称">{{ taskInfo.task_name || '-' }}</el-descriptions-item>
        <el-descriptions-item label="转移模式">
          <el-tag
            :type="modeTagType"
            :style="taskInfo.transfer_mode === 3 ? purpleStyle : {}"
            size="mini"
          >
            {{ modeLabel }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="目标小程序门店">{{ taskInfo.target_mp_store_name || '-' }}</el-descriptions-item>
        <el-descriptions-item label="目标POS门店">{{ taskInfo.target_pos_store_name || '-' }}</el-descriptions-item>
        <el-descriptions-item label="人群选取方式">{{ taskInfo.crowd_source === 2 ? '手机号导入' : '按门店选取' }}</el-descriptions-item>
        <el-descriptions-item label="源门店">
          <span class="source-stores">{{ sourceStoreDisplay }}</span>
        </el-descriptions-item>
        <el-descriptions-item label="总人数">
          <span class="font-bold">{{ taskInfo.total_count || 0 }}</span>
        </el-descriptions-item>
        <el-descriptions-item label="成功 / 失败">
          <span style="color:#67C23A">{{ taskInfo.success_count || 0 }}</span>
          <span style="margin: 0 4px">/</span>
          <span style="color:#F56C6C">{{ taskInfo.fail_count || 0 }}</span>
        </el-descriptions-item>
        <el-descriptions-item label="操作人">{{ taskInfo.operator_name || '-' }}</el-descriptions-item>
        <el-descriptions-item label="创建时间">{{ taskInfo.created_at || '-' }}</el-descriptions-item>
        <el-descriptions-item label="完成时间">{{ taskInfo.finished_at || '-' }}</el-descriptions-item>
      </el-descriptions>
      <div v-if="taskInfo.remark" class="remark-row">
        <span class="remark-label">备注：</span>{{ taskInfo.remark }}
      </div>
    </el-card>

    <!-- 进度条 -->
    <el-card v-if="taskInfo.total_count > 0" class="box-card" shadow="hover">
      <div slot="header"><i class="el-icon-data-line"></i> 执行进度</div>
      <el-progress
        :percentage="progressPercent"
        :color="progressColor"
        :stroke-width="20"
        :text-inside="true"
        :format="progressFormat"
      />
      <div class="progress-stats">
        <span>总计 <b>{{ taskInfo.total_count || 0 }}</b></span>
        <span style="color:#67C23A">成功 <b>{{ taskInfo.success_count || 0 }}</b></span>
        <span style="color:#F56C6C">失败 <b>{{ taskInfo.fail_count || 0 }}</b></span>
        <span style="color:#909399">跳过 <b>{{ taskInfo.skip_count || 0 }}</b></span>
      </div>
    </el-card>

    <!-- 明细列表 -->
    <el-card class="box-card" shadow="hover">
      <div slot="header">
        <i class="el-icon-s-grid"></i> 转移明细
      </div>
      <div class="detail-filter">
        <el-select
          v-model="detailFilter.process_status"
          placeholder="处理状态"
          size="mini"
          clearable
          style="width: 140px; margin-right: 10px"
          @change="onDetailFilterChange"
        >
          <el-option label="全部" value="" />
          <el-option label="成功" :value="1" />
          <el-option label="失败" :value="2" />
          <el-option label="跳过" :value="3" />
          <el-option label="待处理" :value="0" />
        </el-select>
        <el-input
          v-model="detailFilter.phone"
          placeholder="手机号"
          size="mini"
          clearable
          style="width: 180px; margin-right: 10px"
          @keyup.enter.native="onDetailFilterChange"
        />
        <el-button size="mini" type="primary" @click="onDetailFilterChange">查询</el-button>
        <el-button size="mini" @click="resetDetailFilter">重置</el-button>
        <div class="detail-actions">
          <el-button
            v-if="taskInfo.status === 3"
            size="mini"
            type="danger"
            plain
            :loading="retryLoading"
            @click="retryFailed"
          >
            <i class="el-icon-refresh"></i> 重试失败记录
          </el-button>
          <el-button size="mini" type="success" plain @click="exportDetail">
            <i class="el-icon-download"></i> 导出明细
          </el-button>
          <el-button size="mini" @click="goBack">
            <i class="el-icon-back"></i> 返回列表
          </el-button>
        </div>
      </div>

      <el-table
        :data="detailList"
        border
        size="mini"
        v-loading="detailLoading"
        style="width: 100%"
        empty-text="暂无明细数据"
      >
        <el-table-column prop="phone" label="手机号" width="130" align="center">
          <template slot-scope="{ row }">{{ maskPhone(row.phone) }}</template>
        </el-table-column>
        <el-table-column prop="name" label="姓名" width="100" align="center" />
        <el-table-column prop="member_code" label="会员卡号" width="150" align="center" show-overflow-tooltip />
        <el-table-column label="小程序转移" width="110" align="center">
          <template slot-scope="{ row }">
            <el-tag
              v-if="row.mp_status !== undefined && row.mp_status !== null"
              :type="processStatusTag(row.mp_status)"
              size="mini"
            >
              {{ processStatusLabel(row.mp_status) }}
            </el-tag>
            <span v-else style="color:#C0C4CC">-</span>
          </template>
        </el-table-column>
        <el-table-column label="POS转移" width="110" align="center">
          <template slot-scope="{ row }">
            <el-tag
              v-if="row.pos_status !== undefined && row.pos_status !== null"
              :type="processStatusTag(row.pos_status)"
              size="mini"
            >
              {{ processStatusLabel(row.pos_status) }}
            </el-tag>
            <span v-else style="color:#C0C4CC">-</span>
          </template>
        </el-table-column>
        <el-table-column prop="from_mp_store_name" label="原小程序门店" min-width="140" align="center" show-overflow-tooltip />
        <el-table-column prop="from_pos_store_name" label="原POS门店" min-width="140" align="center" show-overflow-tooltip />
        <el-table-column prop="mp_gift_count" label="兑换券变更数" width="110" align="center">
          <template slot-scope="{ row }">
            <span :style="{ color: row.mp_gift_count > 0 ? '#E6A23C' : '' }">{{ row.mp_gift_count || 0 }}</span>
          </template>
        </el-table-column>
        <el-table-column label="失败原因" width="140" align="center">
          <template slot-scope="{ row }">
            <el-tooltip
              v-if="row.mp_fail_reason || row.pos_fail_reason"
              :content="row.mp_fail_reason || row.pos_fail_reason"
              placement="top"
              effect="dark"
            >
              <span class="fail-reason-text">{{ row.mp_fail_reason || row.pos_fail_reason }}</span>
            </el-tooltip>
            <span v-else style="color:#C0C4CC">-</span>
          </template>
        </el-table-column>
        <el-table-column prop="processed_at" label="处理时间" width="155" align="center" />
      </el-table>

      <div class="pagination-wrap">
        <el-pagination
          background
          layout="total, sizes, prev, pager, next, jumper"
          :total="detailTotal"
          :page-sizes="[20, 50, 100]"
          :page-size.sync="detailPageSize"
          :current-page.sync="detailPage"
          @size-change="fetchDetailList"
          @current-change="fetchDetailList"
        />
      </div>
    </el-card>
  </div>
</template>

<script>
import mrzzapi from '@/api/mrzzapi'

const MODE_MAP = { 1: '小程序门店转移', 2: 'POS门店转移', 3: '双转移' }
const MODE_TAG = { 1: '', 2: 'warning', 3: '' }
const STATUS_MAP = { 0: '待执行', 1: '执行中', 2: '已完成', 3: '部分失败' }
const STATUS_TAG = { 0: 'info', 1: '', 2: 'success', 3: 'danger' }
const PROCESS_STATUS_MAP = { 0: '待处理', 1: '成功', 2: '失败', 3: '跳过' }
const PROCESS_STATUS_TAG = { 0: 'info', 1: 'success', 2: 'danger', 3: 'info' }

export default {
  data() {
    return {
      taskId: '',
      pageLoading: false,
      taskInfo: {},
      // 明细
      detailList: [],
      detailTotal: 0,
      detailPage: 1,
      detailPageSize: 20,
      detailLoading: false,
      detailFilter: {
        process_status: '',
        phone: ''
      },
      // 轮询
      pollTimer: null,
      // 操作
      retryLoading: false,
      purpleStyle: { backgroundColor: '#722ed1', borderColor: '#722ed1', color: '#fff' }
    }
  },
  computed: {
    modeLabel() {
      return MODE_MAP[this.taskInfo.transfer_mode] || '-'
    },
    modeTagType() {
      return MODE_TAG[this.taskInfo.transfer_mode] || 'info'
    },
    statusLabel() {
      return STATUS_MAP[this.taskInfo.status] || '-'
    },
    statusTag() {
      return STATUS_TAG[this.taskInfo.status] || 'info'
    },
    progressPercent() {
      const total = this.taskInfo.total_count || 0
      if (total === 0) return 0
      const done = (this.taskInfo.success_count || 0) + (this.taskInfo.fail_count || 0) + (this.taskInfo.skip_count || 0)
      return Math.min(Math.round((done / total) * 100), 100)
    },
    progressColor() {
      if (this.taskInfo.status === 3) return '#F56C6C'
      if (this.taskInfo.status === 2) return '#67C23A'
      return '#409EFF'
    },
    sourceStoreDisplay() {
      const mpIds = this.taskInfo.source_mp_store_ids
      const posIds = this.taskInfo.source_pos_store_ids
      const parts = []
      if (mpIds && mpIds.length) {
        parts.push('小程序门店ID: ' + (Array.isArray(mpIds) ? mpIds.join(', ') : mpIds))
      }
      if (posIds && posIds.length) {
        parts.push('POS门店ID: ' + (Array.isArray(posIds) ? posIds.join(', ') : posIds))
      }
      return parts.length > 0 ? parts.join(' | ') : '-'
    }
  },
  created() {
    this.taskId = this.$route.params.id
    if (this.taskId) {
      this.loadDetail()
    }
  },
  beforeDestroy() {
    if (this.pollTimer) {
      clearInterval(this.pollTimer)
      this.pollTimer = null
    }
  },
  methods: {
    loadDetail() {
      this.pageLoading = true
      mrzzapi.storeTransfer.detail({ task_id: this.taskId }).then(res => {
        this.pageLoading = false
        if (res.code === 1 || res.code === 200) {
          this.taskInfo = res.data.task || res.data || {}
          this.fetchDetailList()
          this.startPolling()
        } else {
          this.$message.error(res.msg || '获取任务详情失败')
        }
      }).catch(() => {
        this.pageLoading = false
        this.$message.error('获取任务详情异常')
      })
    },
    fetchDetailList() {
      this.detailLoading = true
      const params = {
        task_id: this.taskId,
        page: this.detailPage,
        page_size: this.detailPageSize,
        process_status: this.detailFilter.process_status,
        phone: this.detailFilter.phone
      }
      mrzzapi.storeTransfer.detail(params).then(res => {
        this.detailLoading = false
        if (res.code === 1 || res.code === 200) {
          const details = res.data.details || {}
          this.detailList = details.list || []
          this.detailTotal = details.total || 0
        }
      }).catch(() => {
        this.detailLoading = false
      })
    },
    onDetailFilterChange() {
      this.detailPage = 1
      this.fetchDetailList()
    },
    resetDetailFilter() {
      this.detailFilter.process_status = ''
      this.detailFilter.phone = ''
      this.detailPage = 1
      this.fetchDetailList()
    },
    // 轮询进度
    startPolling() {
      if (this.pollTimer) {
        clearInterval(this.pollTimer)
        this.pollTimer = null
      }
      if (this.taskInfo.status === 1) {
        this.pollTimer = setInterval(() => {
          mrzzapi.storeTransfer.progress({ task_id: this.taskId }).then(res => {
            if (res.code === 1 || res.code === 200) {
              const d = res.data || {}
              this.taskInfo.progress = d.progress
              this.taskInfo.success_count = d.success_count
              this.taskInfo.fail_count = d.fail_count
              this.taskInfo.skip_count = d.skip_count
              this.taskInfo = { ...this.taskInfo }
              if (d.status !== 1) {
                clearInterval(this.pollTimer)
                this.pollTimer = null
                this.loadDetail()
              }
            }
          })
        }, 3000)
      }
    },
    // 重试失败
    retryFailed() {
      this.$confirm('确定要重试所有失败记录吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.retryLoading = true
        mrzzapi.storeTransfer.retryFailed({ task_id: this.taskId }).then(res => {
          this.retryLoading = false
          if (res.code === 1 || res.code === 200) {
            this.$message.success('已重新提交执行')
            this.loadDetail()
          } else {
            this.$message.error(res.msg || '重试失败')
          }
        }).catch(() => {
          this.retryLoading = false
          this.$message.error('重试请求异常')
        })
      }).catch(() => {})
    },
    // 导出明细
    exportDetail() {
      const params = {
        task_id: this.taskId,
        process_status: this.detailFilter.process_status,
        phone: this.detailFilter.phone
      }
      mrzzapi.storeTransfer.exportDetail(params).then(res => {
        const link = document.createElement('a')
        const blob = new Blob([res], { type: 'application/vnd.ms-excel' })
        link.style.display = 'none'
        link.href = URL.createObjectURL(blob)
        link.download = `转移明细_${this.taskId}.xlsx`
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
        this.$message.success('导出成功')
      }).catch(() => {
        this.$message.error('导出失败')
      })
    },
    // 进度格式化
    progressFormat(percentage) {
      if (this.taskInfo.status === 2) return '已完成'
      if (this.taskInfo.status === 3) return `${percentage}% (部分失败)`
      return `${percentage}%`
    },
    // 处理状态
    processStatusLabel(status) {
      return PROCESS_STATUS_MAP[status] || '-'
    },
    processStatusTag(status) {
      return PROCESS_STATUS_TAG[status] || 'info'
    },
    // 手机号脱敏
    maskPhone(phone) {
      if (!phone) return '-'
      const str = String(phone)
      if (str.length >= 7) {
        return str.substring(0, 3) + '****' + str.substring(str.length - 4)
      }
      return str
    },
    goBack() {
      this.$router.push('/storeManage/storeTransfer/index')
    }
  }
}
</script>

<style lang="scss" scoped>
.store-transfer-detail {
  padding: 20px;

  .title {
    font-size: 20px;
    font-weight: bold;
    margin-bottom: 16px;
  }

  .box-card {
    margin-bottom: 16px;

    ::v-deep .el-card__header {
      padding: 12px 20px;
      font-weight: 600;
      font-size: 14px;
      background: #fafafa;

      i {
        margin-right: 6px;
        color: #409EFF;
      }
    }
  }

  .info-card {
    .remark-row {
      margin-top: 12px;
      padding: 8px 12px;
      background: #f5f7fa;
      border-radius: 4px;
      font-size: 13px;
      color: #606266;

      .remark-label {
        color: #909399;
        font-weight: 500;
      }
    }

    .source-stores {
      max-width: 300px;
      display: inline-block;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      vertical-align: middle;
    }
  }

  .font-bold {
    font-weight: 600;
  }

  .progress-stats {
    display: flex;
    gap: 24px;
    margin-top: 12px;
    font-size: 13px;
    color: #606266;

    b {
      margin-left: 4px;
    }
  }

  .detail-filter {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    margin-bottom: 12px;

    .detail-actions {
      margin-left: auto;
      display: flex;
      gap: 8px;
    }
  }

  .fail-reason-text {
    color: #F56C6C;
    max-width: 120px;
    display: inline-block;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    cursor: pointer;
  }

  .pagination-wrap {
    margin-top: 16px;
    text-align: right;
  }
}
</style>
