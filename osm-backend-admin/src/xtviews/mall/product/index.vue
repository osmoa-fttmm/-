<template>
  <!-- ISSUE-105 Sprint 2 - Mall Product Management
       Core CRUD + batch shelf ops + merchant / delivery / status filters. -->
  <div class="mall-product">
    <div class="title">商城商品管理</div>

    <el-card class="mall-product__filter">
      <el-form :inline="true" size="mini" @submit.native.prevent>
        <el-form-item label="关键字">
          <el-input
            v-model="filters.keyword"
            placeholder="商品名 / ID"
            clearable
            style="width: 200px"
            @keyup.enter.native="onSearch"
          />
        </el-form-item>
        <el-form-item label="分类">
          <el-select
            v-model="filters.category_id"
            placeholder="全部"
            clearable
            filterable
            style="width: 160px"
          >
            <el-option
              v-for="c in categoryOptions"
              :key="c.id"
              :label="c.name"
              :value="c.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="收款商户">
          <el-select
            v-model="filters.merchant_code"
            placeholder="全部"
            clearable
            style="width: 160px"
          >
            <el-option
              v-for="m in merchantOptions"
              :key="m.value"
              :label="m.label"
              :value="m.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select
            v-model="filters.status"
            placeholder="全部"
            clearable
            style="width: 120px"
          >
            <el-option label="上架" :value="1" />
            <el-option label="下架" :value="0" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="el-icon-search" @click="onSearch">
            查询
          </el-button>
          <el-button icon="el-icon-refresh" @click="onReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <xt-table-page
      class="xt_table_page"
      stripe="true"
      :columns="columns"
      :data="datas"
      :total="total"
      table-title="商品列表"
      :route-data="routeData"
      :buttons-in-row="false"
      :show-page-size="false"
      :has-search="false"
      :selection="true"
      @on-change="getData"
      @selection-change="onSelectionChange"
    >
      <template slot="tableHeaderRight">
        <el-button
          size="mini"
          :disabled="!selectedIds.length"
          @click="batchToggle(1)"
        >批量上架</el-button>
        <el-button
          size="mini"
          :disabled="!selectedIds.length"
          @click="batchToggle(0)"
        >批量下架</el-button>
        <el-button
          size="mini"
          type="danger"
          :disabled="!selectedIds.length"
          @click="batchDelete"
        >批量删除</el-button>
        <el-button
          size="mini"
          type="primary"
          @click="openCreate"
        >新增商品</el-button>
      </template>
    </xt-table-page>

    <product-form
      ref="formRef"
      :category-options="categoryOptions"
      @saved="fetchList"
    />
  </div>
</template>

<script>
import XtTablePage from '_c/XtTablePage/index'
import mall, {
  MERCHANT_OPTIONS,
  MERCHANT_LABEL,
  fetchMerchantOptions,
  deliveryTypeText
} from '@/api/mall'
import ProductForm from './ProductForm.vue'
import { formatDateTime } from '@/utils/utils.js'

const buildInitialFilters = () => ({
  keyword: '',
  category_id: '',
  merchant_code: '',
  status: ''
})

export default {
  name: 'mall_product_index',
  components: { XtTablePage, ProductForm },
  data() {
    return {
      total: 0,
      datas: [],
      routeData: { name: 'mall_product_index' },
      pageOpitons: {
        currpage: 1,
        pagesize: 10
      },
      filters: buildInitialFilters(),
      categoryOptions: [],
      merchantOptions: MERCHANT_OPTIONS,
      // Runtime-fetched merchant code -> label map for table formatter.
      // Initialized from MERCHANT_LABEL so first render shows labels before
      // the API resolves, then replaced by DB-backed values in mounted().
      merchantLabelMap: Object.assign({}, MERCHANT_LABEL),
      selectedIds: []
    }
  },
  computed: {
    columns() {
      return [
        {
          title: '缩略图',
          key: 'cover_image',
          width: 90,
          align: 'center',
          fixed: 'left',
          formatter(row) {
            if (!row.cover_image) return '-'
            return `<img loading="lazy" style="width:56px;height:56px;border-radius:4px;object-fit:cover" src="${row.cover_image}" />`
          }
        },
        {
          title: '商品名',
          key: 'title',
          minWidth: 200,
          align: 'left',
          fixed: 'left'
        },
        {
          title: '价格',
          key: 'price',
          width: 110,
          align: 'right',
          sortable: true,
          formatter(row) {
            // Skill: vue-number-formatter-nan — guard against undefined/null
            return '¥' + Number(row.price || 0).toFixed(2)
          }
        },
        {
          title: '库存',
          key: 'stock',
          width: 80,
          align: 'right',
          sortable: true,
          formatter(row) {
            const n = row.stock
            return n != null ? n : 0
          }
        },
        {
          title: '销量',
          key: 'sales',
          width: 80,
          align: 'right',
          sortable: true,
          formatter(row) {
            return Number(row.sales || 0)
          }
        },
        {
          title: '分类',
          key: 'category_name',
          width: 120,
          align: 'center',
          formatter(row) {
            return row.category_name || '-'
          }
        },
        {
          title: '收款商户',
          key: 'merchant_code',
          width: 130,
          align: 'center',
          // Using formatter arrow function bound to vm so merchantLabelMap
          // (runtime-fetched) can be read. Fallback chain: DB map → static map → raw code.
          formatter: (row) => {
            if (!row.merchant_code) return '-'
            return this.merchantLabelMap[row.merchant_code] || MERCHANT_LABEL[row.merchant_code] || row.merchant_code
          }
        },
        {
          title: '发货方式',
          key: 'delivery_type',
          width: 120,
          align: 'center',
          formatter(row) {
            return deliveryTypeText(row.delivery_type)
          }
        },
        {
          title: '状态',
          key: 'status',
          width: 90,
          align: 'center',
          formatter(row) {
            const on = Number(row.status) === 1
            const cls = on ? 'el-tag--success' : 'el-tag--info'
            const text = on ? '上架' : '下架'
            return `<span class="el-tag ${cls} el-tag--medium el-tag--dark">${text}</span>`
          }
        },
        {
          title: '创建时间',
          key: 'created_at',
          width: 180,
          align: 'center',
          formatter(row) {
            return row.created_at ? formatDateTime(row.created_at) : '-'
          }
        },
        {
          title: '操作',
          key: 'handleBtn',
          minWidth: 190,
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
            const on = Number(row.status) === 1
            const toggleBtn = h(
              'el-button',
              {
                props: { size: 'mini', type: 'text' },
                on: { click: () => this.toggleStatus(row) }
              },
              on ? '下架' : '上架'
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
    this.fetchCategoryOptions()
    this.loadMerchantOptions()
    this.fetchList()
  },
  methods: {
    loadMerchantOptions() {
      // Live fetch: keeps filter dropdown + column formatter in sync with DB.
      fetchMerchantOptions().then((opts) => {
        if (Array.isArray(opts) && opts.length) {
          this.merchantOptions = opts
          const map = {}
          opts.forEach((o) => { map[o.value] = o.label })
          this.merchantLabelMap = map
        }
      })
    },
    fetchCategoryOptions() {
      mall.category
        .list({ page: 1, limit: 999, currpage: 1, pagesize: 999, status: 1 })
        .then((res) => {
          if (res && Number(res.code) === 1) {
            const d = res.data || {}
            this.categoryOptions = d.list || d.rows || []
          }
        })
        .catch(() => {})
    },
    fetchList() {
      this.$store.commit('user/SET_TABLELOADING', true)
      const params = this.buildParams()
      mall.product
        .getList(params)
        .then((res) => {
          this.$store.commit('user/SET_TABLELOADING', false)
          if (res && Number(res.code) === 1) {
            const d = res.data || {}
            this.datas = d.list || d.rows || []
            this.total = d.total != null ? d.total : this.datas.length
          } else {
            this.$message.error((res && res.msg) || '获取商品失败')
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
        keyword: this.filters.keyword || '',
        category_id: this.filters.category_id || '',
        merchant_code: this.filters.merchant_code || '',
        status: this.filters.status !== '' ? this.filters.status : ''
      }
    },
    getData(val) {
      // Skill: xt-table-page-pagination-filter-loss — preserve filters on paging
      if (!val) return
      this.pageOpitons.currpage = val.currpage
      this.pageOpitons.pagesize = val.pagesize
      this.fetchList()
    },
    onSearch() {
      this.pageOpitons.currpage = 1
      this.fetchList()
    },
    onReset() {
      this.filters = buildInitialFilters()
      this.pageOpitons = { currpage: 1, pagesize: 10 }
      this.fetchList()
    },
    onSelectionChange(rows) {
      this.selectedIds = (rows || []).map((r) => r.id)
    },
    openCreate() {
      this.$refs.formRef.open(null)
    },
    openEdit(row) {
      this.$refs.formRef.open(row.id)
    },
    toggleStatus(row) {
      // Capture id + next status BEFORE confirm (closure-race skill)
      const id = row.id
      const nextStatus = Number(row.status) === 1 ? 0 : 1
      const label = nextStatus === 1 ? '上架' : '下架'
      this.$confirm(`确定${label}该商品？`, '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(() => {
          mall.product
            .toggleStatus({ id, status: nextStatus })
            .then((res) => {
              if (res && Number(res.code) === 1) {
                this.$message.success(`已${label}`)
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
      const title = row.title
      this.$confirm(`删除商品「${title}」？此操作不可撤销。`, '提示', {
        confirmButtonText: '删除',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(() => {
          mall.product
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
    batchToggle(status) {
      const ids = this.selectedIds.slice()
      if (!ids.length) return
      const label = status === 1 ? '上架' : '下架'
      this.$confirm(`对选中的 ${ids.length} 件商品执行「${label}」？`, '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(() => {
          mall.product
            .batchToggleShelf({ ids, status })
            .then((res) => {
              if (res && Number(res.code) === 1) {
                this.$message.success(`已批量${label}`)
                this.selectedIds = []
                this.fetchList()
              } else {
                this.$message.error((res && res.msg) || '批量操作失败')
              }
            })
            .catch(() => this.$message.error('批量操作失败'))
        })
        .catch(() => {})
    },
    batchDelete() {
      const ids = this.selectedIds.slice()
      if (!ids.length) return
      this.$confirm(
        `删除选中的 ${ids.length} 件商品？此操作不可撤销。`,
        '提示',
        {
          confirmButtonText: '删除',
          cancelButtonText: '取消',
          type: 'warning'
        }
      )
        .then(() => {
          // Backend may support batch delete; fallback to sequential per-id
          const jobs = ids.map((id) => mall.product.delete({ id }))
          Promise.all(jobs)
            .then(() => {
              this.$message.success('已批量删除')
              this.selectedIds = []
              this.fetchList()
            })
            .catch(() => this.$message.error('批量删除失败'))
        })
        .catch(() => {})
    }
  }
}
</script>

<style lang="scss" scoped>
.mall-product {
  padding: 0 14px;
  .title {
    font-size: 16px;
    font-weight: 500;
    color: #303133;
    padding: 14px 0 8px;
  }
  .mall-product__filter {
    margin-bottom: 10px;
    ::v-deep .el-card__body {
      padding: 14px 18px 2px;
    }
  }
}
</style>
