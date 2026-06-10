<template>
  <div class="memberBenefit_main">
    <div class="title">会员权益</div>
    <el-card v-loading="loading">
      <div class="header-bar">
        <el-tabs v-model="activeLevel" @tab-click="handleTabClick">
          <el-tab-pane
            v-for="item in levelOptions"
            :key="item.value"
            :label="item.label"
            :name="item.value"
          />
        </el-tabs>
        <el-button type="primary" size="small" icon="el-icon-plus" @click="handleAdd">新增权益</el-button>
      </div>

      <el-table
        :data="tableData"
        border
        style="width: 100%"
        :default-sort="{ prop: 'sort', order: 'descending' }"
      >
        <el-table-column prop="sort" label="排序" width="80" align="center" sortable />
        <el-table-column prop="title" label="标题" min-width="140" />
        <el-table-column prop="description" label="文案" min-width="220" show-overflow-tooltip />
        <el-table-column label="图标" width="90" align="center">
          <template slot-scope="{ row }">
            <el-image
              v-if="row.icon"
              :src="row.icon"
              style="width: 40px; height: 40px"
              fit="contain"
              :preview-src-list="[row.icon]"
            />
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100" align="center">
          <template slot-scope="{ row }">
            <el-switch
              :value="row.status === 'normal'"
              @change="handleStatusChange(row, $event)"
            />
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" align="center">
          <template slot-scope="{ row }">
            <el-button type="text" @click="handleEdit(row)">编辑</el-button>
            <el-button type="text" style="color: #F56C6C" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        v-if="total > 0"
        class="pagination-wrap"
        background
        layout="total, prev, pager, next"
        :total="total"
        :current-page.sync="pageOptions.page"
        :page-size="pageOptions.limit"
        @current-change="getList"
      />
    </el-card>

    <el-dialog
      :title="dialogTitle"
      :visible.sync="dialogVisible"
      width="520px"
      :close-on-click-modal="false"
      @closed="resetForm"
    >
      <el-form ref="formRef" :model="form" :rules="formRules" label-width="80px">
        <el-form-item label="等级" prop="level_code">
          <el-select
            v-if="!form.id"
            v-model="form.level_code"
            placeholder="请选择等级"
            style="width: 100%"
          >
            <el-option
              v-for="item in levelOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
          <span v-else>{{ getLevelLabel(form.level_code) }}</span>
        </el-form-item>
        <el-form-item label="标题" prop="title">
          <el-input v-model="form.title" placeholder="请输入标题" maxlength="50" />
        </el-form-item>
        <el-form-item label="文案" prop="description">
          <el-input
            v-model="form.description"
            type="textarea"
            placeholder="请输入文案"
            :rows="4"
            maxlength="500"
          />
        </el-form-item>
        <el-form-item label="图标">
          <UpAvatar
            :action="uploadAction"
            :value="form.icon"
            @input="val => form.icon = val"
          />
        </el-form-item>
        <el-form-item label="排序">
          <el-input-number v-model="form.sort" :min="0" :max="9999" />
        </el-form-item>
        <el-form-item label="状态">
          <el-switch v-model="form.statusBool" active-text="启用" inactive-text="禁用" />
        </el-form-item>
      </el-form>
      <div slot="footer">
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitLoading" @click="handleSubmit">确定</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import mrzzapi from '@/api/mrzzapi'
import UpAvatar from '@/xtcomponents/xtComps/xUpAvatar'

const LEVEL_MAP = {
  shell: '蚌壳',
  pearl: '珍珠',
  'gold-pearl': '金珍珠',
  'black-pearl': '黑珍珠'
}

export default {
  name: 'ThirdpartyMemberBenefit',
  components: { UpAvatar },
  data() {
    return {
      loading: false,
      submitLoading: false,
      activeLevel: 'shell',
      levelOptions: [
        { label: '蚌壳', value: 'shell' },
        { label: '珍珠', value: 'pearl' },
        { label: '金珍珠', value: 'gold-pearl' },
        { label: '黑珍珠', value: 'black-pearl' }
      ],
      tableData: [],
      total: 0,
      pageOptions: {
        page: 1,
        limit: 20
      },
      dialogVisible: false,
      dialogTitle: '新增权益',
      form: {
        id: '',
        level_code: 'shell',
        title: '',
        description: '',
        icon: '',
        sort: 0,
        statusBool: true
      },
      formRules: {
        level_code: [{ required: true, message: '请选择等级', trigger: 'change' }],
        title: [{ required: true, message: '请输入标题', trigger: 'blur' }],
        description: [{ required: true, message: '请输入文案', trigger: 'blur' }]
      },
      uploadAction: this.$baseUrl + 'core/sys/upload'
    }
  },
  mounted() {
    this.getList()
  },
  methods: {
    getLevelLabel(code) {
      return LEVEL_MAP[code] || code
    },
    handleTabClick() {
      this.pageOptions.page = 1
      this.getList()
    },
    getList() {
      this.loading = true
      const params = {
        level_code: this.activeLevel,
        page: this.pageOptions.page,
        limit: this.pageOptions.limit,
        sort: 'sort',
        order: 'desc'
      }
      mrzzapi.memberBenefit.list(params).then(res => {
        if (res && res.code === 1 && res.data) {
          this.tableData = res.data.list || []
          this.total = res.data.total || 0
        } else {
          this.tableData = []
          this.total = 0
        }
      }).catch(() => {
        this.tableData = []
        this.total = 0
      }).finally(() => {
        this.loading = false
      })
    },
    handleStatusChange(row, val) {
      const status = val ? 'normal' : 'hidden'
      mrzzapi.memberBenefit.multi({ ids: row.id, params: 'status=' + status }).then(res => {
        if (res && res.code === 1) {
          this.$message.success('状态已更新')
          this.getList()
        } else {
          this.$message.error(res.msg || '操作失败')
        }
      })
    },
    handleAdd() {
      this.dialogTitle = '新增权益'
      this.form = {
        id: '',
        level_code: this.activeLevel,
        title: '',
        description: '',
        icon: '',
        sort: 0,
        statusBool: true
      }
      this.dialogVisible = true
    },
    handleEdit(row) {
      this.dialogTitle = '编辑权益'
      this.form = {
        id: row.id,
        level_code: row.level_code,
        title: row.title,
        description: row.description,
        icon: row.icon || '',
        sort: row.sort || 0,
        statusBool: row.status === 'normal'
      }
      this.dialogVisible = true
    },
    handleDelete(row) {
      this.$confirm('确定删除该权益项？删除后不可恢复', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        mrzzapi.memberBenefit.del({ ids: row.id }).then(res => {
          if (res && res.code === 1) {
            this.$message.success('删除成功')
            this.getList()
          } else {
            this.$message.error(res.msg || '删除失败')
          }
        })
      }).catch(() => {})
    },
    handleSubmit() {
      this.$refs.formRef.validate(valid => {
        if (!valid) return
        this.submitLoading = true
        const data = {
          level_code: this.form.level_code,
          title: this.form.title,
          description: this.form.description,
          icon: this.form.icon,
          sort: this.form.sort,
          status: this.form.statusBool ? 'normal' : 'hidden'
        }
        const api = this.form.id
          ? mrzzapi.memberBenefit.edit({ ...data, id: this.form.id })
          : mrzzapi.memberBenefit.add(data)
        api.then(res => {
          if (res && res.code === 1) {
            this.$message.success(this.form.id ? '编辑成功' : '新增成功')
            this.dialogVisible = false
            this.getList()
          } else {
            this.$message.error(res.msg || '操作失败')
          }
        }).finally(() => {
          this.submitLoading = false
        })
      })
    },
    resetForm() {
      this.$refs.formRef && this.$refs.formRef.resetFields()
    }
  }
}
</script>

<style lang="scss" scoped>
.memberBenefit_main {
  padding: 20px;
  .title {
    font-size: 20px;
    font-weight: bold;
    margin-bottom: 20px;
  }
}

.header-bar {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 12px;
  ::v-deep .el-tabs__header {
    margin-bottom: 0;
  }
}

.pagination-wrap {
  margin-top: 16px;
  text-align: right;
}
</style>
