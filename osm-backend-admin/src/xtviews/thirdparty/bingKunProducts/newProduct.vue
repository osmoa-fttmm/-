<template>
  <div class="product-manage">
    <el-tabs v-model="activeName" type="border-card" @tab-click="handleTabClick">
      <el-tab-pane name="1" label="产品库">
        <!-- 统计卡片 -->
        <div class="summary-row">
          <div class="summary-card">
            <div class="summary-label">产品总数</div>
            <div class="summary-value">{{ summary.totalCount || 0 }}</div>
          </div>
          <div class="summary-card">
            <div class="summary-label">有效产品</div>
            <div class="summary-value text-success">{{ summary.activeCount || 0 }}</div>
          </div>
          <div class="summary-card">
            <div class="summary-label">赠品数</div>
            <div class="summary-value text-warning">{{ summary.giftCount || 0 }}</div>
          </div>
          <div class="summary-card summary-card--action">
            <el-button
              type="primary"
              size="small"
              icon="el-icon-refresh"
              :loading="extractLoading"
              @click="handleExtract"
            >同步产品数据</el-button>
          </div>
        </div>

        <!-- 搜索筛选栏 -->
        <div class="filter-bar">
          <el-input
            v-model="queryParams.keyword"
            placeholder="搜索产品名称/编码/条码"
            size="small"
            clearable
            style="width: 260px"
            @keyup.enter.native="handleSearch"
            @clear="handleSearch"
          >
            <i slot="prefix" class="el-icon-search" />
          </el-input>
          <el-select
            v-model="queryParams.group_id"
            placeholder="所有分组"
            size="small"
            clearable
            style="width: 150px"
            @change="handleSearch"
          >
            <el-option
              v-for="g in groupOptions"
              :key="g.id"
              :label="g.group_name"
              :value="g.id"
            />
          </el-select>
          <el-select
            v-model="queryParams.status"
            placeholder="所有状态"
            size="small"
            clearable
            style="width: 120px"
            @change="handleSearch"
          >
            <el-option label="有效" :value="1" />
            <el-option label="停用" :value="2" />
          </el-select>
          <el-select
            v-model="queryParams.is_gift"
            placeholder="是否赠品"
            size="small"
            clearable
            style="width: 120px"
            @change="handleSearch"
          >
            <el-option label="赠品" :value="1" />
            <el-option label="非赠品" :value="0" />
          </el-select>
          <el-button size="small" type="primary" icon="el-icon-search" @click="handleSearch">搜索</el-button>
          <el-button size="small" icon="el-icon-refresh-left" @click="handleReset">重置</el-button>
        </div>

        <!-- 批量操作栏 -->
        <div v-if="selectedRows.length > 0" class="batch-bar">
          <span class="batch-info">已选 {{ selectedRows.length }} 项</span>
          <el-select
            v-model="batchGroupId"
            placeholder="批量设分组"
            size="mini"
            clearable
            style="width: 140px; margin-right: 8px"
          >
            <el-option
              v-for="g in groupOptions"
              :key="g.id"
              :label="g.group_name"
              :value="g.id"
            />
          </el-select>
          <el-button size="mini" type="primary" :disabled="!batchGroupId" @click="handleBatchGroup">确认分组</el-button>
          <el-button size="mini" type="success" @click="handleBatchStatus(1)">批量启用</el-button>
          <el-button size="mini" type="warning" @click="handleBatchStatus(2)">批量停用</el-button>
          <el-button size="mini" type="danger" @click="handleBatchDelete">批量删除</el-button>
        </div>

        <!-- 产品列表表格 -->
        <el-table
          ref="productTable"
          v-loading="tableLoading"
          :data="tableData"
          border
          size="small"
          row-key="id"
          @selection-change="handleSelectionChange"
          @sort-change="handleSortChange"
        >
          <el-table-column type="selection" width="45" align="center" reserve-selection />
          <el-table-column label="产品名称" prop="product_name" min-width="200" show-overflow-tooltip />
          <el-table-column label="产品编码" prop="unit_code" width="110" align="center" />
          <el-table-column label="条码" prop="bar_code" width="140" align="center" />
          <el-table-column label="价格" prop="price" width="100" align="right">
            <template slot-scope="{ row }">
              {{ row.price ? '¥' + row.price : '-' }}
            </template>
          </el-table-column>
          <el-table-column label="状态" prop="status" width="80" align="center">
            <template slot-scope="{ row }">
              <el-tag :type="row.status === 1 ? 'success' : 'danger'" size="mini">
                {{ row.status === 1 ? '有效' : '停用' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="赠品" prop="is_gift" width="70" align="center">
            <template slot-scope="{ row }">
              <el-tag v-if="row.is_gift === 1" type="warning" size="mini">赠品</el-tag>
              <span v-else>-</span>
            </template>
          </el-table-column>
          <el-table-column label="所属分组" width="120" align="center">
            <template slot-scope="{ row }">
              {{ getGroupName(row.group_id) || '未分组' }}
            </template>
          </el-table-column>
          <el-table-column
            label="累计销量"
            prop="total_sales_count"
            width="110"
            align="right"
            sortable="custom"
          >
            <template slot-scope="{ row }">
              {{ row.total_sales_count != null ? row.total_sales_count.toLocaleString() : '-' }}
            </template>
          </el-table-column>
          <el-table-column
            label="累计销售额"
            prop="total_sales_amount"
            width="130"
            align="right"
            sortable="custom"
          >
            <template slot-scope="{ row }">
              {{ row.total_sales_amount && !isNaN(row.total_sales_amount) ? '¥' + Number(row.total_sales_amount).toLocaleString('zh-CN', { minimumFractionDigits: 2 }) : '-' }}
            </template>
          </el-table-column>
          <el-table-column label="首次销售" prop="first_sale_date" width="110" align="center" />
          <el-table-column label="最后销售" prop="last_sale_date" width="110" align="center" />
          <el-table-column label="操作" width="120" align="center" fixed="right">
            <template slot-scope="{ row }">
              <el-button type="text" size="mini" @click="handleEdit(row)">编辑</el-button>
              <el-button type="text" size="mini" class="text-danger" @click="handleDelete(row)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>

        <!-- 分页 -->
        <div class="pagination-wrap">
          <el-pagination
            :current-page="queryParams.page"
            :page-sizes="[10, 20, 50, 100]"
            :page-size="queryParams.limit"
            :total="total"
            layout="total, sizes, prev, pager, next, jumper"
            @size-change="handleSizeChange"
            @current-change="handlePageChange"
          />
        </div>
      </el-tab-pane>

      <el-tab-pane name="2" label="产品分组" />
      <el-tab-pane name="3" label="分组产品配置" />
    </el-tabs>

    <!-- 编辑抽屉 -->
    <el-drawer
      :title="'编辑产品'"
      :visible.sync="editDrawerVisible"
      direction="rtl"
      size="480px"
      :before-close="handleDrawerClose"
    >
      <div class="drawer-content">
        <el-form
          ref="editForm"
          :model="editForm"
          :rules="editRules"
          label-position="top"
          size="small"
        >
          <el-form-item label="产品名称" prop="product_name">
            <el-input v-model="editForm.product_name" />
          </el-form-item>
          <el-form-item label="产品编码">
            <el-input :value="editForm.unit_code" disabled />
          </el-form-item>
          <el-form-item label="条码">
            <el-input :value="editForm.bar_code" disabled />
          </el-form-item>
          <el-form-item label="价格" prop="price">
            <el-input v-model="editForm.price" type="number" />
          </el-form-item>
          <el-form-item label="产品分类">
            <el-input v-model="editForm.product_type" placeholder="输入产品分类" />
          </el-form-item>
          <el-form-item label="所属分组">
            <el-select v-model="editForm.group_id" clearable placeholder="选择分组" style="width: 100%">
              <el-option
                v-for="g in groupOptions"
                :key="g.id"
                :label="g.group_name"
                :value="g.id"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="产品描述">
            <el-input v-model="editForm.description" type="textarea" :rows="3" placeholder="输入产品描述" />
          </el-form-item>
          <el-form-item label="是否赠品">
            <el-switch
              v-model="editForm.is_gift"
              :active-value="1"
              :inactive-value="0"
              active-text="是"
              inactive-text="否"
            />
          </el-form-item>
          <el-form-item label="状态">
            <el-switch
              v-model="editForm.status"
              :active-value="1"
              :inactive-value="2"
              active-text="有效"
              inactive-text="停用"
            />
          </el-form-item>
        </el-form>
        <div class="drawer-footer">
          <el-button @click="editDrawerVisible = false">取消</el-button>
          <el-button type="primary" :loading="editLoading" @click="handleEditSubmit">保存</el-button>
        </div>
      </div>
    </el-drawer>
  </div>
</template>

<script>
import mrzzapi from '@/api/mrzzapi'

export default {
  name: 'BingkunProductLibrary',
  data() {
    return {
      activeName: '1',
      // 统计
      summary: {
        totalCount: 0,
        activeCount: 0,
        giftCount: 0
      },
      // 同步
      extractLoading: false,
      // 搜索
      queryParams: {
        page: 1,
        limit: 20,
        keyword: '',
        group_id: '',
        status: '',
        is_gift: '',
        sort_field: '',
        sort_order: ''
      },
      // 表格
      tableLoading: false,
      tableData: [],
      total: 0,
      selectedRows: [],
      // 批量分组
      batchGroupId: '',
      // 分组选项
      groupOptions: [],
      // 编辑
      editDrawerVisible: false,
      editLoading: false,
      editForm: {
        id: '',
        product_name: '',
        unit_code: '',
        bar_code: '',
        price: '',
        product_type: '',
        group_id: '',
        description: '',
        is_gift: 0,
        status: 1
      },
      editRules: {
        product_name: [{ required: true, message: '请输入产品名称', trigger: 'blur' }],
        price: [{ required: true, message: '请输入价格', trigger: 'blur' }]
      }
    }
  },
  created() {
    this.loadGroupOptions()
    this.loadData()
  },
  methods: {
    // Tab 切换
    handleTabClick() {
      if (this.activeName === '2') {
        this.$router.push({ name: 'thirdparty_bingKunProducts_starProduct' })
      }
      if (this.activeName === '3') {
        this.$router.push({ name: 'thirdparty_bingKunProducts_series' })
      }
    },

    // 加载分组选项
    loadGroupOptions() {
      mrzzapi.bingkunProductGroup.allList({}).then(res => {
        if (res.code === 1) {
          this.groupOptions = res.data || []
        }
      })
    },

    // 根据 group_id 查找分组名
    getGroupName(groupId) {
      if (!groupId) return ''
      const group = this.groupOptions.find(g => String(g.id) === String(groupId))
      return group ? group.group_name : ''
    },

    // 加载产品列表
    loadData() {
      this.tableLoading = true
      const params = {}
      params.page = this.queryParams.page
      params.limit = this.queryParams.limit
      if (this.queryParams.keyword) params.keyword = this.queryParams.keyword
      if (this.queryParams.group_id) params.group_id = this.queryParams.group_id
      if (this.queryParams.status !== '' && this.queryParams.status !== null) params.status = this.queryParams.status
      if (this.queryParams.is_gift !== '' && this.queryParams.is_gift !== null) params.is_gift = this.queryParams.is_gift
      if (this.queryParams.sort_field) params.sort_field = this.queryParams.sort_field
      if (this.queryParams.sort_order) params.sort_order = this.queryParams.sort_order

      mrzzapi.bingkunProduct.list(params).then(res => {
        this.tableLoading = false
        if (res.code === 1) {
          this.tableData = res.data.list || []
          this.total = res.data.total || 0
          if (res.data.summary) {
            this.summary = res.data.summary
          }
        } else {
          this.$message.error(res.msg || '加载失败')
        }
      }).catch(() => {
        this.tableLoading = false
        this.$message.error('网络错误')
      })
    },

    // 搜索
    handleSearch() {
      this.queryParams.page = 1
      this.loadData()
    },

    // 重置
    handleReset() {
      this.queryParams = {
        page: 1,
        limit: 20,
        keyword: '',
        group_id: '',
        status: '',
        is_gift: '',
        sort_field: '',
        sort_order: ''
      }
      this.loadData()
    },

    // 分页
    handleSizeChange(val) {
      this.queryParams.limit = val
      this.queryParams.page = 1
      this.loadData()
    },
    handlePageChange(val) {
      this.queryParams.page = val
      this.loadData()
    },

    // 排序
    handleSortChange({ prop, order }) {
      if (prop === 'total_sales_count' || prop === 'total_sales_amount') {
        this.queryParams.sort_field = prop
        this.queryParams.sort_order = order === 'ascending' ? 'asc' : order === 'descending' ? 'desc' : ''
      } else {
        this.queryParams.sort_field = ''
        this.queryParams.sort_order = ''
      }
      this.loadData()
    },

    // 多选
    handleSelectionChange(selection) {
      this.selectedRows = selection
    },

    // 同步产品数据
    handleExtract() {
      this.$confirm('确定要从 POS 系统同步产品数据吗？', '同步确认', {
        confirmButtonText: '确定同步',
        cancelButtonText: '取消',
        type: 'info'
      }).then(() => {
        this.extractLoading = true
        mrzzapi.bingkunProduct.extract({}).then(res => {
          this.extractLoading = false
          if (res.code === 1) {
            const data = res.data || {}
            this.$message.success(`同步完成：新增 ${data.inserted} 条，更新 ${data.updated} 条，共 ${data.total} 条`)
            this.loadData()
          } else {
            this.$message.error(res.msg || '同步失败')
          }
        }).catch(() => {
          this.extractLoading = false
          this.$message.error('同步请求失败')
        })
      }).catch(() => {})
    },

    // 编辑
    handleEdit(row) {
      mrzzapi.bingkunProduct.detail({ id: row.id }).then(res => {
        if (res.code === 1) {
          const d = res.data
          this.editForm = {
            id: d.id,
            product_name: d.product_name || '',
            unit_code: d.unit_code || '',
            bar_code: d.bar_code || '',
            price: d.price != null ? d.price : '',
            product_type: d.product_type != null ? d.product_type : '',
            group_id: d.group_id != null ? d.group_id : '',
            description: d.description != null ? d.description : '',
            is_gift: d.is_gift != null ? d.is_gift : 0,
            status: d.status != null ? d.status : 1
          }
          this.editDrawerVisible = true
        } else {
          this.$message.error(res.msg || '获取详情失败')
        }
      })
    },

    handleDrawerClose(done) {
      this.$confirm('确认关闭？未保存的修改将丢失。', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        done()
      }).catch(() => {})
    },

    handleEditSubmit() {
      this.$refs.editForm.validate(valid => {
        if (!valid) return
        this.editLoading = true
        const params = {
          id: this.editForm.id,
          product_name: this.editForm.product_name,
          price: this.editForm.price,
          product_type: this.editForm.product_type,
          group_id: this.editForm.group_id !== '' ? this.editForm.group_id : null,
          description: this.editForm.description,
          is_gift: this.editForm.is_gift,
          status: this.editForm.status
        }
        mrzzapi.bingkunProduct.update(params).then(res => {
          this.editLoading = false
          if (res.code === 1) {
            this.$message.success('更新成功')
            this.editDrawerVisible = false
            this.loadData()
          } else {
            this.$message.error(res.msg || '更新失败')
          }
        }).catch(() => {
          this.editLoading = false
          this.$message.error('网络错误')
        })
      })
    },

    // 删除
    handleDelete(row) {
      this.$confirm(`确定要删除产品「${row.product_name}」吗？`, '删除确认', {
        confirmButtonText: '确定删除',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        mrzzapi.bingkunProduct.delete({ ids: [row.id] }).then(res => {
          if (res.code === 1) {
            this.$message.success('删除成功')
            this.loadData()
          } else {
            this.$message.error(res.msg || '删除失败')
          }
        }).catch(() => {
          this.$message.error('删除失败，请稍后重试')
        })
      }).catch(() => {})
    },

    // 批量设分组
    handleBatchGroup() {
      if (!this.batchGroupId || this.selectedRows.length === 0) return
      const ids = this.selectedRows.map(r => r.id)
      mrzzapi.bingkunProduct.batchUpdate({ ids, group_id: this.batchGroupId }).then(res => {
        if (res.code === 1) {
          this.$message.success(`批量分组成功，影响 ${(res.data && res.data.affected) || 0} 条`)
          this.batchGroupId = ''
          this.$refs.productTable.clearSelection()
          this.loadData()
        } else {
          this.$message.error(res.msg || '批量操作失败')
        }
      }).catch(() => {
        this.$message.error('批量分组失败，请稍后重试')
      })
    },

    // 批量启用/停用
    handleBatchStatus(status) {
      const label = status === 1 ? '启用' : '停用'
      const ids = this.selectedRows.map(r => r.id)
      this.$confirm(`确定要批量${label}选中的 ${ids.length} 个产品吗？`, '批量操作', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        mrzzapi.bingkunProduct.batchUpdate({ ids, status }).then(res => {
          if (res.code === 1) {
            this.$message.success(`批量${label}成功，影响 ${(res.data && res.data.affected) || 0} 条`)
            this.$refs.productTable.clearSelection()
            this.loadData()
          } else {
            this.$message.error(res.msg || '批量操作失败')
          }
        }).catch(() => {
          this.$message.error(`批量${label}失败，请稍后重试`)
        })
      }).catch(() => {})
    },

    // 批量删除
    handleBatchDelete() {
      const ids = this.selectedRows.map(r => r.id)
      this.$confirm(`确定要批量删除选中的 ${ids.length} 个产品吗？此操作不可恢复。`, '批量删除', {
        confirmButtonText: '确定删除',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        mrzzapi.bingkunProduct.delete({ ids }).then(res => {
          if (res.code === 1) {
            this.$message.success(`批量删除成功，影响 ${(res.data && res.data.affected) || 0} 条`)
            this.$refs.productTable.clearSelection()
            this.loadData()
          } else {
            this.$message.error(res.msg || '批量删除失败')
          }
        }).catch(() => {
          this.$message.error('批量删除失败，请稍后重试')
        })
      }).catch(() => {})
    }
  }
}
</script>

<style lang="scss" scoped>
.product-manage {
  padding: 20px 14px 0;
}

.summary-row {
  display: flex;
  gap: 16px;
  margin-bottom: 16px;
}

.summary-card {
  flex: 1;
  background: #f8f9fb;
  border-radius: 6px;
  padding: 16px 20px;
  border: 1px solid #ebeef5;

  &--action {
    display: flex;
    align-items: center;
    justify-content: center;
    flex: 0 0 auto;
    background: transparent;
    border: none;
  }
}

.summary-label {
  font-size: 13px;
  color: #909399;
  margin-bottom: 6px;
}

.summary-value {
  font-size: 26px;
  font-weight: 600;
  color: #303133;
  line-height: 1.2;
}

.text-success {
  color: #67c23a;
}

.text-warning {
  color: #e6a23c;
}

.text-danger {
  color: #f56c6c;
}

.filter-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
  margin-bottom: 14px;
}

.batch-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 14px;
  margin-bottom: 14px;
  background: #ecf5ff;
  border-radius: 4px;
  border: 1px solid #b3d8ff;
}

.batch-info {
  font-size: 13px;
  color: #409eff;
  margin-right: 8px;
  font-weight: 500;
}

.pagination-wrap {
  display: flex;
  justify-content: flex-end;
  padding: 16px 0 8px;
}

.drawer-content {
  padding: 0 20px 20px;
  display: flex;
  flex-direction: column;
  height: calc(100% - 20px);
}

.drawer-content ::v-deep .el-form {
  flex: 1;
  overflow-y: auto;
}

.drawer-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding-top: 16px;
  border-top: 1px solid #ebeef5;
}

::v-deep .el-table .text-danger {
  color: #f56c6c;
}
</style>
