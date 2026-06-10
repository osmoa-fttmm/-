<template>
  <div class="send-log-table">
    <div class="filter-bar">
      <el-input v-model="filter.userid" placeholder="BA userid" size="small" clearable style="width: 160px;" @clear="onSearch" @keyup.enter.native="onSearch" />
      <el-input v-model="filter.external_userid" placeholder="客户 ID" size="small" clearable style="width: 200px;" @clear="onSearch" @keyup.enter.native="onSearch" />
      <el-select v-model="filter.status" placeholder="状态" size="small" clearable style="width: 110px;" @change="onSearch">
        <el-option label="成功" :value="1" />
        <el-option label="失败" :value="0" />
        <el-option label="已存在" :value="2" />
      </el-select>
      <el-input v-model="filter.errcode" placeholder="errcode" size="small" clearable style="width: 110px;" @clear="onSearch" @keyup.enter.native="onSearch" />
      <el-date-picker
        v-model="filter.range"
        type="datetimerange"
        size="small"
        value-format="yyyy-MM-dd HH:mm:ss"
        range-separator="~"
        start-placeholder="开始"
        end-placeholder="结束"
        style="width: 360px;"
        @change="onSearch"
      />
      <el-button type="primary" size="small" icon="el-icon-search" @click="onSearch">查询</el-button>
      <el-button size="small" icon="el-icon-refresh" @click="onReset">重置</el-button>
    </div>

    <el-table v-loading="loading" :data="rows" border size="small" style="width: 100%; margin-top: 12px;">
      <el-table-column prop="sent_at" label="时间" width="160" />
      <el-table-column prop="external_userid" label="客户 ID" width="220" show-overflow-tooltip />
      <el-table-column prop="userid" label="BA userid" width="140" show-overflow-tooltip />
      <el-table-column label="状态" width="100">
        <template slot-scope="{ row }">
          <el-tag :type="statusType(row.status)" size="mini">{{ statusLabel(row.status) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="errcode" label="errcode" width="100" />
      <el-table-column prop="errmsg" label="errmsg" min-width="200" show-overflow-tooltip />
      <el-table-column prop="retry_count" label="重试" width="80" />
      <el-table-column label="详情" width="80" fixed="right">
        <template slot-scope="{ row }">
          <el-button size="mini" type="text" @click="showDetail(row)">查看</el-button>
        </template>
      </el-table-column>
    </el-table>

    <div class="pagination-bar">
      <el-pagination
        :total="total"
        :page-size="size"
        :current-page.sync="page"
        :page-sizes="[20, 50, 100]"
        layout="total, sizes, prev, pager, next"
        @current-change="onPageChange"
        @size-change="onSizeChange"
      />
    </div>

    <el-dialog title="发送详情" :visible.sync="detailVisible" width="720px" append-to-body>
      <pre v-if="detail" class="detail-pre">{{ formattedDetail }}</pre>
    </el-dialog>
  </div>
</template>

<script>
import { getSendLog } from '@/api/wecom_welcome'

export default {
  name: 'SendLogTable',
  data() {
    return {
      rows: [],
      total: 0,
      page: 1,
      size: 20,
      loading: false,
      filter: {
        userid: '',
        external_userid: '',
        status: '',
        errcode: '',
        range: []
      },
      detail: null,
      detailVisible: false
    }
  },
  computed: {
    formattedDetail() {
      if (!this.detail) return ''
      const out = { ...this.detail }
      if (typeof out.request_payload === 'string') {
        try { out.request_payload = JSON.parse(out.request_payload) } catch (e) { /* keep raw string */ }
      }
      if (typeof out.response_raw === 'string') {
        try { out.response_raw = JSON.parse(out.response_raw) } catch (e) { /* keep raw string */ }
      }
      return JSON.stringify(out, null, 2)
    }
  },
  mounted() { this.fetchLog() },
  methods: {
    async fetchLog() {
      this.loading = true
      const params = {
        page: this.page,
        size: this.size,
        userid: this.filter.userid || '',
        external_userid: this.filter.external_userid || '',
        status: this.filter.status === '' ? '' : this.filter.status,
        errcode: this.filter.errcode || ''
      }
      if (this.filter.range && this.filter.range.length === 2) {
        params.start_at = this.filter.range[0]
        params.end_at = this.filter.range[1]
      }
      try {
        const res = await getSendLog(params)
        const data = (res && res.data) || {}
        this.rows = data.rows || []
        this.total = data.total || 0
      } catch (e) {
        this.$message.error((e && e.msg) || '查询失败')
        this.rows = []
        this.total = 0
      } finally {
        this.loading = false
      }
    },
    onSearch() {
      this.page = 1
      this.fetchLog()
    },
    onReset() {
      this.filter = { userid: '', external_userid: '', status: '', errcode: '', range: [] }
      this.page = 1
      this.fetchLog()
    },
    onPageChange(p) {
      this.page = p
      this.fetchLog()
    },
    onSizeChange(s) {
      this.size = s
      this.page = 1
      this.fetchLog()
    },
    showDetail(row) {
      this.detail = row
      this.detailVisible = true
    },
    statusLabel(s) { return { 1: '成功', 0: '失败', 2: '已存在' }[s] || '-' },
    statusType(s) { return { 1: 'success', 0: 'danger', 2: 'warning' }[s] || 'info' }
  }
}
</script>

<style scoped>
.send-log-table { padding: 8px 0; }
.filter-bar { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
.pagination-bar { display: flex; justify-content: flex-end; margin-top: 12px; }
.detail-pre { background: #f5f7fa; padding: 12px; border-radius: 4px; font-size: 12px; max-height: 480px; overflow: auto; line-height: 1.6; }
</style>
