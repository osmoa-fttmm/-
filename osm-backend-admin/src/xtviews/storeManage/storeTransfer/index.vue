/**
  门店转移 - 列表页
 */
<template>
  <div class="todoList_main">
    <div class="title">门店转移</div>
    <xt-table-page
      ref="tableRef"
      :columns="columns"
      :data="tableData"
      :total="total"
      table-title="转移任务列表"
      :route-data="routeData"
      :buttons-in-row="false"
      @on-change="getData"
    >
      <template slot="tableHeaderRight">
        <el-button size="mini" type="primary" icon="el-icon-plus" @click="goCreate">
          创建转移任务
        </el-button>
      </template>
    </xt-table-page>
  </div>
</template>

<script>
import mrzzapi from '@/api/mrzzapi'
import XtTablePage from '_c/XtTablePage/index'

const TRANSFER_MODE_MAP = { 1: '小程序门店转移', 2: 'POS门店转移', 3: '双转移' }
const TRANSFER_MODE_TAG = { 1: '', 2: 'warning', 3: 'purple' }
const STATUS_MAP = { 0: '待执行', 1: '执行中', 2: '已完成', 3: '部分失败' }
const STATUS_TAG = { 0: 'info', 1: '', 2: 'success', 3: 'danger' }

export default {
  components: { XtTablePage },
  data() {
    return {
      total: 0,
      tableData: [],
      routeData: { name: 'storeManage_storeTransfer_index' },
      pageOptions: {}
    }
  },
  computed: {
    columns() {
      const vm = this
      return [
        {
          title: '任务ID',
          key: 'id',
          width: 80,
          align: 'center'
        },
        {
          title: '任务名称',
          key: 'task_name',
          minWidth: 160,
          align: 'center',
          searchable: true,
          formatter(row) {
            return `<span style="color:#409EFF;cursor:pointer" class="task-name-link">${row.task_name || '-'}</span>`
          },
          render: (h, params) => {
            return h('span', {
              style: { color: '#409EFF', cursor: 'pointer' },
              on: {
                click: () => { vm.goDetail(params.row.id) }
              }
            }, params.row.task_name || '-')
          }
        },
        {
          title: '转移模式',
          key: 'transfer_mode',
          width: 140,
          align: 'center',
          searchable: true,
          selectlist: [
            { name: '全部', value: '' },
            { name: '小程序门店转移', value: 1 },
            { name: 'POS门店转移', value: 2 },
            { name: '双转移', value: 3 }
          ],
          render: (h, params) => {
            const mode = params.row.transfer_mode
            const tagType = TRANSFER_MODE_TAG[mode] || 'info'
            const attrs = tagType === 'purple'
              ? { style: { backgroundColor: '#722ed1', borderColor: '#722ed1', color: '#fff' }, props: { size: 'mini' } }
              : { props: { type: tagType, size: 'mini' } }
            return h('el-tag', attrs, TRANSFER_MODE_MAP[mode] || '-')
          }
        },
        {
          title: '目标门店',
          key: 'target_store_name',
          minWidth: 150,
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
          formatter(row) {
            const val = row.success_count || 0
            return `<span style="color:#67C23A">${val}</span>`
          }
        },
        {
          title: '失败',
          key: 'fail_count',
          width: 80,
          align: 'center',
          formatter(row) {
            const val = row.fail_count || 0
            return `<span style="color:#F56C6C">${val}</span>`
          }
        },
        {
          title: '状态',
          key: 'status',
          width: 100,
          align: 'center',
          searchable: true,
          selectlist: [
            { name: '全部', value: '' },
            { name: '待执行', value: 0 },
            { name: '执行中', value: 1 },
            { name: '已完成', value: 2 },
            { name: '部分失败', value: 3 }
          ],
          render: (h, params) => {
            const s = params.row.status
            return h('el-tag', { props: { type: STATUS_TAG[s] || 'info', size: 'mini' } }, STATUS_MAP[s] || '-')
          }
        },
        {
          title: '操作人',
          key: 'operator_name',
          width: 100,
          align: 'center'
        },
        {
          title: '创建时间',
          key: 'create_time',
          width: 160,
          align: 'center',
          searchable: true,
          searchtype: 'daterange',
          searchKey: 'create_time'
        },
        {
          title: '操作',
          key: 'actions',
          width: 180,
          align: 'center',
          fixed: 'right',
          render: (h, params) => {
            const btns = [
              h('el-button', {
                props: { type: 'text', size: 'mini' },
                on: { click: () => vm.goDetail(params.row.id) }
              }, '查看详情')
            ]
            if (params.row.status === 3) {
              btns.push(h('el-button', {
                props: { type: 'text', size: 'mini' },
                style: { color: '#F56C6C' },
                on: { click: () => vm.retryFailed(params.row) }
              }, '重试失败'))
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
      const params = {
        ...this.pageOptions,
        page: this.pageOptions.currpage || 1,
        page_size: this.pageOptions.pagesize || 20
      }
      mrzzapi.storeTransfer.list(params).then(res => {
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
      this.$router.push('/storeManage/storeTransfer/create')
    },
    goDetail(id) {
      this.$router.push(`/storeManage/storeTransfer/detail/${id}`)
    },
    retryFailed(row) {
      if (row.status !== 3) return
      this.$confirm('确定要重试该任务的失败记录吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        mrzzapi.storeTransfer.retryFailed({ task_id: row.id }).then(res => {
          if (res.code === 1 || res.code === 200) {
            this.$message.success('已重新提交执行')
            this.fetchList()
          } else {
            this.$message.error(res.msg || '重试失败')
          }
        })
      }).catch(() => {})
    }
  }
}
</script>

<style lang="scss" scoped>
.todoList_main {
  padding: 20px;

  .title {
    font-size: 20px;
    font-weight: bold;
    margin-bottom: 16px;
  }
}
</style>
