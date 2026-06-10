/**
  礼品手动发放 - 任务列表
  对称 inboxSend/index.vue，差异：列名（礼品名称替代标题）
 */
<template>
  <div class="gift-send-main">
    <div class="title">礼品手动发放</div>
    <xt-table-page
      ref="tableRef"
      :columns="columns"
      :data="tableData"
      :total="total"
      table-title="发放任务列表"
      :route-data="routeData"
      :buttons-in-row="false"
      @on-change="getData"
    >
      <template slot="tableHeaderRight">
        <el-button size="mini" type="primary" icon="el-icon-plus" @click="goCreate">
          新建发放任务
        </el-button>
      </template>
    </xt-table-page>
  </div>
</template>

<script>
import mrzzapi from '@/api/mrzzapi'
import XtTablePage from '_c/XtTablePage/index'

const STATUS_MAP = { 1: '待处理', 2: '处理中', 3: '已完成', 4: '已失败' }
const STATUS_TAG = { 1: 'info', 2: '', 3: 'success', 4: 'danger' }

export default {
  components: { XtTablePage },
  data() {
    return {
      total: 0,
      tableData: [],
      routeData: { name: 'integralMall_giftSendTask_index' },
      pageOptions: {}
    }
  },
  computed: {
    columns() {
      const vm = this
      return [
        {
          title: '任务名称',
          key: 'task_name',
          minWidth: 160,
          align: 'center',
          searchable: true,
          searchKey: 'keyword',
          render: (h, params) => {
            return h('span', {
              style: { color: '#409EFF', cursor: 'pointer' },
              on: { click: () => vm.goDetail(params.row.id) }
            }, params.row.task_name || '-')
          }
        },
        {
          title: '礼品',
          key: 'gift_name',
          minWidth: 180,
          align: 'center',
          showOverflowTooltip: true
        },
        {
          title: '总人数',
          key: 'total_count',
          width: 90,
          align: 'center'
        },
        {
          title: '成功',
          key: 'success_count',
          width: 80,
          align: 'center',
          render: (h, params) => h('span', { style: { color: '#67C23A' }}, params.row.success_count || 0)
        },
        {
          title: '失败',
          key: 'fail_count',
          width: 80,
          align: 'center',
          render: (h, params) => h('span', { style: { color: '#F56C6C' }}, params.row.fail_count || 0)
        },
        {
          title: '进度',
          key: 'percent',
          width: 140,
          align: 'center',
          render: (h, params) => {
            const row = params.row
            const total = +row.total_count || 0
            const done = (+row.success_count || 0) + (+row.fail_count || 0)
            const pct = total > 0 ? Math.round(done * 100 / total) : 0
            return h('el-progress', {
              props: {
                percentage: pct,
                strokeWidth: 8,
                color: row.fail_count > 0 ? '#E6A23C' : '#67C23A',
                textInside: false
              }
            })
          }
        },
        {
          title: '状态',
          key: 'status',
          width: 100,
          align: 'center',
          searchable: true,
          selectlist: [
            { name: '待处理', value: 1 },
            { name: '处理中', value: 2 },
            { name: '已完成', value: 3 },
            { name: '已失败', value: 4 }
          ],
          render: (h, params) => {
            const row = params.row
            const children = [
              h('el-tag', { props: { type: STATUS_TAG[row.status] || 'info', size: 'mini' }}, STATUS_MAP[row.status] || '-')
            ]
            if (+row.recalled === 1) {
              children.push(h('el-tag', {
                props: { type: 'danger', size: 'mini', effect: 'plain' },
                style: { marginLeft: '4px' }
              }, '已撤回'))
            }
            return h('div', children)
          }
        },
        {
          title: '创建时间',
          key: 'create_at',
          width: 160,
          align: 'center'
        },
        {
          title: '完成时间',
          key: 'finish_at',
          width: 160,
          align: 'center',
          render: (h, params) => h('span', params.row.finish_at || '-')
        },
        {
          title: '操作',
          key: 'actions',
          width: 220,
          align: 'center',
          fixed: 'right',
          render: (h, params) => {
            const row = params.row
            const btns = [
              h('el-button', {
                props: { type: 'text', size: 'mini' },
                on: { click: () => vm.goDetail(row.id) }
              }, '详情')
            ]
            if (+row.recalled === 0 && +row.status !== 1) {
              btns.push(h('el-button', {
                props: { type: 'text', size: 'mini' },
                style: { color: '#F56C6C' },
                on: { click: () => vm.recall(row) }
              }, '撤回'))
            }
            if (+row.fail_count > 0 && +row.recalled === 0 && +row.status === 3) {
              btns.push(h('el-button', {
                props: { type: 'text', size: 'mini' },
                style: { color: '#E6A23C' },
                on: { click: () => vm.retryFailed(row) }
              }, '重发失败'))
            }
            return h('div', btns)
          }
        }
      ]
    }
  },
  methods: {
    getData(val) {
      if (!val) return
      this.pageOptions = { ...val }
      this.fetchList()
    },
    fetchList() {
      this.$store.commit('user/SET_TABLELOADING', true)
      const p = this.pageOptions
      const params = {
        keyword: p.keyword || '',
        status: p.status === undefined ? '' : p.status,
        page: p.currpage || 1,
        pagesize: p.pagesize || 10
      }
      mrzzapi.giftSend.getPageList(params).then((res) => {
        this.$store.commit('user/SET_TABLELOADING', false)
        if (res.code === 1 || res.code === 200) {
          this.tableData = res.data.list || []
          this.total = res.data.total || 0
        } else {
          this.$message.error(res.msg || '获取列表失败')
        }
      }).catch(() => {
        this.$store.commit('user/SET_TABLELOADING', false)
      })
    },
    goCreate() {
      this.$router.push('/integralMall/giftSendTask/create')
    },
    goDetail(id) {
      this.$router.push(`/integralMall/giftSendTask/detail/${id}`)
    },
    recall(row) {
      this.$confirm(
        `确定撤回任务「${row.task_name}」吗？已发放但用户未核销的礼品将被软删除（小程序"我的礼品"将不再显示），已被用户扫码领取的礼品不受影响。`,
        '撤回确认',
        { confirmButtonText: '确定撤回', cancelButtonText: '取消', type: 'warning' }
      ).then(() => {
        mrzzapi.giftSend.recall({ id: row.id }).then((res) => {
          if (res.code === 1 || res.code === 200) {
            const recalled = res.data.recall_count || 0
            const skipped = res.data.skipped_consumed_count || 0
            let msg = `撤回成功，软删 ${recalled} 条`
            if (skipped > 0) msg += `；另有 ${skipped} 份已被用户领取，未撤回`
            this.$message.success(msg)
            this.fetchList()
          } else {
            this.$message.error(res.msg || '撤回失败')
          }
        })
      }).catch(() => {})
    },
    retryFailed(row) {
      this.$confirm(`确定重发任务「${row.task_name}」的 ${row.fail_count} 条失败记录吗？`, '提示', {
        confirmButtonText: '确定', cancelButtonText: '取消', type: 'warning'
      }).then(() => {
        mrzzapi.giftSend.retryFailed({ id: row.id }).then((res) => {
          if (res.code === 1 || res.code === 200) {
            this.$message.success('已重新加入队列')
            this.fetchList()
          } else {
            this.$message.error(res.msg || '重发失败')
          }
        })
      }).catch(() => {})
    }
  }
}
</script>

<style lang="scss" scoped>
.gift-send-main {
  padding: 0 14px;
  .title {
    font-size: 18px;
    font-weight: bold;
    margin: 10px 0;
  }
}
</style>
