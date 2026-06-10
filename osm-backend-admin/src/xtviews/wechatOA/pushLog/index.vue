<template>
  <div class="wechatoa-push-log">
    <div class="title">推送日志</div>

    <div class="push-switch" style="margin-bottom: 16px; padding: 12px 16px; background: #fff; border: 1px solid #EBEEF5; border-radius: 4px; display: flex; align-items: center;">
      <span style="margin-right: 12px; font-size: 14px;">订单推送服务</span>
      <el-switch v-model="pushEnabled" :loading="switchLoading" active-text="已开启" inactive-text="已关闭" active-color="#67C23A" @change="togglePush" />
      <span style="margin-left: 16px; color: #909399; font-size: 12px;">{{ pushEnabled ? '每天10:00自动推送前一天的消费订单通知' : '推送已关闭，不会发送模板消息' }}</span>
    </div>

    <!-- 批次列表 -->
    <el-table :data="batchList" v-loading="batchLoading" border size="small" style="margin-bottom: 20px;">
      <el-table-column prop="id" label="批次ID" width="70" align="center" />
      <el-table-column prop="push_date" label="消费日期" width="110" align="center" />
      <el-table-column label="状态" width="90" align="center">
        <template slot-scope="{ row }">
          <el-tag :type="row.status === 'completed' ? 'success' : row.status === 'running' ? 'warning' : 'danger'" size="mini">
            {{ { completed: '已完成', running: '进行中', failed: '失败' }[row.status] || row.status }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="total_count" label="消费会员" width="90" align="center" />
      <el-table-column label="可推送" width="80" align="center">
        <template slot-scope="{ row }">
          <span style="color: #409EFF; font-weight: bold;">{{ row.pushable_count }}</span>
        </template>
      </el-table-column>
      <el-table-column label="成功" width="70" align="center">
        <template slot-scope="{ row }">
          <span style="color: #67C23A; font-weight: bold;">{{ row.success_count }}</span>
        </template>
      </el-table-column>
      <el-table-column label="失败" width="70" align="center">
        <template slot-scope="{ row }">
          <span :style="{ color: row.fail_count > 0 ? '#F56C6C' : '#909399', fontWeight: row.fail_count > 0 ? 'bold' : 'normal' }">{{ row.fail_count }}</span>
        </template>
      </el-table-column>
      <el-table-column label="无openid" width="90" align="center">
        <template slot-scope="{ row }">
          <span style="color: #E6A23C;">{{ row.no_openid_count }}</span>
        </template>
      </el-table-column>
      <el-table-column label="防重跳过" width="80" align="center">
        <template slot-scope="{ row }">
          <span style="color: #909399;">{{ row.dedup_count }}</span>
        </template>
      </el-table-column>
      <el-table-column prop="started_at" label="开始时间" width="155" align="center" />
      <el-table-column prop="finished_at" label="完成时间" width="155" align="center" />
      <el-table-column label="操作" width="100" align="center">
        <template slot-scope="{ row }">
          <el-button size="mini" type="text" icon="el-icon-document" @click="viewDetail(row)">明细</el-button>
        </template>
      </el-table-column>
    </el-table>
    <el-pagination
      small background layout="total, prev, pager, next"
      :total="batchTotal" :page-size="batchPageSize"
      :current-page.sync="batchPage" @current-change="fetchBatchList"
      style="text-align: right; margin-bottom: 20px;"
    />

    <!-- 推送明细弹窗 -->
    <el-dialog
      :visible.sync="detailVisible"
      :title="'推送明细 — 批次 #' + (currentBatch.id || '') + '（' + (currentBatch.push_date || '') + '）'"
      width="1050px"
      :close-on-click-modal="false"
      @open="fetchLogList"
    >
      <div style="margin-bottom: 12px;">
        <el-select v-model="logFilter.status" placeholder="状态筛选" size="small" clearable @change="onLogFilterChange" style="width: 120px; margin-right: 10px;">
          <el-option label="全部" value="" />
          <el-option label="成功" value="success" />
          <el-option label="失败" value="fail" />
          <el-option label="跳过" value="skip" />
        </el-select>
        <el-tag v-if="logFilter.status" size="small" :type="{ success: 'success', fail: 'danger', skip: 'info' }[logFilter.status]" style="margin-right: 8px;">
          {{ { success: '仅看成功', fail: '仅看失败', skip: '仅看跳过' }[logFilter.status] }}
        </el-tag>
        <el-tag size="small" type="info" effect="plain" style="margin-left: 8px;">
          共 {{ logTotal }} 条
        </el-tag>
      </div>
      <el-table :data="logList" v-loading="logLoading" border size="small" max-height="450">
        <el-table-column prop="member_code" label="会员卡号" width="160" show-overflow-tooltip />
        <el-table-column prop="member_name" label="姓名" width="80" align="center" />
        <el-table-column prop="phone" label="手机号" width="120" align="center" />
        <el-table-column label="订单数" width="70" align="center">
          <template slot-scope="{ row }">{{ row.order_count }}</template>
        </el-table-column>
        <el-table-column label="金额" width="100" align="right">
          <template slot-scope="{ row }">¥{{ row.total_amount }}</template>
        </el-table-column>
        <el-table-column label="件数" width="60" align="center">
          <template slot-scope="{ row }">{{ row.total_quantity }}</template>
        </el-table-column>
        <el-table-column prop="store_names" label="门店" min-width="140" show-overflow-tooltip />
        <el-table-column label="状态" width="70" align="center">
          <template slot-scope="{ row }">
            <el-tag :type="row.status === 'success' ? 'success' : row.status === 'fail' ? 'danger' : 'info'" size="mini">
              {{ { success: '成功', fail: '失败', skip: '跳过' }[row.status] }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="fail_reason" label="失败原因" min-width="180" show-overflow-tooltip />
      </el-table>
      <el-pagination
        small background layout="total, prev, pager, next"
        :total="logTotal" :page-size="logPageSize"
        :current-page.sync="logPage" @current-change="fetchLogList"
        style="text-align: right; margin-top: 12px;"
      />
    </el-dialog>
  </div>
</template>

<script>
import mrzzapi from '@/api/mrzzapi'

export default {
  name: 'wechatOA_pushLog_index',
  data() {
    return {
      pushEnabled: false,
      switchLoading: false,
      batchList: [],
      batchLoading: false,
      batchTotal: 0,
      batchPage: 1,
      batchPageSize: 10,
      detailVisible: false,
      currentBatch: {},
      logList: [],
      logLoading: false,
      logTotal: 0,
      logPage: 1,
      logPageSize: 20,
      logFilter: { status: '' }
    }
  },
  mounted() {
    this.fetchPushStatus()
    this.fetchBatchList()
  },
  methods: {
    fetchPushStatus() {
      mrzzapi._z.wechatOA.getPushStatus().then(res => {
        if (res.code == 200) this.pushEnabled = res.data.enabled
      })
    },
    togglePush(val) {
      this.switchLoading = true
      mrzzapi._z.wechatOA.setPushStatus({ enabled: val ? 1 : 0 }).then(res => {
        this.switchLoading = false
        if (res.code == 200) {
          this.$message.success(val ? '推送已开启' : '推送已关闭')
        } else {
          this.pushEnabled = !val
          this.$message.error(res.msg || '操作失败')
        }
      }).catch(() => { this.switchLoading = false; this.pushEnabled = !val })
    },
    fetchBatchList() {
      this.batchLoading = true
      mrzzapi._z.wechatOA.getPushBatchList({
        page: this.batchPage,
        pageSize: this.batchPageSize
      }).then(res => {
        this.batchLoading = false
        if (res.code == 200) {
          this.batchList = res.data.data || []
          this.batchTotal = res.data.total || 0
        }
      }).catch(() => { this.batchLoading = false })
    },
    viewDetail(row) {
      this.currentBatch = row
      this.logPage = 1
      this.logFilter.status = ''
      this.detailVisible = true
    },
    onLogFilterChange() {
      this.logPage = 1
      this.fetchLogList()
    },
    fetchLogList() {
      this.logLoading = true
      const params = {
        batchId: this.currentBatch.id,
        page: this.logPage,
        pageSize: this.logPageSize
      }
      if (this.logFilter.status) params.status = this.logFilter.status
      mrzzapi._z.wechatOA.getPushLogList(params).then(res => {
        this.logLoading = false
        if (res.code == 200) {
          this.logList = res.data.data || []
          this.logTotal = res.data.total || 0
        }
      }).catch(() => { this.logLoading = false })
    }
  }
}
</script>

<style lang="scss" scoped>
.wechatoa-push-log {
  padding: 20px;
  .title {
    font-size: 16px;
    font-weight: 600;
    margin-bottom: 16px;
  }
}
</style>
