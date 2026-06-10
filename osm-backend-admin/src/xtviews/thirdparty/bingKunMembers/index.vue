<template>
  <div class="userManage_main">
    <div class="title">会员管理</div>
    <el-card class="filter-card" shadow="never" :body-style="{ padding: '15px 20px' }">
      <div class="filter-row">
        <div class="filter-item">
          <span class="filter-label">会员等级：</span>
          <el-select v-model="pageOpitons.offline_level_name" clearable size="mini" placeholder="全部等级" style="width: 160px">
            <el-option v-for="item in levelOptions" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </div>
        <div class="filter-item">
          <span class="filter-label">积分区间：</span>
          <el-input-number v-model="pageOpitons.point_min" :min="0" size="mini" placeholder="最小" style="width: 120px" controls-position="right" />
          <span style="margin: 0 5px; color: #909399">~</span>
          <el-input-number v-model="pageOpitons.point_max" size="mini" placeholder="最大" style="width: 120px" controls-position="right" />
        </div>
        <div class="filter-item" style="margin-left: auto">
          <el-button type="primary" size="mini" @click="onFilterSearch">查询</el-button>
          <el-button size="mini" @click="onFilterReset">重置</el-button>
        </div>
      </div>
    </el-card>
    <xt-table-page
      ref="tableRef"
      class="xt_table_page"
      :columns="columns"
      :data="datas"
      :total="total"
      tableTitle="会员列表"
      :route-data="routeData"
      :buttons-in-row="false"
      :showPageSize="false"
      @on-change="getData"
    >
      <template slot="tableHeaderRight">
        <el-button size="mini" type="primary" @click="onExport">导出会员列表</el-button>
      </template>
    </xt-table-page>
    <el-drawer title="会员详情" :visible.sync="drawerVisible" size="450px" :before-close="() => drawerVisible = false">
      <div v-loading="drawerLoading" style="padding: 0 20px 20px">
        <template v-if="memberProfile">
          <h4 style="margin: 0 0 10px; color: #303133">基本信息</h4>
          <el-descriptions :column="1" size="small" border>
            <el-descriptions-item label="会员号">{{ memberProfile.basicInfo.memberCode }}</el-descriptions-item>
            <el-descriptions-item label="姓名">{{ memberProfile.basicInfo.name || '-' }}</el-descriptions-item>
            <el-descriptions-item label="手机号">{{ memberProfile.basicInfo.phone }}</el-descriptions-item>
            <el-descriptions-item label="等级">{{ memberProfile.basicInfo.levelName }}</el-descriptions-item>
            <el-descriptions-item label="门店">{{ memberProfile.basicInfo.storeName }}</el-descriptions-item>
            <el-descriptions-item label="加入时间">{{ memberProfile.basicInfo.joinDate }}</el-descriptions-item>
            <el-descriptions-item label="当前积分">{{ memberProfile.basicInfo.currentPoint }}</el-descriptions-item>
            <el-descriptions-item label="累计消费">{{ Number(memberProfile.basicInfo.totalSaleAmount || 0).toFixed(2) }}</el-descriptions-item>
            <el-descriptions-item label="最近消费">{{ memberProfile.basicInfo.lastShopTime || '-' }}</el-descriptions-item>
          </el-descriptions>
          <h4 style="margin: 15px 0 10px; color: #303133">最近消费记录</h4>
          <el-table :data="memberProfile.recentPurchases" size="mini" border style="width: 100%">
            <el-table-column prop="docDate" label="时间" width="140" />
            <el-table-column prop="counterName" label="门店" min-width="120" show-overflow-tooltip />
            <el-table-column prop="productName" label="商品" min-width="120" show-overflow-tooltip />
            <el-table-column prop="amount" label="金额" width="80" align="right">
              <template slot-scope="scope">{{ Number(scope.row.amount).toFixed(2) }}</template>
            </el-table-column>
          </el-table>
          <h4 style="margin: 15px 0 10px; color: #303133">优惠券统计</h4>
          <el-row :gutter="10">
            <el-col :span="8">
              <div class="stat-item"><div class="stat-value">{{ memberProfile.couponStats.available }}</div><div class="stat-label">可用</div></div>
            </el-col>
            <el-col :span="8">
              <div class="stat-item"><div class="stat-value">{{ memberProfile.couponStats.used }}</div><div class="stat-label">已用</div></div>
            </el-col>
            <el-col :span="8">
              <div class="stat-item"><div class="stat-value">{{ memberProfile.couponStats.expired }}</div><div class="stat-label">已过期</div></div>
            </el-col>
          </el-row>
        </template>
      </div>
    </el-drawer>
    <!-- 修改门店弹窗 -->
    <el-dialog title="修改 POS 绑定门店" :visible.sync="storeDialogVisible" width="500px" :close-on-click-modal="false">
      <div style="margin-bottom: 10px; color: #909399; font-size: 13px">
        会员号：{{ changeStoreMember.memberCode }} | 当前门店：{{ changeStoreMember.offlineStoreName || '无' }}
      </div>
      <el-select
        v-model="selectedCounterCode"
        filterable
        remote
        :remote-method="searchStores"
        :loading="storeSearchLoading"
        placeholder="搜索门店名称"
        style="width: 100%"
        size="small"
      >
        <el-option
          v-for="item in storeOptions"
          :key="item.counter_code"
          :label="item.name + ' (' + item.counter_code + ')'"
          :value="item.counter_code"
        />
      </el-select>
      <div slot="footer">
        <el-button size="small" @click="storeDialogVisible = false">取消</el-button>
        <el-button size="small" type="primary" :loading="changeStoreLoading" @click="confirmChangeStore">确认修改</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import mrzzapi from '@/api/mrzzapi'
import { mrzzExportData } from '@/utils/utils'
import XtTablePage from '_c/XtTablePage/index'
import {
  formatDateTime,
  openPage,
  filterForm,
} from '@/utils/utils.js'
export default {
  components: { XtTablePage },
  data() {
    return {
      total: 0,
      datas: [],
      selectLoading: false,
      routeData: { name: 'thirdparty_bingKunMembers_index' },
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
      },
      btnLoading: false,
      levelOptions: [],
      drawerVisible: false,
      drawerLoading: false,
      memberProfile: null,
      // 修改门店
      storeDialogVisible: false,
      changeStoreMember: {},
      selectedCounterCode: '',
      storeOptions: [],
      storeSearchLoading: false,
      changeStoreLoading: false,
    }
  },
  computed: {
    columns() {
      let arr = [
        {
          title: '手机号',
          key: 'phone',
          width: 110,
          align: 'center',
          searchable: true,
          formatter: function(row) {
            return row.phone ? row.phone : '暂无'
          },
        },
        {
          title: '所属线下门店',
          key: 'offlineStoreName',
          width: 160,
          align: 'center',
          searchable: true,
        },
        {
          title: '所属线下门店ID',
          key: 'offlineStoreId',
          width: 160,
          align: 'center',
          searchable: true,
        },
        {
          title: '会员号',
          key: 'memberCode',
          width: 120,
          align: 'center',
          searchable: true,
        },
        {
          title: '线下积分',
          key: 'offlineCurrentPoint',
          width: 120,
          align: 'center',
        },
        {
          title: '线下当前等级',
          key: 'offlineLevelName',
          width: 120,
          align: 'center',
        },
        {
          title: '线下加入时间',
          key: 'offlineJoinDate',
          width: 160,
          align: 'center',
          formatter: function(row) {
            return formatDateTime(row.offlineJoinDate)
          },
        },
        {
          title: '中台昵称',
          key: 'nickName',
          align: 'center',
          minWidth: 150,
          searchable: true,
        },
        {
          title: 'openid',
          key: 'openid',
          width: 140,
          align: 'center',
          searchable: true,
        },
        {
          title: '所属中台门店',
          key: 'csStore',
          width: 120,
          align: 'center',
          searchable: true,
        },
        {
          title: '所属中台门店ID',
          key: 'relationId',
          width: 120,
          align: 'center',
          searchable: true,
        },
        {
          title: '珍珠币',
          key: 'integral',
          width: 120,
          align: 'center',
        },
        {
          title: '中台加入时间',
          key: 'createAt',
          width: 160,
          align: 'center',
          formatter: function(row) {
            return formatDateTime(row.createAt)
          },
        },
        {
          title: '数据更新时间',
          key: 'currentTime',
          width: 160,
          align: 'center',
          formatter: function(row) {
            return formatDateTime(row.currentTime)
          },
        },
        {
          title: '操作',
          key: 'handleBtn',
          width: 240,
          align: 'center',
          render: (h, params) => {
            let btns = []
            let btnProfile = h(
              'el-button',
              {
                props: { size: 'mini', type: 'text' },
                on: {
                  click: () => {
                    this.showMemberProfile(params.row.memberCode)
                  }
                }
              },
              '详情'
            )
            let btn1 = h(
              'el-button',
              {
                props: { size: 'mini', type: 'text' },
                on: {
                  click: () => {
                    let obj = {
                      openid: params.row.openid,
                      memberCode: params.row.memberCode,
                    }
                    openPage(
                      this,
                      'thirdparty_bingKunMembers_integral',
                      null,
                      obj
                    )
                  },
                },
              },
              '积分明细'
            )
            let btn2 = h(
              'el-button',
              {
                props: { size: 'mini', type: 'text' },
                on: {
                  click: () => {
                    let obj = {
                      openid: params.row.openid,
                      memberCode: params.row.memberCode,
                    }
                    openPage(
                      this,
                      'thirdparty_bingKunMembers_consumption',
                      null,
                      obj
                    )
                  },
                },
              },
              '消费记录'
            )
            let btn3 = h(
              'el-button',
              {
                props: { size: 'mini', type: 'text' },
                on: {
                  click: () => {
                    let obj = {
                      openid: params.row.openid,
                      memberCode: params.row.memberCode,
                    }
                    openPage(
                      this,
                      'thirdparty_bingKunMembers_record',
                      null,
                      obj
                    )
                  },
                },
              },
              '公众号积分商城兑换记录'
            )
            let btnChangeStore = h(
              'el-button',
              {
                props: { size: 'mini', type: 'text' },
                on: {
                  click: () => {
                    this.openChangeStore(params.row)
                  }
                }
              },
              '修改门店'
            )
            btns = [btnProfile, btn1, btn2, btn3, btnChangeStore]
            return h('div', btns)
          },
        },
      ]
      return arr
    },
  },
  created() {
    this.loadLevelOptions()
  },
  methods: {
    loadLevelOptions() {
      mrzzapi.bingkunCommon.levelOptions().then(res => {
        if (res.code === 1) {
          this.levelOptions = res.data
        }
      }).catch(() => {})
    },
    onFilterSearch() {
      this.pageOpitons.currpage = 1
      this.getDatas()
    },
    onFilterReset() {
      this.pageOpitons.offline_level_name = ''
      this.pageOpitons.point_min = undefined
      this.pageOpitons.point_max = undefined
      this.pageOpitons.currpage = 1
      this.getDatas()
    },
    //分页获取用户列表
    getDatas() {
      this.$store.commit('user/SET_TABLELOADING', true)
      mrzzapi.bingkunMember.list(this.pageOpitons).then((res) => {
        this.$store.commit('user/SET_TABLELOADING', false)
        if (res.code === 1) {
          this.datas = res.data.list
          this.total = res.data.total
        }
      }).catch(() => {
        this.$store.commit('user/SET_TABLELOADING', false)
      })
    },
    getData(val) {
      if (val) {
        // 合并 XtTablePage 的搜索参数（phone、memberCode 等 searchable 字段）
        Object.assign(this.pageOpitons, val)
        this.getDatas()
      }
    },
    onExport() {
      const obj = this.filterForm(this.$refs.tableRef.vars)
      mrzzExportData(this, mrzzapi.bingkunMember.exportList, obj, '会员列表')
    },
    showMemberProfile(memberCode) {
      this.drawerVisible = true
      this.drawerLoading = true
      this.memberProfile = null
      mrzzapi.bingkunMember.profile({ memberCode }).then(res => {
        this.drawerLoading = false
        if (res.code === 1) {
          this.memberProfile = res.data
        }
      }).catch(() => {
        this.drawerLoading = false
      })
    },
    openChangeStore(row) {
      this.changeStoreMember = row
      this.selectedCounterCode = ''
      this.storeOptions = []
      this.storeDialogVisible = true
      // 默认加载门店列表
      this.searchStores('')
    },
    searchStores(query) {
      this.storeSearchLoading = true
      mrzzapi.bingkunMember.searchStores({ keyword: query || '' }).then(res => {
        this.storeSearchLoading = false
        if (res.code === 1) {
          this.storeOptions = res.data
        }
      }).catch(() => {
        this.storeSearchLoading = false
      })
    },
    confirmChangeStore() {
      if (!this.selectedCounterCode) {
        this.$message.warning('请选择门店')
        return
      }
      this.changeStoreLoading = true
      mrzzapi.bingkunMember.changeStore({
        memberCode: this.changeStoreMember.memberCode,
        counterCode: this.selectedCounterCode
      }).then(res => {
        this.changeStoreLoading = false
        if (res.code === 1) {
          this.$message.success('修改成功：' + (res.data.storeName || ''))
          this.storeDialogVisible = false
          this.getDatas()
        } else {
          this.$message.error(res.msg || '修改失败')
        }
      }).catch(() => {
        this.changeStoreLoading = false
        this.$message.error('修改失败')
      })
    },
    filterForm,
  },
}
</script>
<style lang="scss" scoped>
.userManage_main {
  padding: 0 14px;
}
.filter-card {
  margin-bottom: 15px;
}
.filter-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 15px;
}
.filter-item {
  display: flex;
  align-items: center;
}
.filter-label {
  color: #909399;
  font-size: 14px;
  white-space: nowrap;
  margin-right: 8px;
}
.stat-item {
  text-align: center;
  padding: 10px 0;
}
.stat-value {
  font-size: 24px;
  font-weight: 600;
  color: #303133;
}
.stat-label {
  font-size: 12px;
  color: #909399;
  margin-top: 4px;
}
</style>
