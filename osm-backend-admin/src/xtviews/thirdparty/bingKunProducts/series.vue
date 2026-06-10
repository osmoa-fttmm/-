<template>
  <div class="product-manage">
    <el-tabs v-model="activeName" type="border-card" @tab-click="handleTabClick">
      <el-tab-pane name="1" label="产品库" />
      <el-tab-pane name="2" label="产品分组" />
      <el-tab-pane name="3" label="分组产品配置">
        <div class="config-layout">
          <!-- 左侧：分组列表 -->
          <div class="group-panel">
            <div class="panel-header">分组列表</div>
            <div v-loading="groupLoading" class="group-list">
              <div
                v-for="g in groupList"
                :key="g.id"
                :class="['group-item', { 'group-item--active': selectedGroupId === g.id }]"
                @click="selectGroup(g)"
              >
                <div class="group-item__name">{{ g.group_name }}</div>
                <el-tag size="mini" type="info">{{ g.product_count || 0 }}</el-tag>
              </div>
              <div v-if="!groupLoading && groupList.length === 0" class="group-empty">
                暂无分组，请先在「产品分组」中创建
              </div>
            </div>
          </div>

          <!-- 右侧：分组内产品列表 -->
          <div class="product-panel">
            <template v-if="selectedGroupId">
              <div class="panel-header">
                <span>{{ selectedGroupName }} - 产品列表</span>
                <el-button type="primary" size="mini" icon="el-icon-plus" @click="openProductPicker">添加产品</el-button>
              </div>

              <el-table
                v-loading="productLoading"
                :data="groupProducts"
                border
                size="small"
              >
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
                <el-table-column label="累计销量" prop="total_sales_count" width="110" align="right">
                  <template slot-scope="{ row }">
                    {{ row.total_sales_count != null ? row.total_sales_count.toLocaleString() : '-' }}
                  </template>
                </el-table-column>
                <el-table-column label="累计销售额" prop="total_sales_amount" width="130" align="right">
                  <template slot-scope="{ row }">
                    {{ row.total_sales_amount && !isNaN(row.total_sales_amount) ? '¥' + Number(row.total_sales_amount).toLocaleString('zh-CN', { minimumFractionDigits: 2 }) : '-' }}
                  </template>
                </el-table-column>
                <el-table-column label="操作" width="80" align="center" fixed="right">
                  <template slot-scope="{ row }">
                    <el-button type="text" size="mini" class="text-danger" @click="handleUnbind(row)">移除</el-button>
                  </template>
                </el-table-column>
              </el-table>

              <!-- 组内产品分页 -->
              <div v-if="groupProductTotal > 20" class="pagination-wrap">
                <el-pagination
                  :current-page="groupProductPage"
                  :page-size="20"
                  :total="groupProductTotal"
                  layout="total, prev, pager, next"
                  @current-change="handleGroupProductPageChange"
                />
              </div>
            </template>
            <template v-else>
              <div class="empty-tip">
                <i class="el-icon-folder-opened" style="font-size: 48px; color: #c0c4cc" />
                <p style="color: #909399; margin-top: 12px">请在左侧选择一个分组</p>
              </div>
            </template>
          </div>
        </div>
      </el-tab-pane>
    </el-tabs>

    <!-- 添加产品选择对话框 -->
    <el-dialog
      title="选择产品"
      :visible.sync="pickerVisible"
      width="800px"
      :close-on-click-modal="false"
      top="5vh"
    >
      <!-- 搜索栏 -->
      <div class="picker-search">
        <el-input
          v-model="pickerKeyword"
          placeholder="搜索产品名称/编码/条码"
          size="small"
          clearable
          style="width: 300px"
          @keyup.enter.native="loadPickerProducts"
          @clear="loadPickerProducts"
        >
          <i slot="prefix" class="el-icon-search" />
        </el-input>
        <el-button size="small" type="primary" @click="loadPickerProducts">搜索</el-button>
      </div>

      <!-- 产品选择表格 -->
      <el-table
        ref="pickerTable"
        v-loading="pickerLoading"
        :data="pickerProducts"
        border
        size="small"
        height="400"
        row-key="id"
        @selection-change="handlePickerSelection"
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
        <el-table-column label="当前分组" width="120" align="center">
          <template slot-scope="{ row }">
            {{ row.group_id ? '已分组' : '未分组' }}
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-wrap">
        <el-pagination
          :current-page="pickerPage"
          :page-size="pickerLimit"
          :total="pickerTotal"
          layout="total, prev, pager, next"
          @current-change="handlePickerPageChange"
        />
      </div>

      <span slot="footer">
        <span style="float: left; line-height: 36px; font-size: 13px; color: #909399">
          已选 {{ pickerSelected.length }} 个产品
        </span>
        <el-button @click="pickerVisible = false">取消</el-button>
        <el-button type="primary" :loading="bindLoading" :disabled="pickerSelected.length === 0" @click="handleBindProducts">确认添加</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import mrzzapi from '@/api/mrzzapi'

export default {
  name: 'BingkunGroupProductConfig',
  data() {
    return {
      activeName: '3',
      // 左侧分组
      groupLoading: false,
      groupList: [],
      selectedGroupId: '',
      selectedGroupName: '',
      // 右侧产品
      productLoading: false,
      groupProducts: [],
      groupProductTotal: 0,
      groupProductPage: 1,
      // 产品选择器
      pickerVisible: false,
      pickerLoading: false,
      pickerKeyword: '',
      pickerProducts: [],
      pickerTotal: 0,
      pickerPage: 1,
      pickerLimit: 10,
      pickerSelected: [],
      bindLoading: false
    }
  },
  created() {
    this.loadGroups()
  },
  methods: {
    // Tab 切换
    handleTabClick() {
      if (this.activeName === '1') {
        this.$router.push({ name: 'thirdparty_bingKunProducts_newProduct' })
      }
      if (this.activeName === '2') {
        this.$router.push({ name: 'thirdparty_bingKunProducts_starProduct' })
      }
    },

    // 加载分组列表
    loadGroups() {
      this.groupLoading = true
      mrzzapi.bingkunProductGroup.allList({}).then(res => {
        this.groupLoading = false
        if (res.code === 1) {
          this.groupList = res.data || []
          // 如果之前有选中的分组，刷新其产品数
          if (this.selectedGroupId) {
            const current = this.groupList.find(g => g.id === this.selectedGroupId)
            if (current) {
              this.selectedGroupName = current.group_name
            }
          }
        }
      }).catch(() => {
        this.groupLoading = false
      })
    },

    // 选择分组
    selectGroup(group) {
      this.selectedGroupId = group.id
      this.selectedGroupName = group.group_name
      this.groupProductPage = 1
      this.loadGroupProducts()
    },

    // 加载分组内产品
    loadGroupProducts() {
      if (!this.selectedGroupId) return
      this.productLoading = true
      mrzzapi.bingkunProductGroup.detail({
        id: this.selectedGroupId,
        page: this.groupProductPage,
        limit: 20
      }).then(res => {
        this.productLoading = false
        if (res.code === 1 && res.data) {
          const products = res.data.products || {}
          this.groupProducts = products.list || []
          this.groupProductTotal = products.total || 0
        } else {
          this.$message.error(res.msg || '加载失败')
        }
      }).catch(() => {
        this.productLoading = false
        this.$message.error('网络错误')
      })
    },

    // 组内产品分页
    handleGroupProductPageChange(val) {
      this.groupProductPage = val
      this.loadGroupProducts()
    },

    // 移除产品
    handleUnbind(row) {
      this.$confirm(`确定要将「${row.product_name}」从该分组中移除吗？`, '移除确认', {
        confirmButtonText: '确定移除',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        mrzzapi.bingkunProductGroup.unbindProducts({
          product_ids: [row.id]
        }).then(res => {
          if (res.code === 1) {
            this.$message.success('移除成功')
            this.loadGroupProducts()
            this.loadGroups()
          } else {
            this.$message.error(res.msg || '移除失败')
          }
        }).catch(() => {
          this.$message.error('移除失败，请稍后重试')
        })
      }).catch(() => {})
    },

    // 打开产品选择器
    openProductPicker() {
      this.pickerKeyword = ''
      this.pickerPage = 1
      this.pickerSelected = []
      this.pickerVisible = true
      this.$nextTick(() => {
        this.$refs.pickerTable && this.$refs.pickerTable.clearSelection()
      })
      this.loadPickerProducts()
    },

    // 加载选择器产品列表
    loadPickerProducts() {
      this.pickerLoading = true
      const params = {
        page: this.pickerPage,
        limit: this.pickerLimit,
        status: 1
      }
      if (this.pickerKeyword) {
        params.keyword = this.pickerKeyword
      }
      mrzzapi.bingkunProduct.list(params).then(res => {
        this.pickerLoading = false
        if (res.code === 1) {
          this.pickerProducts = res.data.list || []
          this.pickerTotal = res.data.total || 0
        }
      }).catch(() => {
        this.pickerLoading = false
      })
    },

    // 选择器分页
    handlePickerPageChange(val) {
      this.pickerPage = val
      this.loadPickerProducts()
    },

    // 选择器多选
    handlePickerSelection(selection) {
      this.pickerSelected = selection
    },

    // 确认绑定产品
    handleBindProducts() {
      if (this.pickerSelected.length === 0) return
      this.bindLoading = true
      const productIds = this.pickerSelected.map(p => p.id)
      mrzzapi.bingkunProductGroup.bindProducts({
        group_id: this.selectedGroupId,
        product_ids: productIds
      }).then(res => {
        this.bindLoading = false
        if (res.code === 1) {
          this.$message.success(`绑定成功，影响 ${(res.data && res.data.affected) || 0} 条`)
          this.pickerVisible = false
          this.loadGroupProducts()
          this.loadGroups()
        } else {
          this.$message.error(res.msg || '绑定失败')
        }
      }).catch(() => {
        this.bindLoading = false
        this.$message.error('网络错误')
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.product-manage {
  padding: 20px 14px 0;
}

.config-layout {
  display: flex;
  gap: 16px;
  min-height: 500px;
}

.group-panel {
  width: 260px;
  flex-shrink: 0;
  border: 1px solid #ebeef5;
  border-radius: 4px;
  display: flex;
  flex-direction: column;
}

.panel-header {
  padding: 12px 16px;
  font-size: 14px;
  font-weight: 600;
  color: #303133;
  border-bottom: 1px solid #ebeef5;
  background: #f8f9fb;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.group-list {
  flex: 1;
  overflow-y: auto;
}

.group-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  cursor: pointer;
  border-bottom: 1px solid #f0f2f5;
  transition: background-color 0.15s;

  &:hover {
    background: #f5f7fa;
  }

  &--active {
    background: #ecf5ff;
    border-left: 3px solid #409eff;
    padding-left: 13px;

    .group-item__name {
      color: #409eff;
      font-weight: 500;
    }
  }
}

.group-item__name {
  font-size: 13px;
  color: #606266;
}

.group-empty {
  padding: 40px 16px;
  text-align: center;
  color: #c0c4cc;
  font-size: 13px;
}

.product-panel {
  flex: 1;
  min-width: 0;
}

.empty-tip {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 400px;
}

.pagination-wrap {
  display: flex;
  justify-content: flex-end;
  padding: 16px 0 8px;
}

.picker-search {
  display: flex;
  gap: 10px;
  margin-bottom: 14px;
}

.text-danger {
  color: #f56c6c;
}

::v-deep .el-table .text-danger {
  color: #f56c6c;
}
</style>
