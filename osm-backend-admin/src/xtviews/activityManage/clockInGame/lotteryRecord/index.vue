/**
 * 敲蚌抽奖记录
 */
<template>
  <div class="lottery-record-main">
    <div class="title">抽奖记录</div>
    <xt-table-page
      class="xt_table_page"
      :columns="columns"
      :data="datas"
      :total="total"
      tableTitle="抽奖记录"
      :route-data="routeData"
      :buttons-in-row="false"
      :showPageSize="false"
      @on-change="getData"
    >
      <template slot="tableHeaderRight">
        <el-select
          v-model="searchActivityId"
          size="mini"
          filterable
          clearable
          placeholder="选择活动"
          style="width: 220px; margin-right: 8px"
          @change="handleSearch"
        >
          <el-option v-for="item in activityOptions" :key="item.id" :label="item.title" :value="item.id" />
        </el-select>
        <el-date-picker
          v-model="searchDateRange"
          type="daterange"
          size="mini"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          value-format="yyyy-MM-dd"
          style="width: 280px; margin-right: 8px"
          @change="handleSearch"
        />
      </template>
    </xt-table-page>
  </div>
</template>

<script>
import subapi from '@/api/subapi'
import XtTablePage from '_c/XtTablePage/index'

export default {
  components: { XtTablePage },
  data() {
    return {
      total: 0,
      datas: [],
      routeData: { name: 'activityManage_clockInGame_lotteryRecord_index' },
      pageOpitons: {
        page: 1,
        limit: 10
      },
      searchActivityId: '',
      searchDateRange: [],
      activityOptions: []
    }
  },
  computed: {
    columns() {
      return [
        {
          title: 'OpenID',
          key: 'openid',
          minWidth: 220,
          align: 'center'
        },
        {
          title: '中奖等级',
          key: 'prize_level',
          width: 100,
          align: 'center',
          formatter: (row) => {
            const map = {
              1: '<span style="display:inline-block;padding:2px 8px;border-radius:3px;background:#fff1f0;color:#f5222d;font-size:12px;">一等奖</span>',
              2: '<span style="display:inline-block;padding:2px 8px;border-radius:3px;background:#fff7e6;color:#fa8c16;font-size:12px;">二等奖</span>',
              3: '<span style="display:inline-block;padding:2px 8px;border-radius:3px;background:#e6f7ff;color:#1890ff;font-size:12px;">三等奖</span>',
              4: '<span style="display:inline-block;padding:2px 8px;border-radius:3px;background:#fafafa;color:#999;font-size:12px;">参与奖</span>'
            }
            return map[row.prize_level] || '-'
          }
        },
        {
          title: '奖品名称',
          key: 'prize_name',
          minWidth: 180,
          align: 'center'
        },
        {
          title: '关联礼品ID',
          key: 'gift_id',
          minWidth: 150,
          align: 'center',
          formatter: (row) => {
            return row.gift_id || '-'
          }
        },
        {
          title: '抽奖时间',
          key: 'create_at',
          width: 170,
          align: 'center'
        }
      ]
    }
  },
  created() {
    this.loadActivityOptions()
  },
  methods: {
    loadActivityOptions() {
      subapi._w.muyuActivity.getActivityList({ page: 1, limit: 100 }).then((res) => {
        if (res.code === 1) {
          this.activityOptions = (res.data.list || []).map(a => ({ id: a.id, title: a.title }))
        }
      })
    },
    getDatas() {
      if (!this.searchActivityId) {
        this.$message.warning('请先选择活动')
        return
      }
      this.$store.commit('user/SET_TABLELOADING', true)
      const params = {
        activityId: this.searchActivityId,
        page: this.pageOpitons.page || this.pageOpitons.currpage || 1,
        limit: this.pageOpitons.limit || this.pageOpitons.pagesize || 10
      }
      subapi._w.muyuActivity.getLotteryRecordList(params).then((res) => {
        this.$store.commit('user/SET_TABLELOADING', false)
        if (res.code === 1) {
          this.datas = res.data.list || []
          this.total = res.data.total || 0
        } else {
          this.$message.error(res.msg || '获取记录失败')
        }
      }).catch(() => {
        this.$store.commit('user/SET_TABLELOADING', false)
      })
    },
    getData(val) {
      if (val) {
        this.pageOpitons.page = val.currpage || val.page
        this.pageOpitons.limit = val.pagesize || val.limit
        this.getDatas()
      }
    },
    handleSearch() {
      this.pageOpitons.page = 1
      this.pageOpitons.currpage = 1
      if (this.searchActivityId) {
        this.getDatas()
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.lottery-record-main {
  padding: 0 14px;

  .title {
    padding-top: 10px;
    padding-bottom: 10px;
    font-size: 16px;
    font-weight: 500;
  }
}
</style>
