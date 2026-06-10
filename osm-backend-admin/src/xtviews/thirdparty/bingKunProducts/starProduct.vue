<template>
  <div class="product-manage">
    <el-tabs v-model="activeName" type="border-card" @tab-click="handleTabClick">
      <el-tab-pane name="1" label="产品库" />
      <el-tab-pane name="2" label="产品分组">
        <!-- 操作栏 -->
        <div class="action-bar">
          <el-button type="primary" size="small" icon="el-icon-plus" @click="handleAdd">新增分组</el-button>
        </div>

        <!-- 分组列表表格 -->
        <el-table
          v-loading="tableLoading"
          :data="tableData"
          border
          size="small"
        >
          <el-table-column label="分组名称" prop="group_name" min-width="180" />
          <el-table-column label="描述" prop="description" min-width="200" show-overflow-tooltip />
          <el-table-column label="产品数" prop="product_count" width="100" align="center">
            <template slot-scope="{ row }">
              <el-tag size="mini" type="info">{{ row.product_count || 0 }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="排序" prop="sort_order" width="80" align="center" />
          <el-table-column label="状态" prop="status" width="80" align="center">
            <template slot-scope="{ row }">
              <el-tag :type="row.status === 1 ? 'success' : 'danger'" size="mini">
                {{ row.status === 1 ? '启用' : '停用' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="创建时间" prop="create_at" width="170" align="center" />
          <el-table-column label="操作" width="140" align="center" fixed="right">
            <template slot-scope="{ row }">
              <el-button type="text" size="mini" @click="handleEditGroup(row)">编辑</el-button>
              <el-button type="text" size="mini" class="text-danger" @click="handleDeleteGroup(row)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>

        <!-- 分页 -->
        <div class="pagination-wrap">
          <el-pagination
            :current-page="queryParams.page"
            :page-sizes="[10, 20, 50]"
            :page-size="queryParams.limit"
            :total="total"
            layout="total, sizes, prev, pager, next, jumper"
            @size-change="handleSizeChange"
            @current-change="handlePageChange"
          />
        </div>
      </el-tab-pane>
      <el-tab-pane name="3" label="分组产品配置" />
    </el-tabs>

    <!-- 新增/编辑分组弹窗 -->
    <el-dialog
      :title="dialogTitle"
      :visible.sync="dialogVisible"
      width="480px"
      :close-on-click-modal="false"
    >
      <el-form
        ref="groupForm"
        :model="groupForm"
        :rules="groupRules"
        label-position="top"
        size="small"
      >
        <el-form-item label="分组名称" prop="group_name">
          <el-input v-model="groupForm.group_name" placeholder="请输入分组名称" />
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="groupForm.description" type="textarea" :rows="3" placeholder="请输入分组描述" />
        </el-form-item>
        <el-form-item label="排序">
          <el-input-number v-model="groupForm.sort_order" :min="0" :max="999" />
        </el-form-item>
      </el-form>
      <span slot="footer">
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitLoading" @click="handleSubmit">确定</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import mrzzapi from '@/api/mrzzapi'

export default {
  name: 'BingkunProductGroup',
  data() {
    return {
      activeName: '2',
      // 列表
      tableLoading: false,
      tableData: [],
      total: 0,
      queryParams: {
        page: 1,
        limit: 10
      },
      // 弹窗
      dialogVisible: false,
      dialogTitle: '新增分组',
      submitLoading: false,
      groupForm: {
        id: '',
        group_name: '',
        description: '',
        sort_order: 0
      },
      groupRules: {
        group_name: [{ required: true, message: '请输入分组名称', trigger: 'blur' }]
      }
    }
  },
  created() {
    this.loadData()
  },
  methods: {
    // Tab 切换
    handleTabClick() {
      if (this.activeName === '1') {
        this.$router.push({ name: 'thirdparty_bingKunProducts_newProduct' })
      }
      if (this.activeName === '3') {
        this.$router.push({ name: 'thirdparty_bingKunProducts_series' })
      }
    },

    // 加载分组列表
    loadData() {
      this.tableLoading = true
      mrzzapi.bingkunProductGroup.list({
        page: this.queryParams.page,
        limit: this.queryParams.limit
      }).then(res => {
        this.tableLoading = false
        if (res.code === 1) {
          this.tableData = res.data.list || []
          this.total = res.data.total || 0
        } else {
          this.$message.error(res.msg || '加载失败')
        }
      }).catch(() => {
        this.tableLoading = false
        this.$message.error('网络错误')
      })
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

    // 新增分组
    handleAdd() {
      this.dialogTitle = '新增分组'
      this.groupForm = {
        id: '',
        group_name: '',
        description: '',
        sort_order: 0
      }
      this.dialogVisible = true
      this.$nextTick(() => {
        this.$refs.groupForm && this.$refs.groupForm.clearValidate()
      })
    },

    // 编辑分组
    handleEditGroup(row) {
      this.dialogTitle = '编辑分组'
      this.groupForm = {
        id: row.id,
        group_name: row.group_name,
        description: row.description || '',
        sort_order: row.sort_order != null ? row.sort_order : 0
      }
      this.dialogVisible = true
      this.$nextTick(() => {
        this.$refs.groupForm && this.$refs.groupForm.clearValidate()
      })
    },

    // 提交分组
    handleSubmit() {
      this.$refs.groupForm.validate(valid => {
        if (!valid) return
        this.submitLoading = true
        const params = {
          group_name: this.groupForm.group_name,
          description: this.groupForm.description,
          sort_order: this.groupForm.sort_order
        }
        if (this.groupForm.id) {
          params.id = this.groupForm.id
        }
        mrzzapi.bingkunProductGroup.addOrUpdate(params).then(res => {
          this.submitLoading = false
          if (res.code === 1) {
            this.$message.success(this.groupForm.id ? '更新成功' : '创建成功')
            this.dialogVisible = false
            this.loadData()
          } else {
            this.$message.error(res.msg || '操作失败')
          }
        }).catch(() => {
          this.submitLoading = false
          this.$message.error('网络错误')
        })
      })
    },

    // 删除分组
    handleDeleteGroup(row) {
      this.$confirm(`确定要删除分组「${row.group_name}」吗？组内产品将变为未分组状态。`, '删除确认', {
        confirmButtonText: '确定删除',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        mrzzapi.bingkunProductGroup.delete({ id: row.id }).then(res => {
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
    }
  }
}
</script>

<style lang="scss" scoped>
.product-manage {
  padding: 20px 14px 0;
}

.action-bar {
  display: flex;
  justify-content: flex-end;
  margin-bottom: 14px;
}

.pagination-wrap {
  display: flex;
  justify-content: flex-end;
  padding: 16px 0 8px;
}

.text-danger {
  color: #f56c6c;
}

::v-deep .el-table .text-danger {
  color: #f56c6c;
}
</style>
