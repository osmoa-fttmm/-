<template>
  <div>
    <div class="filters">
      <el-date-picker
        v-model="dateRange"
        type="daterange"
        value-format="yyyy-MM-dd"
        range-separator="至"
        start-placeholder="开始日期"
        end-placeholder="结束日期"
      />
      <el-input
        v-model="filters.createBy"
        placeholder="创建人"
        style="width:140px"
        clearable
      />
      <el-select
        v-model="filters.status"
        placeholder="状态"
        clearable
        style="width:160px"
      >
        <el-option
          label="success"
          :value="2"
        />
        <el-option
          label="partial_failed"
          :value="3"
        />
        <el-option
          label="cancelled"
          :value="4"
        />
        <el-option
          label="cancelling"
          :value="5"
        />
        <el-option
          label="success_with_drift"
          :value="6"
        />
      </el-select>
      <el-button
        type="primary"
        @click="onQuery"
      >
        查询
      </el-button>
      <el-button @click="refresh">刷新</el-button>
    </div>

    <el-table
      v-loading="loading"
      :data="runs"
      border
    >
      <el-table-column
        label="ID"
        width="120"
      >
        <template slot-scope="{row}">
          <code>{{ row.id.slice(0, 8) }}</code>
        </template>
      </el-table-column>
      <el-table-column
        label="状态"
        width="140"
      >
        <template slot-scope="{row}">
          <el-tag :type="statusTagType(row.status)">
            {{ statusText(row.status) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column
        prop="create_at"
        label="创建时间"
        width="160"
      />
      <el-table-column
        label="计数"
        min-width="280"
      >
        <template slot-scope="{row}">
          {{ row.total_count }} / 成功 {{ row.done_count }}（漂 {{ row.drift_count }}）/ 失败 {{ row.failed_count }} / 跳过 {{ row.skipped_count }}
        </template>
      </el-table-column>
      <el-table-column
        prop="create_by"
        label="创建人"
        width="120"
      />
      <el-table-column
        label="操作"
        width="180"
      >
        <template slot-scope="{row}">
          <el-button
            type="text"
            @click="openDetail(row)"
          >
            详情
          </el-button>
          <el-button
            v-if="row.failed_count > 0"
            type="text"
            @click="onRetry(row)"
          >
            重跑失败
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-pagination
      :current-page.sync="currpage"
      :page-size="pagesize"
      :total="total"
      layout="prev, pager, next, jumper, total"
      @current-change="refresh"
    />

    <el-drawer
      :visible.sync="detailVisible"
      :title="`任务详情 ${currentRun ? currentRun.id : ''}`"
      size="800px"
    >
      <el-tabs
        v-model="detailTab"
        type="border-card"
      >
        <el-tab-pane
          label="概览"
          name="overview"
        >
          <pre v-if="currentRun">{{ formatRun(currentRun) }}</pre>
        </el-tab-pane>
        <el-tab-pane
          label="异常明细"
          name="items"
        >
          <el-table
            :data="items"
            border
            max-height="500"
          >
            <el-table-column
              prop="openid"
              label="openid"
              width="240"
            />
            <el-table-column
              prop="phoneMasked"
              label="手机"
              width="120"
            />
            <el-table-column
              label="状态"
              width="100"
            >
              <template slot-scope="{row}">
                {{ itemStatusText(row.status) }}
              </template>
            </el-table-column>
            <el-table-column
              prop="error_msg"
              label="原因 / token"
              min-width="200"
            />
            <el-table-column
              label="操作"
              width="120"
            >
              <template slot-scope="{row}">
                <el-button
                  v-if="row.before_json"
                  type="text"
                  @click="openCompare(row)"
                >
                  对比
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
      </el-tabs>
    </el-drawer>

    <BeforeAfterDrawer ref="compareDrawer" />
  </div>
</template>

<script>
import mrzzapi from '@/api/mrzzapi_z'
import BeforeAfterDrawer from './components/BeforeAfterDrawer.vue'

export default {
  name: 'Tab4History',
  components: { BeforeAfterDrawer },
  data() {
    return {
      runs: [],
      total: 0,
      currpage: 1,
      pagesize: 20,
      loading: false,
      dateRange: [],
      filters: {
        createBy: '',
        status: ''
      },

      detailVisible: false,
      detailTab: 'overview',
      currentRun: null,
      items: []
    }
  },
  mounted() {
    this.refresh()
  },
  methods: {
    statusText(s) {
      return ({
        0: 'draft',
        1: 'running',
        2: 'success',
        3: 'partial_failed',
        4: 'cancelled',
        5: 'cancelling',
        6: 'success_with_drift'
      })[s] || s
    },
    statusTagType(s) {
      if (s === 2) return 'success'
      if (s === 6) return 'warning'
      if (s === 3) return 'danger'
      if (s === 4 || s === 5) return 'info'
      if (s === 1) return ''
      return ''
    },
    itemStatusText(s) {
      return ({ 0: 'pending', 1: 'success', 2: 'failed', 3: 'skipped' })[s] || s
    },
    formatRun(run) {
      return JSON.stringify(run, null, 2)
    },
    onQuery() {
      this.currpage = 1
      this.refresh()
    },
    refresh() {
      this.loading = true
      mrzzapi._z.fansStoreRepair.runs({
        createBy: this.filters.createBy,
        status: this.filters.status,
        dateRange: this.dateRange || [],
        currpage: this.currpage,
        pagesize: this.pagesize
      }).then((res) => {
        if (res.code === 200) {
          this.runs = res.data.list || []
          this.total = res.data.total || 0
        }
      }).finally(() => {
        this.loading = false
      })
    },
    openDetail(row) {
      this.currentRun = row
      this.detailVisible = true
      this.detailTab = 'overview'
      mrzzapi._z.fansStoreRepair.items({
        runId: row.id,
        status: [2, 3],
        currpage: 1,
        pagesize: 200
      }).then((res) => {
        if (res.code === 200) {
          this.items = res.data.list || []
        }
      })
    },
    openCompare(item) {
      this.$refs.compareDrawer.open(item)
    },
    onRetry(row) {
      this.$confirm(`将基于 ${row.failed_count} 条失败明细创建新任务？`, '确认').then(() => {
        mrzzapi._z.fansStoreRepair.retryFailed({ fromRunId: row.id }).then((res) => {
          if (res.code === 200) {
            this.$message.success(`新任务 ${res.data.runId.slice(0, 8)} 已创建`)
            this.refresh()
          } else {
            this.$message.error(res.msg || '创建失败')
          }
        })
      }).catch(() => {})
    }
  }
}
</script>

<style lang="scss" scoped>
.filters {
  margin-bottom: 12px;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
}
pre {
  background: #f5f5f5;
  padding: 12px;
  border-radius: 4px;
  font-size: 12px;
  max-height: 460px;
  overflow: auto;
}
</style>
