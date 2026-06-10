<template>
  <!-- ISSUE-105 - Mall Merchant Registry Management
       CRUD + enable/disable + PEM cert upload slots.
       Primary consumers of the registry: ProductForm dropdown and
       future WxpayV3Driver cert resolution. -->
  <div class="mall-merchant">
    <div class="title">商城商户管理</div>

    <el-card class="mall-merchant__filter">
      <el-form :inline="true" size="mini" @submit.native.prevent>
        <el-form-item label="关键字">
          <el-input
            v-model="filters.keyword"
            placeholder="code / 名称 / 简写"
            clearable
            style="width: 200px"
            @keyup.enter.native="onSearch"
          />
        </el-form-item>
        <el-form-item label="默认通道">
          <el-select
            v-model="filters.default_pay_channel"
            placeholder="全部"
            clearable
            style="width: 140px"
          >
            <el-option label="模拟支付" value="mock" />
            <el-option label="微信 V3" value="wxpay_v3" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select
            v-model="filters.status"
            placeholder="全部"
            clearable
            style="width: 120px"
          >
            <el-option label="启用" :value="1" />
            <el-option label="禁用" :value="0" />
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
      table-title="商户列表"
      :route-data="routeData"
      :buttons-in-row="false"
      :show-page-size="false"
      :has-search="false"
      @on-change="getData"
    >
      <template slot="tableHeaderRight">
        <el-button size="mini" type="primary" @click="openCreate">新增商户</el-button>
      </template>
    </xt-table-page>

    <merchant-form ref="formRef" @saved="onSaved" />
    <merchant-cert-dialog ref="certRef" @uploaded="fetchList" />
  </div>
</template>

<script>
import XtTablePage from '_c/XtTablePage/index'
import mall, { invalidateMerchantOptionsCache } from '@/api/mall'
import MerchantForm from './MerchantForm.vue'
import MerchantCertDialog from './MerchantCertDialog.vue'
import { buildColumns } from './_columns'

const buildInitialFilters = () => ({
  keyword: '',
  default_pay_channel: '',
  status: ''
})

export default {
  name: 'mall_merchant_index',
  components: { XtTablePage, MerchantForm, MerchantCertDialog },
  data() {
    return {
      total: 0,
      datas: [],
      routeData: { name: 'mall_merchant_index' },
      pageOpitons: {
        currpage: 1,
        pagesize: 10
      },
      filters: buildInitialFilters()
    }
  },
  computed: {
    columns() { return buildColumns(this) }
  },
  mounted() {
    this.fetchList()
  },
  methods: {
    fetchList() {
      this.$store.commit('user/SET_TABLELOADING', true)
      mall.merchant
        .getList(this.buildParams())
        .then((res) => {
          this.$store.commit('user/SET_TABLELOADING', false)
          if (res && Number(res.code) === 1) {
            const d = res.data || {}
            this.datas = d.list || []
            this.total = d.total != null ? d.total : this.datas.length
          } else {
            this.$message.error((res && res.msg) || '获取商户失败')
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
        default_pay_channel: this.filters.default_pay_channel || '',
        status: this.filters.status !== '' ? this.filters.status : ''
      }
    },
    getData(val) {
      // Skill: xt-table-page-pagination-filter-loss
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
    openCreate() { this.$refs.formRef.open(null) },
    openEdit(row) { this.$refs.formRef.open(row.id) },
    openCert(row) { this.$refs.certRef.open(row) },
    onSaved() {
      // After save, invalidate shared cache so ProductForm picks up changes.
      invalidateMerchantOptionsCache()
      this.fetchList()
    },
    toggleStatus(row) {
      // Capture id + next status BEFORE confirm (skill element-ui-confirm-closure-race)
      const id = row.id
      const name = row.name
      const nextStatus = Number(row.status) === 1 ? 0 : 1
      const label = nextStatus === 1 ? '启用' : '禁用'
      this.$confirm(
        `确定${label}商户「${name}」？禁用后新建商品时该商户不再出现在下拉列表。`,
        '提示',
        { confirmButtonText: '确定', cancelButtonText: '取消', type: 'warning' }
      )
        .then(() => {
          mall.merchant
            .toggleStatus({ id, status: nextStatus })
            .then((res) => {
              if (res && Number(res.code) === 1) {
                this.$message.success(`已${label}`)
                invalidateMerchantOptionsCache()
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
      this.$confirm(
        `删除商户「${name}」？如仍有已上架商品绑定，此操作会被拒绝。`,
        '提示',
        { confirmButtonText: '删除', cancelButtonText: '取消', type: 'warning' }
      )
        .then(() => {
          mall.merchant
            .delete({ id })
            .then((res) => {
              if (res && Number(res.code) === 1) {
                this.$message.success('已删除')
                invalidateMerchantOptionsCache()
                this.fetchList()
              } else {
                this.$message.error((res && res.msg) || '删除失败')
              }
            })
            .catch(() => this.$message.error('删除失败'))
        })
        .catch(() => {})
    }
  }
}
</script>

<style lang="scss" scoped>
.mall-merchant {
  padding: 0 14px;
  .title {
    font-size: 16px;
    font-weight: 500;
    color: #303133;
    padding: 14px 0 8px;
  }
  .mall-merchant__filter {
    margin-bottom: 10px;
    ::v-deep .el-card__body {
      padding: 14px 18px 2px;
    }
  }
}
</style>
