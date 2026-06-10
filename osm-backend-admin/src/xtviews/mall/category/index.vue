<template>
  <!-- ISSUE-105 Sprint 2 - Mall Category Management
       MVP shows flat one-level list; DDL keeps parent_id for phase-2 sub-level. -->
  <div class="mall-category">
    <div class="title">商品分类管理</div>
    <xt-table-page
      class="xt_table_page"
      stripe="true"
      :columns="columns"
      :data="datas"
      :total="total"
      table-title="商品分类列表"
      table-title-tips="*MVP 阶段仅启用一级分类；parent_id / level 字段已预留二级"
      :route-data="routeData"
      :buttons-in-row="false"
      :show-page-size="false"
      @on-change="getData"
    >
      <template slot="tableHeaderRight">
        <el-button size="mini" type="primary" @click="openAdd">
          新增分类
        </el-button>
      </template>
    </xt-table-page>

    <el-dialog
      :visible.sync="dialogVisible"
      :title="form.id ? '编辑分类' : '新增分类'"
      width="520px"
      :close-on-click-modal="false"
      @closed="resetForm"
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="100px"
        class="mall-category__form"
      >
        <el-form-item label="分类名称" prop="name">
          <el-input
            v-model.trim="form.name"
            maxlength="32"
            show-word-limit
            placeholder="请输入分类名称"
          />
        </el-form-item>
        <el-form-item label="排序" prop="sort">
          <el-input-number
            v-model="form.sort"
            :min="0"
            :max="9999"
            :step="10"
          />
          <span class="mall-category__form-hint">数字越小越靠前</span>
        </el-form-item>
        <el-form-item label="分类图标" prop="icon">
          <mall-image-uploader
            v-model="form.icon"
            :multiple="false"
            :min-resolution="[100, 100]"
            :recommended-resolution="[200, 200]"
            :max-size-kb="200"
            usage="category_icon"
          />
          <div class="mall-category__form-hint">
            可选；建议 200×200 透明底 png；不传走默认占位
          </div>
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-switch
            v-model="form.status"
            :active-value="1"
            :inactive-value="0"
            active-text="启用"
            inactive-text="停用"
          />
        </el-form-item>
      </el-form>
      <span slot="footer">
        <el-button @click="dialogVisible = false">取 消</el-button>
        <el-button
          type="primary"
          :loading="saving"
          @click="handleSave"
        >保 存</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import XtTablePage from '_c/XtTablePage/index'
import mall from '@/api/mall'
import MallImageUploader from '../components/MallImageUploader.vue'
import { formatDateTime } from '@/utils/utils.js'

const buildInitialForm = () => ({
  id: '',
  name: '',
  sort: 0,
  icon: '',
  status: 1
})

export default {
  name: 'mall_category_index',
  components: { XtTablePage, MallImageUploader },
  data() {
    return {
      total: 0,
      datas: [],
      routeData: { name: 'mall_category_index' },
      pageOpitons: {
        currpage: 1,
        pagesize: 10
      },
      dialogVisible: false,
      saving: false,
      form: buildInitialForm(),
      rules: {
        name: [{ required: true, message: '请输入分类名称', trigger: 'blur' }],
        sort: [{ required: true, message: '请输入排序值', trigger: 'blur' }],
        status: [{ required: true, message: '请选择状态' }]
      }
    }
  },
  computed: {
    columns() {
      return [
        {
          title: '分类名称',
          key: 'name',
          minWidth: 180,
          align: 'center',
          fixed: 'left',
          searchable: true
        },
        {
          title: '图标',
          key: 'icon',
          width: 90,
          align: 'center',
          formatter(row) {
            if (!row.icon) return '-'
            return `<img loading="lazy" style="width:40px;height:40px;object-fit:contain;background:#f5f7fa" src="${row.icon}" />`
          }
        },
        {
          title: '排序',
          key: 'sort',
          width: 90,
          align: 'center',
          sortable: true
        },
        {
          title: '商品数',
          key: 'product_count',
          width: 100,
          align: 'center',
          formatter(row) {
            const n = row.product_count
            return n != null ? n : '-'
          }
        },
        {
          title: '状态',
          key: 'status',
          width: 110,
          align: 'center',
          searchable: true,
          selectlist: [
            { name: '启用', value: 1 },
            { name: '停用', value: 0 }
          ],
          formatter(row) {
            const enabled = Number(row.status) === 1
            const cls = enabled ? 'el-tag--success' : 'el-tag--info'
            const text = enabled ? '启用' : '停用'
            return `<span class="el-tag ${cls} el-tag--medium el-tag--dark">${text}</span>`
          }
        },
        {
          title: '创建时间',
          key: 'created_at',
          width: 180,
          align: 'center',
          searchable: false,
          formatter(row) {
            return row.created_at ? formatDateTime(row.created_at) : '-'
          }
        },
        {
          title: '操作',
          key: 'handleBtn',
          minWidth: 150,
          align: 'center',
          fixed: 'right',
          render: (h, params) => {
            const row = params.row
            const editBtn = h(
              'el-button',
              {
                props: { size: 'mini', type: 'text' },
                on: { click: () => this.openEdit(row) }
              },
              '编辑'
            )
            const enabled = Number(row.status) === 1
            const toggleBtn = h(
              'el-button',
              {
                props: { size: 'mini', type: 'text' },
                on: { click: () => this.toggleStatus(row) }
              },
              enabled ? '停用' : '启用'
            )
            const delBtn = h(
              'el-button',
              {
                props: { size: 'mini', type: 'text' },
                style: 'color:#F56C6C',
                on: { click: () => this.handleDelete(row) }
              },
              '删除'
            )
            return h('div', [editBtn, toggleBtn, delBtn])
          }
        }
      ]
    }
  },
  mounted() {
    this.fetchList()
  },
  methods: {
    fetchList() {
      this.$store.commit('user/SET_TABLELOADING', true)
      const params = this.buildParams()
      mall.category
        .list(params)
        .then((res) => {
          this.$store.commit('user/SET_TABLELOADING', false)
          if (res && Number(res.code) === 1) {
            const d = res.data || {}
            this.datas = d.list || d.rows || []
            this.total = d.total != null ? d.total : this.datas.length
          } else {
            this.$message.error((res && res.msg) || '获取分类失败')
          }
        })
        .catch(() => {
          this.$store.commit('user/SET_TABLELOADING', false)
          this.$message.error('网络异常，请稍后重试')
        })
    },
    buildParams() {
      return {
        page: this.pageOpitons.currpage,
        limit: this.pageOpitons.pagesize,
        currpage: this.pageOpitons.currpage,
        pagesize: this.pageOpitons.pagesize,
        name: this.pageOpitons.name || '',
        status: this.pageOpitons.status !== '' && this.pageOpitons.status != null
          ? this.pageOpitons.status
          : ''
      }
    },
    getData(val) {
      // Skill: xt-table-page-pagination-filter-loss — only take pagination fields
      if (!val) return
      this.pageOpitons.currpage = val.currpage
      this.pageOpitons.pagesize = val.pagesize
      this.fetchList()
    },
    openAdd() {
      this.form = buildInitialForm()
      this.dialogVisible = true
    },
    openEdit(row) {
      this.form = {
        id: row.id || '',
        name: row.name || '',
        sort: Number(row.sort) || 0,
        icon: row.icon || '',
        status: Number(row.status) === 1 ? 1 : 0
      }
      this.dialogVisible = true
    },
    handleSave() {
      this.$refs.formRef.validate((ok) => {
        if (!ok) return
        this.saving = true
        const payload = {
          id: this.form.id || undefined,
          name: this.form.name,
          sort: Number(this.form.sort) || 0,
          icon: this.form.icon || '',
          status: Number(this.form.status) ? 1 : 0
        }
        mall.category
          .save(payload)
          .then((res) => {
            this.saving = false
            if (res && Number(res.code) === 1) {
              this.$message.success('保存成功')
              this.dialogVisible = false
              this.fetchList()
            } else {
              this.$message.error((res && res.msg) || '保存失败')
            }
          })
          .catch(() => {
            this.saving = false
            this.$message.error('保存失败，请稍后重试')
          })
      })
    },
    toggleStatus(row) {
      // Skill: element-ui-confirm-closure-race — capture id + target status BEFORE $confirm
      const id = row.id
      const nextStatus = Number(row.status) === 1 ? 0 : 1
      const actionText = nextStatus === 1 ? '启用' : '停用'
      this.$confirm(`确定要${actionText}该分类吗？`, '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
        center: true
      })
        .then(() => {
          mall.category
            .save({ id, status: nextStatus })
            .then((res) => {
              if (res && Number(res.code) === 1) {
                this.$message.success(`已${actionText}`)
                this.fetchList()
              } else {
                this.$message.error((res && res.msg) || '操作失败')
              }
            })
            .catch(() => this.$message.error('操作失败'))
        })
        .catch(() => {})
    },
    handleDelete(row) {
      const id = row.id
      const name = row.name
      this.$confirm(`删除分类「${name}」？此操作不可撤销。`, '提示', {
        confirmButtonText: '删除',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(() => {
          mall.category
            .delete({ id })
            .then((res) => {
              if (res && Number(res.code) === 1) {
                this.$message.success('已删除')
                this.fetchList()
              } else {
                this.$message.error((res && res.msg) || '删除失败')
              }
            })
            .catch(() => this.$message.error('删除失败'))
        })
        .catch(() => {})
    },
    resetForm() {
      if (this.$refs.formRef) this.$refs.formRef.clearValidate()
      this.form = buildInitialForm()
    }
  }
}
</script>

<style lang="scss" scoped>
.mall-category {
  padding: 0 14px;
  .title {
    font-size: 16px;
    font-weight: 500;
    color: #303133;
    padding: 14px 0 8px;
  }
  .mall-category__form-hint {
    font-size: 12px;
    color: #909399;
    margin-left: 10px;
  }
  ::v-deep .mall-category__form .el-form-item {
    margin-bottom: 20px;
  }
}
</style>
