/**
 * 活动管理
 */
<template>
  <div class="activity-list-main">
    <div class="title">活动管理</div>
    <xt-table-page
      class="xt_table_page"
      :columns="columns"
      :data="datas"
      :total="total"
      tableTitle="活动管理"
      :route-data="routeData"
      :buttons-in-row="false"
      :showPageSize="false"
      @on-change="getData"
    >
      <template slot="tableHeaderRight">
        <el-select
          v-model="searchMode"
          size="mini"
          clearable
          placeholder="活动模式"
          style="width: 120px; margin-right: 8px"
          @change="handleSearch"
        >
          <el-option label="集卡模式" :value="1" />
          <el-option label="珍珠模式" :value="2" />
        </el-select>
        <el-select
          v-model="searchStatus"
          size="mini"
          clearable
          placeholder="活动状态"
          style="width: 120px; margin-right: 8px"
          @change="handleSearch"
        >
          <el-option label="草稿" :value="0" />
          <el-option label="进行中" :value="2" />
          <el-option label="已结束" :value="3" />
        </el-select>
        <el-button size="mini" type="primary" icon="el-icon-circle-plus" @click="addActivity">新增活动</el-button>
      </template>
    </xt-table-page>
  </div>
</template>

<script>
import subapi from '@/api/subapi'
import XtTablePage from '_c/XtTablePage/index'
import { formatDateTime } from '@/utils/utils.js'

export default {
  components: { XtTablePage },
  data() {
    return {
      total: 0,
      datas: [],
      routeData: { name: 'activityManage_clockInGame_activityList' },
      pageOpitons: {
        page: 1,
        limit: 10
      },
      searchMode: '',
      searchStatus: ''
    }
  },
  computed: {
    columns() {
      return [
        {
          title: '活动名称',
          key: 'title',
          minWidth: 200,
          align: 'center',
          link: true,
          eventHandler: (e) => {
            this.$router.push({
              path: '/activityManage/clockInGame/activityForm',
              query: { id: e.id, readonly: 1 }
            })
          }
        },
        {
          title: '活动模式',
          key: 'mode',
          width: 120,
          align: 'center',
          formatter: (row) => {
            if (row.mode === 1) {
              return '<span style="display:inline-block;padding:2px 8px;border-radius:3px;background:#e6f7ff;color:#1890ff;font-size:12px;">集卡模式</span>'
            } else if (row.mode === 2) {
              return '<span style="display:inline-block;padding:2px 8px;border-radius:3px;background:#fff7e6;color:#fa8c16;font-size:12px;">珍珠模式</span>'
            }
            return '-'
          }
        },
        {
          title: '状态',
          key: 'status',
          width: 100,
          align: 'center',
          formatter: (row) => {
            const map = {
              0: '<span style="display:inline-block;padding:2px 8px;border-radius:3px;background:#fafafa;color:#999;font-size:12px;">草稿</span>',
              2: '<span style="display:inline-block;padding:2px 8px;border-radius:3px;background:#f6ffed;color:#52c41a;font-size:12px;">进行中</span>',
              3: '<span style="display:inline-block;padding:2px 8px;border-radius:3px;background:#fff1f0;color:#f5222d;font-size:12px;">已结束</span>'
            }
            return map[row.status] || '-'
          }
        },
        {
          title: '参与人数',
          key: 'participant_count',
          width: 100,
          align: 'center',
          formatter: (row) => {
            const count = row.participant_count || 0
            return '<span style="font-weight:500;color:#409EFF">' + count.toLocaleString() + '</span>'
          }
        },
        {
          title: '开始时间',
          key: 'start_time',
          width: 170,
          align: 'center'
        },
        {
          title: '结束时间',
          key: 'end_time',
          width: 170,
          align: 'center'
        },
        {
          title: '创建时间',
          key: 'create_at',
          width: 170,
          align: 'center'
        },
        {
          title: '操作',
          key: 'handleBtn',
          minWidth: 400,
          align: 'center',
          fixed: 'right',
          render: (h, params) => {
            const row = params.row
            const btns = []

            // 编辑
            btns.push(h('el-button', {
              props: { size: 'mini', type: 'primary', icon: 'el-icon-edit', plain: true, round: true },
              on: { click: () => this.editActivity(row.id) }
            }, '编辑'))

            // 启用/停用
            if (row.status === 0 || row.status === 3) {
              btns.push(h('el-button', {
                props: { size: 'mini', type: 'success', icon: 'el-icon-video-play', plain: true, round: true },
                on: { click: () => this.toggleStatus(row.id, 2) }
              }, '启用'))
            } else if (row.status === 2) {
              btns.push(h('el-button', {
                props: { size: 'mini', type: 'warning', icon: 'el-icon-video-pause', plain: true, round: true },
                on: { click: () => this.toggleStatus(row.id, 3) }
              }, '停用'))
            }

            // 统计
            btns.push(h('el-button', {
              props: { size: 'mini', type: 'info', icon: 'el-icon-data-analysis', plain: true, round: true },
              on: { click: () => this.goStatistics(row.id) }
            }, '统计'))

            // 删除
            btns.push(h('el-button', {
              props: { size: 'mini', type: 'danger', icon: 'el-icon-delete', plain: true, round: true },
              on: { click: () => this.delActivity(row.id) }
            }, '删除'))

            return h('div', btns)
          }
        }
      ]
    }
  },
  created() {},
  methods: {
    getDatas() {
      this.$store.commit('user/SET_TABLELOADING', true)
      const params = {
        page: this.pageOpitons.page || this.pageOpitons.currpage || 1,
        limit: this.pageOpitons.limit || this.pageOpitons.pagesize || 10
      }
      if (this.searchMode !== '' && this.searchMode !== null) {
        params.mode = this.searchMode
      }
      if (this.searchStatus !== '' && this.searchStatus !== null) {
        params.status = this.searchStatus
      }
      subapi._w.muyuActivity.getActivityList(params).then((res) => {
        this.$store.commit('user/SET_TABLELOADING', false)
        if (res.code === 1) {
          this.datas = res.data.list || []
          this.total = res.data.total || 0
        } else {
          this.$message.error(res.msg || '获取列表失败')
        }
      }).catch(() => {
        this.$store.commit('user/SET_TABLELOADING', false)
      })
    },
    getData(val) {
      if (val) {
        this.pageOpitons.page = val.page || val.currpage || 1
        this.pageOpitons.limit = val.limit || val.pagesize || 10
        this.getDatas()
      }
    },
    handleSearch() {
      this.pageOpitons.page = 1
      this.pageOpitons.currpage = 1
      this.getDatas()
    },
    addActivity() {
      this.$router.push({ path: '/activityManage/clockInGame/activityForm' })
    },
    editActivity(id) {
      this.$router.push({
        path: '/activityManage/clockInGame/activityForm',
        query: { id }
      })
    },
    goStatistics(id) {
      this.$router.push({
        path: '/activityManage/clockInGame/statistics/index',
        query: { activityId: id }
      })
    },
    toggleStatus(id, status) {
      const label = status === 2 ? '启用' : '停用'
      const msg = status === 3
        ? '停用后，正在参与的用户将无法继续操作。确定要停用吗？'
        : `确定${label}该活动？`
      this.$confirm(msg, '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        subapi._w.muyuActivity.updateActivityStatus({
          id,
          status,
          update_by: 'admin'
        }).then((res) => {
          if (res.code === 1) {
            this.$message.success(`${label}成功`)
            this.getDatas()
          } else {
            this.$message.error(res.msg || `${label}失败`)
          }
        }).catch(() => { this.$message.error('操作失败，请重试') })
      }).catch(() => {})
    },
    delActivity(id) {
      this.$confirm('确定删除该活动？删除后不可恢复', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        subapi._w.muyuActivity.deleteActivity({ id }).then((res) => {
          if (res.code === 1) {
            this.$message.success('删除成功')
            this.getDatas()
          } else {
            this.$message.error(res.msg || '删除失败')
          }
        }).catch(() => { this.$message.error('操作失败，请重试') })
      }).catch(() => {})
    },
    formatDateTime
  }
}
</script>

<style lang="scss" scoped>
.activity-list-main {
  padding: 0 14px;

  .title {
    padding-top: 10px;
    padding-bottom: 10px;
    font-size: 16px;
    font-weight: 500;
  }
}
</style>
