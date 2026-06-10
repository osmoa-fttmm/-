<!-- refs ISSUE-167 转盘活动列表 -->
<template>
  <div class="userTag_main">
    <div class="title">{{title}}</div>
    <xt-table-page class="xt_table_page" :columns="columns" :data="datas" :total="total" :tableTitle="title + '列表'"
      :route-data="routeData" :buttons-in-row="false" :showPageSize="false" @on-change="getData">
      <template slot="tableHeaderRight">
        <el-button size="mini" type="primary" icon="el-icon-circle-plus" @click="isAdd = true">新增</el-button>
      </template>
    </xt-table-page>
    <el-dialog :visible.sync="isAdd" width="68%" custom-class="dialog-box" top="8vh" center :close-on-click-modal="false" :close-on-press-escape="false">
      <template slot="title">
        <div class="fixed-header"><span>新增转盘活动</span></div>
      </template>
      <div class="dialog-body-wrap">
        <Add v-if="isAdd" @closeForm="choseAdd()" />
      </div>
    </el-dialog>
    <el-dialog :visible.sync="isEdit" width="68%" custom-class="dialog-box" top="8vh" center :close-on-click-modal="false" :close-on-press-escape="false">
      <template slot="title">
        <div class="fixed-header"><span>详情/编辑</span></div>
      </template>
      <div class="dialog-body-wrap">
        <Edit v-if="isEdit" :actParams="actParams" @closeForm="choseEdit()" />
      </div>
    </el-dialog>
  </div>
</template>

<script>
import mrzzapi from '@/api/mrzzapi'
import XtTablePage from '_c/XtTablePage/index'
import Add from './add.vue'
import Edit from './edit.vue'

export default {
  components: { XtTablePage, Add, Edit },
  data() {
    return {
      routeData: { name: 'activityManage_lotteryAct_activity_index' },
      title: '转盘抽奖活动',
      total: 0,
      datas: [],
      pageOpitons: { currpage: 1, pagesize: 10 },
      isAdd: false,
      isEdit: false,
      actParams: { id: '' }
    }
  },
  computed: {
    columns() {
      return [
        {
          title: '活动名称', key: 'name', minWidth: 180, align: 'center', link: true, fixed: 'left', searchable: true,
          eventHandler: (e) => { this.isEdit = true; this.actParams = { id: e.id } }
        },
        {
          title: '奖品种类数', key: 'prize_count', width: 100, align: 'center',
          formatter: (row) => `<span>${row.prize_count || 0} 种</span>`
        },
        {
          title: '格位利用', key: 'prize_slot_used', width: 100, align: 'center',
          formatter: (row) => `<span>${row.prize_slot_used || 0} / 8</span>`
        },
        {
          title: '进行状态', key: 'ac_status', width: 90, align: 'center',
          selectlist: [
            { name: '未开始', value: 'unStart' },
            { name: '进行中', value: 'start' },
            { name: '已结束', value: 'end' }
          ],
          formatter: (row) => {
            const cls = row.ac_status === 'start' ? 'el-tag--success' : row.ac_status === 'unStart' ? 'el-tag--warning' : 'el-tag--info'
            const txt = row.ac_status === 'start' ? '进行中' : row.ac_status === 'unStart' ? '未开始' : '已结束'
            return `<span class="el-tag el-tag--medium ${cls}">${txt}</span>`
          }
        },
        {
          title: '上下线', key: 'status', width: 80, align: 'center', searchable: true,
          selectlist: [
            { name: '上线', value: 'online' },
            { name: '下线', value: 'offline' }
          ],
          formatter: (row) => {
            const cls = row.status === 'online' ? 'el-tag--success' : 'el-tag--info'
            const txt = row.status === 'online' ? '上线' : '下线'
            return `<span class="el-tag el-tag--medium ${cls}">${txt}</span>`
          }
        },
        {
          title: '参与人群', key: 'allow_ba', width: 100, align: 'center',
          formatter: (row) => {
            const isAllow = Number(row.allow_ba) === 1
            const cls = isAllow ? 'el-tag--warning' : 'el-tag--primary'
            const txt = isAllow ? '所有用户' : '仅限粉丝'
            return `<span class="el-tag el-tag--medium ${cls}">${txt}</span>`
          }
        },
        {
          title: '可抽次数', key: 'max_lottery_per_user', width: 90, align: 'center',
          formatter: (row) => `<span>${Number(row.max_lottery_per_user) || 1} 次/人</span>`
        },
        {
          title: '小程序页面路径', key: 'mp_path', minWidth: 260, align: 'left',
          formatter: (row) => {
            const path = `/saleAct/pages/bhsl/index?activity_id=${row.id}`
            return `<div style="line-height:1.5;font-size:12px;word-break:break-all">
              <div style="color:#303133;font-family:Consolas,monospace">${path}</div>
              <div style="color:#909399;font-size:11px">复制后用于分享/海报/二维码生成</div>
            </div>`
          }
        },
        {
          title: '开始 ~ 结束', key: 'createAt', minWidth: 220, align: 'center', searchable: true, searchtype: 'daterange',
          formatter: (row) => `<span>${row.start_at} ~ ${row.end_at}</span>`
        },
        {
          title: '操作', key: 'handleBtn', minWidth: 200, align: 'center', fixed: 'right',
          render: (h, params) => {
            const btns = []
            if (params.row.status === 'online') {
              btns.push(h('el-button', { props: { size: 'mini', type: 'info', icon: 'el-icon-open', plain: true, round: true }, on: { click: () => this.updateStatus(params.row.id, 'offline') } }, '下线'))
            } else {
              btns.push(h('el-button', { props: { size: 'mini', type: 'danger', icon: 'el-icon-open', plain: true, round: true }, on: { click: () => this.updateStatus(params.row.id, 'online') } }, '上线'))
            }
            btns.push(h('el-button', { props: { size: 'mini', type: 'danger', icon: 'el-icon-delete', plain: true, round: true }, on: { click: () => this.del(params.row.id) } }, '删除'))
            return h('div', btns)
          }
        }
      ]
    }
  },
  methods: {
    getDatas() {
      this.$store.commit('user/SET_TABLELOADING', true)
      mrzzapi._z.lotteryAct.getPageRecord(this.pageOpitons).then((res) => {
        this.$store.commit('user/SET_TABLELOADING', false)
        if (res.err === 0) {
          this.datas = res.data.list
          this.total = res.data.total
        }
      })
    },
    getData(val) {
      if (val) { this.pageOpitons = val; this.getDatas() }
    },
    del(id) {
      this.$confirm('确认删除该活动？', '提示', { confirmButtonText: '确定', cancelButtonText: '取消', type: 'warning' })
        .then(() => {
          mrzzapi._z.lotteryAct.deleteRecord({ id }).then((res) => {
            if (res.err === 0) { this.$message.success(res.msg || '删除成功'); this.getDatas() }
            else this.$message.error(res.msg || '删除失败')
          })
        }).catch(() => { })
    },
    updateStatus(id, status) {
      const api = status === 'online' ? mrzzapi._z.lotteryAct.onlineRecord : mrzzapi._z.lotteryAct.offlineRecord
      api({ id }).then((res) => {
        if (res.err === 0) { this.$message.success(res.msg || '操作成功'); this.getDatas() }
        else this.$message.error(res.msg || '操作失败')
      })
    },
    choseAdd() { this.isAdd = false; this.getDatas() },
    choseEdit() { this.isEdit = false; this.actParams = { id: '' }; this.getDatas() }
  }
}
</script>

<style lang="scss" scoped>
.userTag_main {
  padding: 0 14px;
  .title { font-weight: 600; font-size: 24px; color: #409EFF; letter-spacing: 4px; }
  ::v-deep .dialog-box {
    display: flex;
    flex-direction: column;
    max-height: 84vh;
    margin-bottom: 0;
    &::-webkit-scrollbar { display: none; }
    .el-dialog__header { flex-shrink: 0; }
    .el-dialog__body { flex: 1; min-height: 0; overflow: hidden; padding: 0 !important; display: flex; flex-direction: column; }
    .dialog-body-wrap { flex: 1; min-height: 0; display: flex; flex-direction: column; overflow: hidden; }
  }
}
</style>
