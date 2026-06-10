<template>
  <!-- ISSUE-105 Sprint 2 - Mall Order Management
       Status tabs + rich filters + detail drawer + ship action. -->
  <div class="mall-order">
    <div class="title">商城订单管理</div>

    <el-tabs v-model="activeTab" type="card" @tab-click="onTabChange">
      <el-tab-pane
        v-for="tab in tabs"
        :key="tab.value"
        :label="tab.label"
        :name="tab.value"
      />
    </el-tabs>

    <el-card class="mall-order__filter">
      <el-form :inline="true" size="mini" @submit.native.prevent>
        <el-form-item label="订单号">
          <el-input
            v-model="filters.order_no"
            placeholder="订单号"
            clearable
            style="width: 200px"
            @keyup.enter.native="onSearch"
          />
        </el-form-item>
        <el-form-item label="用户手机号">
          <el-input
            v-model="filters.mobile"
            placeholder="手机号"
            clearable
            style="width: 180px"
            @keyup.enter.native="onSearch"
          />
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
        <el-form-item label="发货方式">
          <el-select
            v-model="filters.delivery_type"
            placeholder="全部"
            clearable
            style="width: 140px"
          >
            <el-option label="自提" :value="1" />
            <el-option label="快递" :value="2" />
          </el-select>
        </el-form-item>
        <el-form-item label="创建时间">
          <el-date-picker
            v-model="filters.date_range"
            type="daterange"
            range-separator="至"
            start-placeholder="开始"
            end-placeholder="结束"
            value-format="yyyy-MM-dd"
            style="width: 260px"
          />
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
      table-title="订单列表"
      :route-data="routeData"
      :buttons-in-row="false"
      :show-page-size="false"
      :has-search="false"
      @on-change="getData"
    />

    <order-detail
      ref="detailRef"
      @shipped="fetchList"
      @mock-triggered="fetchList"
    />
  </div>
</template>

<script>
import XtTablePage from '_c/XtTablePage/index'
import mall, {
  MERCHANT_OPTIONS,
  MERCHANT_LABEL,
  ORDER_STATUS_LABEL,
  ORDER_STATUS_COLOR
} from '@/api/mall'
import OrderDetail from './OrderDetail.vue'
import { formatDateTime } from '@/utils/utils.js'

const buildInitialFilters = () => ({
  order_no: '',
  mobile: '',
  merchant_code: '',
  delivery_type: '',
  date_range: []
})

const TABS = Object.freeze([
  { value: 'all', label: '全部' },
  { value: 'unpaid', label: '待支付' },
  { value: 'paid_pending_verify', label: '待核销 (自提)' },
  { value: 'paid_pending_ship', label: '待发货 (快递)' },
  { value: 'shipped', label: '已发货' },
  { value: 'verified', label: '已核销' },
  { value: 'completed', label: '已完成' },
  { value: 'refunded', label: '已退款' }
])

export default {
  name: 'mall_order_index',
  components: { XtTablePage, OrderDetail },
  data() {
    return {
      total: 0,
      datas: [],
      routeData: { name: 'mall_order_index' },
      pageOpitons: {
        currpage: 1,
        pagesize: 10
      },
      activeTab: 'all',
      filters: buildInitialFilters(),
      merchantOptions: MERCHANT_OPTIONS,
      tabs: TABS
    }
  },
  computed: {
    columns() {
      return [
        {
          title: '订单号',
          key: 'order_no',
          minWidth: 220,
          align: 'left',
          fixed: 'left',
          link: true,
          eventHandler: (row) => this.openDetail(row)
        },
        {
          title: '用户',
          key: 'user_mobile',
          width: 140,
          align: 'center',
          formatter(row) {
            return row.user_mobile || row.user_nickname || '-'
          }
        },
        {
          title: '首个商品',
          key: 'title_summary',
          minWidth: 200,
          align: 'left',
          formatter(row) {
            return row.title_summary || row.first_item_title || '-'
          }
        },
        {
          title: '金额',
          key: 'amount',
          width: 110,
          align: 'right',
          formatter(row) {
            return '¥' + Number(row.amount || 0).toFixed(2)
          }
        },
        {
          title: '商户',
          key: 'merchant_code',
          width: 110,
          align: 'center',
          formatter(row) {
            return MERCHANT_LABEL[row.merchant_code] || row.merchant_code || '-'
          }
        },
        {
          title: '发货方式',
          key: 'delivery_type',
          width: 100,
          align: 'center',
          formatter(row) {
            if (Number(row.delivery_type) === 1) return '自提'
            if (Number(row.delivery_type) === 2) return '快递'
            return '-'
          }
        },
        {
          title: '状态',
          key: 'status',
          width: 110,
          align: 'center',
          formatter(row) {
            const label = ORDER_STATUS_LABEL[row.status] || row.status || '-'
            const color = ORDER_STATUS_COLOR[row.status] || '#909399'
            return `<span style="color:${color};font-weight:500">${label}</span>`
          }
        },
        {
          title: '支付时间',
          key: 'paid_at',
          width: 170,
          align: 'center',
          formatter(row) {
            return row.paid_at ? formatDateTime(row.paid_at) : '-'
          }
        },
        {
          title: '创建时间',
          key: 'created_at',
          width: 170,
          align: 'center',
          formatter(row) {
            return row.created_at ? formatDateTime(row.created_at) : '-'
          }
        },
        {
          title: '操作',
          key: 'handleBtn',
          minWidth: 180,
          align: 'center',
          fixed: 'right',
          render: (h, params) => {
            const row = params.row
            const btns = [
              h(
                'el-button',
                {
                  props: { size: 'mini', type: 'text' },
                  on: { click: () => this.openDetail(row) }
                },
                '详情'
              )
            ]
            if (row.status === 'paid_pending_ship') {
              btns.push(
                h(
                  'el-button',
                  {
                    props: { size: 'mini', type: 'text' },
                    on: { click: () => this.openShip(row) }
                  },
                  '发货'
                )
              )
            }
            if (row.pay_channel === 'mock' && row.status === 'unpaid') {
              btns.push(
                h(
                  'el-button',
                  {
                    props: { size: 'mini', type: 'text' },
                    style: 'color:#E6A23C',
                    on: { click: () => this.triggerMock(row) }
                  },
                  '触发 mock 支付'
                )
              )
            }
            return h('div', btns)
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
      mall.order
        .getList(params)
        .then((res) => {
          this.$store.commit('user/SET_TABLELOADING', false)
          if (res && Number(res.code) === 1) {
            const d = res.data || {}
            this.datas = d.list || d.rows || []
            this.total = d.total != null ? d.total : this.datas.length
          } else {
            this.$message.error((res && res.msg) || '获取订单失败')
          }
        })
        .catch(() => {
          this.$store.commit('user/SET_TABLELOADING', false)
          this.$message.error('网络异常，请稍后重试')
        })
    },
    buildParams() {
      const [beginAt, endAt] = this.filters.date_range || []
      return {
        page: this.pageOpitons.currpage,
        limit: this.pageOpitons.pagesize,
        currpage: this.pageOpitons.currpage,
        pagesize: this.pageOpitons.pagesize,
        status: this.activeTab !== 'all' ? this.activeTab : '',
        order_no: this.filters.order_no || '',
        mobile: this.filters.mobile || '',
        merchant_code: this.filters.merchant_code || '',
        delivery_type: this.filters.delivery_type !== '' ? this.filters.delivery_type : '',
        begin_at: beginAt ? beginAt + ' 00:00:00' : '',
        end_at: endAt ? endAt + ' 23:59:59' : ''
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
    onTabChange() {
      this.pageOpitons.currpage = 1
      this.fetchList()
    },
    openDetail(row) {
      this.$refs.detailRef.open(row.order_no || row)
    },
    openShip(row) {
      this.$refs.detailRef.open(row.order_no || row, { action: 'ship' })
    },
    triggerMock(row) {
      // Closure-race skill: capture BEFORE confirm
      const orderNo = row.order_no
      this.$confirm(
        `触发 mock 支付？订单号 ${orderNo}`,
        '提示',
        {
          confirmButtonText: '触发',
          cancelButtonText: '取消',
          type: 'warning'
        }
      )
        .then(() => {
          mall.order
            .triggerMockPaid({ order_no: orderNo })
            .then((res) => {
              if (res && Number(res.code) === 1) {
                this.$message.success('已触发 mock 支付')
                this.fetchList()
              } else {
                this.$message.error((res && res.msg) || '触发失败')
              }
            })
            .catch(() => this.$message.error('触发失败'))
        })
        .catch(() => {})
    }
  }
}
</script>

<style lang="scss" scoped>
.mall-order {
  padding: 0 14px;
  .title {
    font-size: 16px;
    font-weight: 500;
    color: #303133;
    padding: 14px 0 8px;
  }
  .mall-order__filter {
    margin: 10px 0;
    ::v-deep .el-card__body {
      padding: 14px 18px 2px;
    }
  }
  ::v-deep .el-tabs__header {
    margin-bottom: 10px;
  }
}
</style>
