/**
 * 敲蚌珍珠记录
 */
<template>
  <div class="pearl-record-main">
    <div class="title">珍珠记录</div>
    <xt-table-page
      class="xt_table_page"
      :columns="columns"
      :data="datas"
      :total="total"
      tableTitle="珍珠记录"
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
        <el-input
          v-model="searchOpenid"
          size="mini"
          clearable
          placeholder="OpenID搜索"
          style="width: 200px; margin-right: 8px"
          @clear="handleSearch"
          @keyup.enter.native="handleSearch"
        />
        <el-select
          v-model="searchPearlType"
          size="mini"
          clearable
          placeholder="珍珠类型"
          style="width: 120px; margin-right: 8px"
          @change="handleSearch"
        >
          <el-option label="白珍珠" :value="1" />
          <el-option label="金珍珠" :value="2" />
          <el-option label="黑珍珠" :value="3" />
        </el-select>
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
      routeData: { name: 'activityManage_clockInGame_pearlRecord_index' },
      pageOpitons: {
        page: 1,
        limit: 10
      },
      searchActivityId: '',
      searchOpenid: '',
      searchPearlType: '',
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
          title: '珍珠类型',
          key: 'pearl_type',
          width: 100,
          align: 'center',
          formatter: (row) => {
            const map = {
              1: '<span style="display:inline-block;padding:2px 8px;border-radius:3px;background:#fafafa;color:#595959;font-size:12px;">白珍珠</span>',
              2: '<span style="display:inline-block;padding:2px 8px;border-radius:3px;background:#fffbe6;color:#d4b106;font-size:12px;">金珍珠</span>',
              3: '<span style="display:inline-block;padding:2px 8px;border-radius:3px;background:#f0f0f0;color:#262626;font-size:12px;">黑珍珠</span>'
            }
            return map[row.pearl_type] || row.pearl_type || '-'
          }
        },
        {
          title: '来源',
          key: 'source',
          width: 100,
          align: 'center',
          formatter: (row) => {
            const map = {
              1: '<span style="display:inline-block;padding:2px 8px;border-radius:3px;background:#e6f7ff;color:#1890ff;font-size:12px;">敲蚌</span>',
              2: '<span style="display:inline-block;padding:2px 8px;border-radius:3px;background:#f6ffed;color:#52c41a;font-size:12px;">兑换</span>'
            }
            return map[row.source] || row.source || '-'
          }
        },
        {
          title: '状态',
          key: 'del_flag',
          width: 100,
          align: 'center',
          formatter: (row) => {
            if (row.del_flag === 0 || row.del_flag === '0') {
              return '<span style="display:inline-block;padding:2px 8px;border-radius:3px;background:#f6ffed;color:#52c41a;font-size:12px;">正常</span>'
            } else if (row.del_flag === 1 || row.del_flag === '1') {
              return '<span style="display:inline-block;padding:2px 8px;border-radius:3px;background:#fff1f0;color:#f5222d;font-size:12px;">已消耗</span>'
            }
            return '-'
          }
        },
        {
          title: '时间',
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
      subapi._w.muyuActivity.getActivityList({ page: 1, limit: 100, mode: 2 }).then((res) => {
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
      if (this.searchOpenid) {
        params.openid = this.searchOpenid
      }
      if (this.searchPearlType) {
        params.pearl_type = this.searchPearlType
      }
      subapi._w.muyuActivity.getPearlRecordList(params).then((res) => {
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
.pearl-record-main {
  padding: 0 14px;

  .title {
    padding-top: 10px;
    padding-bottom: 10px;
    font-size: 16px;
    font-weight: 500;
  }
}
</style>
