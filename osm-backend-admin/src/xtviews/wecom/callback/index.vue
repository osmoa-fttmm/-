<template>
  <div class="wecom-callback">
    <div class="title">回调日志</div>
    <el-button size="small" icon="el-icon-refresh" @click="fetchLogs" style="margin-bottom: 12px;">刷新</el-button>
    <el-table :data="logs" v-loading="loading" border size="small" empty-text="暂无回调记录">
      <el-table-column prop="id" label="ID" width="70" align="center" />
      <el-table-column prop="event_type" label="事件类型" width="140" align="center" />
      <el-table-column prop="change_type" label="变更类型" width="140" align="center" />
      <el-table-column prop="raw_data" label="原始数据" min-width="300" show-overflow-tooltip />
      <el-table-column prop="create_at" label="时间" width="165" align="center" />
    </el-table>
    <el-pagination small background layout="total, prev, pager, next" :total="total" :page-size="20" :current-page.sync="page" @current-change="fetchLogs" style="text-align: right; margin-top: 12px;" />
  </div>
</template>

<script>
import mrzzapi from '@/api/mrzzapi'
export default {
  name: 'wecom_callback_index',
  data() {
    return { logs: [], loading: false, total: 0, page: 1 }
  },
  mounted() { this.fetchLogs() },
  methods: {
    fetchLogs() {
      this.loading = true
      mrzzapi._z.wecom.getCallbackLogs({ page: this.page, pageSize: 20 }).then(res => {
        this.loading = false
        if (res.code == 200) { this.logs = res.data.data || []; this.total = res.data.total || 0 }
      }).catch(() => { this.loading = false })
    }
  }
}
</script>

<style lang="scss" scoped>
.wecom-callback { padding: 20px; .title { font-size: 16px; font-weight: 600; margin-bottom: 16px; } }
</style>
