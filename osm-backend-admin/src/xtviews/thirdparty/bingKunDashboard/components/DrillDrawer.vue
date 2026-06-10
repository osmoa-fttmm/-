<template>
  <el-drawer
    :visible.sync="visible"
    :title="title"
    size="55%"
    :before-close="handleClose"
    append-to-body
    :destroy-on-close="true"
  >
    <div class="drill-drawer-content">
      <div v-if="exportable" class="drawer-toolbar">
        <el-button type="primary" size="mini" icon="el-icon-download" @click="$emit('export')">
          导出数据
        </el-button>
      </div>
      <el-table
        v-loading="loading"
        :data="tableData"
        border
        :header-cell-style="{ background: '#f5f7fa' }"
        style="width: 100%"
        @row-click="onRowClick"
      >
        <el-table-column
          v-for="col in columns"
          :key="col.key"
          :prop="col.key"
          :label="col.title"
          :width="col.width"
          :min-width="col.minWidth || 120"
          :align="col.align || 'center'"
          :fixed="col.fixed"
        >
          <template slot-scope="scope">
            <template v-if="col.formatter">
              {{ col.formatter(scope.row) }}
            </template>
            <template v-else-if="col.render">
              <span>{{ col.render(scope.row) }}</span>
            </template>
            <template v-else>
              {{ scope.row[col.key] }}
            </template>
          </template>
        </el-table-column>
      </el-table>
      <div v-if="total > 0" class="drawer-pagination">
        <el-pagination
          background
          @size-change="onSizeChange"
          @current-change="onCurrentChange"
          :current-page="page"
          :page-sizes="[10, 20, 50, 100]"
          :page-size="pageSize"
          layout="total, sizes, prev, pager, next, jumper"
          :total="total"
        />
      </div>
    </div>
  </el-drawer>
</template>

<script>
export default {
  name: 'DrillDrawer',
  props: {
    visible: { type: Boolean, default: false },
    title: { type: String, default: '明细数据' },
    columns: { type: Array, default: () => [] },
    tableData: { type: Array, default: () => [] },
    total: { type: Number, default: 0 },
    loading: { type: Boolean, default: false },
    exportable: { type: Boolean, default: true }
  },
  data() {
    return {
      page: 1,
      pageSize: 10
    }
  },
  watch: {
    visible(val) {
      if (val) {
        this.page = 1
        this.pageSize = 10
      }
    }
  },
  methods: {
    handleClose() {
      this.$emit('update:visible', false)
    },
    onSizeChange(val) {
      this.pageSize = val
      this.page = 1
      this.$emit('page-change', { page: this.page, pageSize: this.pageSize })
    },
    onCurrentChange(val) {
      this.page = val
      this.$emit('page-change', { page: this.page, pageSize: this.pageSize })
    },
    onRowClick(row) {
      this.$emit('row-click', row)
    }
  }
}
</script>

<style lang="scss" scoped>
.drill-drawer-content {
  padding: 0 20px 20px;

  .drawer-toolbar {
    display: flex;
    justify-content: flex-end;
    margin-bottom: 12px;
  }

  .drawer-pagination {
    display: flex;
    justify-content: flex-end;
    margin-top: 16px;
  }
}
</style>
