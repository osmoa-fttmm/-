<template>
  <div class="page-container">
    <div class="page-title">门店上报管理</div>

    <!-- 筛选区 -->
    <div class="filter-bar">
      <el-form :inline="true" size="small">
        <el-form-item label="上报状态">
          <el-select
            v-model="filterForm.status"
            placeholder="全部状态"
            clearable
            style="width: 150px"
          >
            <el-option label="待处理" value="pending" />
            <el-option label="已处理" value="approved" />
          </el-select>
        </el-form-item>
        <el-form-item label="上报类型">
          <el-select
            v-model="filterForm.reportType"
            placeholder="全部类型"
            clearable
            style="width: 150px"
          >
            <el-option label="位置纠错" value="location" />
            <el-option label="地址修正" value="address" />
            <el-option label="门头照更新" value="headimage" />
            <el-option label="其他" value="other" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="el-icon-search" @click="handleSearch">查询</el-button>
          <el-button icon="el-icon-refresh" @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </div>

    <!-- 数据表格 -->
    <el-table
      v-loading="tableLoading"
      :data="tableData"
      border
      stripe
      style="width: 100%"
      :header-cell-style="{ background: '#f5f7fa', color: '#606266', fontWeight: 600 }"
      empty-text="暂无上报记录"
    >
      <el-table-column prop="store_name" label="门店名称" min-width="160" show-overflow-tooltip fixed="left" />
      <el-table-column label="上报类型" width="120" align="center">
        <template slot-scope="{ row }">
          <span>{{ reportTypeMap[row.report_type] || row.report_type }}</span>
        </template>
      </el-table-column>
      <el-table-column label="上报坐标" width="220" align="center">
        <template slot-scope="{ row }">
          <template v-if="row.reported_lat && row.reported_lng">
            <span>{{ row.reported_lat }}, {{ row.reported_lng }}</span>
            <a
              :href="`https://apis.map.qq.com/uri/v1/marker?marker=coord:${row.reported_lat},${row.reported_lng};title:${encodeURIComponent(row.store_name || '上报位置')}&referer=osmadmin`"
              target="_blank"
              class="map-link"
            >
              <i class="el-icon-map-location"></i>
            </a>
          </template>
          <span v-else class="empty-text">-</span>
        </template>
      </el-table-column>
      <el-table-column prop="description" label="问题描述" min-width="200" show-overflow-tooltip />
      <el-table-column label="上报图片" width="120" align="center">
        <template slot-scope="{ row }">
          <template v-if="row.images">
            <el-image
              v-for="(img, i) in row.images.split(',').slice(0, 2)"
              :key="i"
              :src="img"
              :preview-src-list="row.images.split(',')"
              fit="cover"
              style="width: 36px; height: 36px; border-radius: 4px; margin-right: 4px; cursor: pointer;"
            />
          </template>
          <span v-else class="empty-text">-</span>
        </template>
      </el-table-column>
      <el-table-column prop="report_by_name" label="上报人" width="100" align="center">
        <template slot-scope="{ row }">{{ row.report_by_name || '-' }}</template>
      </el-table-column>
      <el-table-column prop="create_at" label="上报时间" width="160" align="center" />
      <el-table-column label="状态" width="90" align="center">
        <template slot-scope="{ row }">
          <el-tag :type="row.status === 'pending' ? 'warning' : 'success'" size="small">
            {{ row.status === 'pending' ? '待处理' : '已处理' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="180" align="center" fixed="right">
        <template slot-scope="{ row }">
          <el-button size="mini" type="text" @click="handleDetail(row)">查看详情</el-button>
          <el-button
            v-if="row.status === 'pending'"
            size="mini"
            type="text"
            style="color: #67c23a"
            @click="handleMarkDone(row)"
          >标记已处理</el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 分页 -->
    <div class="pagination-wrap">
      <el-pagination
        background
        layout="total, sizes, prev, pager, next"
        :total="total"
        :current-page.sync="pageOptions.page"
        :page-size.sync="pageOptions.pageSize"
        :page-sizes="[10, 20, 50]"
        @size-change="handleSizeChange"
        @current-change="handlePageChange"
      />
    </div>

    <!-- 详情弹窗 -->
    <el-dialog
      title="上报详情"
      :visible.sync="detailVisible"
      width="600px"
      :close-on-click-modal="false"
      custom-class="detail-dialog"
    >
      <div v-if="currentRow" class="detail-content">
        <el-descriptions :column="2" border size="medium">
          <el-descriptions-item label="门店名称" :span="2">
            {{ currentRow.store_name }}
          </el-descriptions-item>
          <el-descriptions-item label="上报类型">
            {{ reportTypeMap[currentRow.report_type] || currentRow.report_type }}
          </el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag :type="currentRow.status === 'pending' ? 'warning' : 'success'" size="small">
              {{ currentRow.status === 'pending' ? '待处理' : '已处理' }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="问题描述" :span="2">
            {{ currentRow.description || '--' }}
          </el-descriptions-item>
          <el-descriptions-item v-if="currentRow.reported_lat && currentRow.reported_lng" label="上报坐标" :span="2">
            {{ currentRow.reported_lat }}, {{ currentRow.reported_lng }}
            <a
              :href="`https://apis.map.qq.com/uri/v1/marker?marker=coord:${currentRow.reported_lat},${currentRow.reported_lng};title:${encodeURIComponent(currentRow.store_name || '上报位置')}&referer=osmadmin`"
              target="_blank"
              class="map-link"
            >
              <i class="el-icon-map-location"></i> 在腾讯地图查看
            </a>
          </el-descriptions-item>
          <el-descriptions-item label="上报人">
            {{ currentRow.report_by_name || '--' }}
          </el-descriptions-item>
          <el-descriptions-item label="上报时间">
            {{ currentRow.create_at }}
          </el-descriptions-item>
        </el-descriptions>

        <!-- 图片预览 -->
        <div v-if="currentRowImages.length > 0" class="image-section">
          <div class="section-title">上报图片</div>
          <div class="image-list">
            <el-image
              v-for="(url, idx) in currentRowImages"
              :key="idx"
              :src="url"
              :preview-src-list="currentRowImages"
              fit="cover"
              class="preview-image"
            >
              <div slot="error" class="image-error">
                <i class="el-icon-picture-outline" />
              </div>
            </el-image>
          </div>
        </div>

        <!-- 处理信息 -->
        <div v-if="currentRow.status !== 'pending'" class="handle-section">
          <div class="section-title">处理信息</div>
          <el-descriptions :column="2" border size="medium">
            <el-descriptions-item label="处理人">
              {{ currentRow.handle_by || '--' }}
            </el-descriptions-item>
            <el-descriptions-item label="处理时间">
              {{ currentRow.handle_at || '--' }}
            </el-descriptions-item>
            <el-descriptions-item label="处理备注" :span="2">
              {{ currentRow.handle_note || '--' }}
            </el-descriptions-item>
          </el-descriptions>
        </div>
      </div>
      <span slot="footer">
        <el-button size="small" @click="detailVisible = false">关 闭</el-button>
        <el-button
          v-if="currentRow && currentRow.status === 'pending'"
          size="small"
          type="success"
          @click="handleMarkDone(currentRow)"
        >标记已处理</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import mrzzapi from '@/api/mrzzapi'

export default {
  name: 'StoreLocationReport',
  data() {
    return {
      tableData: [],
      total: 0,
      tableLoading: false,
      pageOptions: { page: 1, pageSize: 10 },
      filterForm: { status: '', reportType: '' },
      reportTypeMap: {
        location: '位置纠错',
        headimage: '门头照更新',
      },
      detailVisible: false,
      currentRow: null
    }
  },
  computed: {
    currentRowImages() {
      if (!this.currentRow || !this.currentRow.images) return []
      return this.currentRow.images.split(',').filter(url => url.trim() !== '')
    }
  },
  created() {
    this.getList()
  },
  methods: {
    getList() {
      this.tableLoading = true
      const params = {
        page: this.pageOptions.page,
        pageSize: this.pageOptions.pageSize
      }
      if (this.filterForm.status) params.status = this.filterForm.status
      if (this.filterForm.reportType) params.reportType = this.filterForm.reportType

      mrzzapi._z.storeReport.getReportList(params).then(res => {
        this.tableLoading = false
        if (res.code == 200) {
          this.tableData = res.data.data || []
          this.total = res.data.total || 0
        } else {
          this.$message.error(res.msg || '获取列表失败')
        }
      }).catch(() => {
        this.tableLoading = false
      })
    },
    handleSearch() {
      this.pageOptions.page = 1
      this.getList()
    },
    handleReset() {
      this.filterForm = { status: '', reportType: '' }
      this.pageOptions.page = 1
      this.getList()
    },
    handleSizeChange(val) {
      this.pageOptions.pageSize = val
      this.pageOptions.page = 1
      this.getList()
    },
    handlePageChange(val) {
      this.pageOptions.page = val
      this.getList()
    },
    handleDetail(row) {
      this.currentRow = row
      this.detailVisible = true
    },
    handleMarkDone(row) {
      this.$confirm('确认标记此上报为已处理？', '提示', {
        confirmButtonText: '确认',
        cancelButtonText: '取消',
        type: 'info'
      }).then(() => {
        mrzzapi._z.storeReport.handleReport({
          id: row.id,
          status: 'approved',
          handleBy: this.$store.getters.name || 'admin',
          handleNote: '运营已知悉并处理'
        }).then(res => {
          if (res.code == 200) {
            this.$message.success('已标记为已处理')
            this.detailVisible = false
            this.getList()
          } else {
            this.$message.error(res.msg || '操作失败')
          }
        })
      }).catch(() => {})
    }
  }
}
</script>

<style lang="scss" scoped>
.page-container {
  padding: 0 14px 20px;

  .page-title {
    font-weight: 600;
    font-size: 24px;
    color: #409EFF;
    letter-spacing: 4px;
    margin-bottom: 16px;
  }
}

.filter-bar {
  background: #fff;
  padding: 18px 20px 2px;
  border-radius: 4px;
  margin-bottom: 16px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.06);
}

.pagination-wrap {
  display: flex;
  justify-content: flex-end;
  padding: 16px 0 0;
}

.empty-text {
  color: #c0c4cc;
}

.map-link {
  color: #409eff;
  margin-left: 6px;
  text-decoration: none;
  &:hover {
    text-decoration: underline;
  }
}

/* 详情弹窗 */
::v-deep .detail-dialog {
  .el-dialog__body {
    padding: 16px 20px;
    max-height: 70vh;
    overflow-y: auto;
  }
}

.detail-content {
  .section-title {
    font-size: 15px;
    font-weight: 600;
    color: #303133;
    margin: 20px 0 12px;
    padding-left: 10px;
    border-left: 3px solid #409EFF;
    line-height: 1.3;
  }
}

.image-section {
  .image-list {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
  }

  .preview-image {
    width: 100px;
    height: 100px;
    border-radius: 6px;
    overflow: hidden;
    border: 1px solid #ebeef5;
    cursor: pointer;
  }

  .image-error {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: 100%;
    background: #f5f7fa;
    color: #c0c4cc;
    font-size: 28px;
  }
}

.handle-section {
  margin-bottom: 8px;
}

::v-deep .el-table {
  border-radius: 4px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.06);
}

::v-deep .el-descriptions {
  .el-descriptions-item__label {
    font-weight: 600;
    color: #606266;
    width: 100px;
  }
}
</style>
