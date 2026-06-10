<template>
  <div class="todoList_main">
    <div class="title">门店管理</div>
    <el-card class="filter-card" shadow="never" :body-style="{ padding: '15px 20px' }">
      <div class="filter-row">
        <div class="filter-item">
          <span class="filter-label">组织架构：</span>
          <el-cascader
            v-model="orgValue"
            :options="orgTreeData"
            :props="{ value: 'id', label: 'label', children: 'children', checkStrictly: true }"
            clearable
            size="mini"
            placeholder="选择组织架构"
            @change="onOrgChange"
            style="width: 400px"
          />
        </div>
        <div class="filter-item">
          <span class="filter-label">门店类型：</span>
          <el-select v-model="pageOpitons.type" clearable size="mini" placeholder="全部" style="width: 120px">
            <el-option label="实体门店" value="1" />
            <el-option label="虚拟门店" value="2" />
          </el-select>
        </div>
        <div class="filter-item" style="margin-left: auto">
          <el-button type="primary" size="mini" @click="onSearch">查询</el-button>
          <el-button size="mini" @click="onReset">重置</el-button>
        </div>
      </div>
    </el-card>
    <xt-table-page
      class="xt_table_page"
      :columns="columns"
      :data="datas"
      :total="total"
      tableTitle="门店列表"
      :route-data="routeData"
      :buttons-in-row="false"
      :showPageSize="false"
      @on-change="getData"
    >
      <template slot="tableHeaderRight">
        <el-button type="warning" size="mini" :loading="syncOrgLoading" @click="onSyncOrg">同步组织架构</el-button>
        <el-button type="primary" size="mini" @click="onExport">导出门店</el-button>
      </template>
    </xt-table-page>
  </div>
</template>

<script>
var moment = require("moment");
import mrzzapi from "@/api/mrzzapi";
import XtTablePage from "_c/XtTablePage/index";
import { mrzzExportData, formatDateTime, openPage } from "@/utils/utils";
export default {
  components: { XtTablePage },
  data() {
    return {
      title: "",
      total: 0,
      id: "",
      datas: [],
      dataTree: [],
      orgTreeData: [],
      orgValue: [],
      routeData: { name: "thirdparty_bingkunStore_index" },
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
        offline_only: 1,
      },
      dialogTitle: "",
      syncOrgLoading: false,
      mapStatus: {
        0: "关闭",
        1: "开启",
        2: "删除",
      },
    }
  },
  computed: {
    columns() {
      let arr = [
        {
          title: "店铺名称",
          key: "name",
          minWidth: 200,
          align: "center",
          showOverflowTooltip: true,
          searchable: true,
        },
        {
          title: "组织架构-总部",
          key: "sortHeadquartersName",
          width: 120,
          align: "center",
          formatter: function (row) {
            return row.sortHeadquartersName ? row.sortHeadquartersName : "暂无";
          },
        },
        {
          title: "组织架构-品牌",
          key: "sortBrandName",
          width: 120,
          align: "center",
          formatter: function (row) {
            return row.sortBrandName ? row.sortBrandName : "暂无";
          },
        },
        {
          title: "组织架构-渠道",
          key: "sortChannelName",
          width: 120,
          align: "center",
          formatter: function (row) {
            return row.sortChannelName ? row.sortChannelName : "暂无";
          },
        },
        {
          title: "组织架构-大区",
          key: "sortRegionName",
          width: 120,
          align: "center",
          formatter: function (row) {
            return row.sortRegionName ? row.sortRegionName : "暂无";
          },
        },
        {
          title: "组织架构-省份",
          key: "sortProvinceName",
          width: 120,
          align: "center",
          formatter: function (row) {
            return row.sortProvinceName ? row.sortProvinceName : "暂无";
          },
        },
        {
          title: "组织架构-城市组",
          key: "sortCityGroupName",
          width: 130,
          align: "center",
          formatter: function (row) {
            return row.sortCityGroupName ? row.sortCityGroupName : "暂无";
          },
        },
        {
          title: "组织架构-城市",
          key: "sortCityName",
          width: 120,
          align: "center",
          formatter: function (row) {
            return row.sortCityName ? row.sortCityName : "暂无";
          },
        },
        {
          title: "组织架构-门店组",
          key: "sortStoreGroupName",
          width: 130,
          align: "center",
          formatter: function (row) {
            return row.sortStoreGroupName ? row.sortStoreGroupName : "暂无";
          },
        },
        {
          title: "类型",
          key: "type",
          width: 120,
          align: "center",
          formatter: function (row) {
            return row.type == 1 ? "实体门店" : "虚拟门店";
          },
        },
        {
          title: '当月活跃',
          key: 'hasCurrentMonthSales',
          width: 100,
          align: 'center',
          render: (h, params) => {
            const active = params.row.hasCurrentMonthSales
            return h('el-tag', {
              props: { size: 'mini', type: active ? 'success' : 'info' }
            }, active ? '活跃' : '沉默')
          }
        },
        {
          title: "门店ID",
          key: "relationId",
          minWidth: 120,
          align: "center",
          searchable: true,
          formatter: function (row) {
            return row.relationId ? row.relationId : "暂无";
          },
        },
        {
          title: "百货专柜名称",
          key: "counterName",
          width: 120,
          searchable: true,
          align: "center",
        },
        {
          title: "秉坤百货专柜ID",
          key: "counterCode",
          width: 120,
          searchable: true,
          align: "center",
        },
        {
          title: '线下POS OrgId',
          key: 'offlineOrgId',
          width: 140,
          align: 'center',
          formatter: (row) => row.offlineOrgId || '-',
        },
        {
          title: '线下POS渠道',
          key: 'offlineChannelName',
          width: 120,
          align: 'center',
          formatter: (row) => row.offlineChannelName || '-',
        },
        {
          title: '线下经营模式',
          key: 'offlineBusinessModel',
          width: 120,
          align: 'center',
          formatter: (row) => ({ direct: '直营', join: '加盟', ZK: '折扣' }[row.offlineBusinessModel] || row.offlineBusinessModel || '-'),
        },
        {
          title: '线下POS状态',
          key: 'offlineStatus',
          width: 110,
          align: 'center',
          render: (h, params) => {
            const s = params.row.offlineStatus
            if (!s) return h('span', '-')
            return h('el-tag', { props: { size: 'mini', type: s === 'active' ? 'success' : 'danger' } }, s === 'active' ? '启用' : '停用')
          }
        },
        {
          title: '线下同步时间',
          key: 'offlineSyncTime',
          width: 150,
          align: 'center',
          formatter: (row) => row.offlineSyncTime ? formatDateTime(row.offlineSyncTime) : '-',
        },
        {
          title: "省份",
          key: "province",
          minWidth: 120,
          align: "center",
          showOverflowTooltip: true,
          searchable: false,
        },
        {
          title: "城市",
          key: "city",
          minWidth: 120,
          align: "center",
          showOverflowTooltip: true,
          searchable: false,
        },
        {
          title: "区",
          key: "area",
          minWidth: 120,
          align: "center",
          searchable: false,
        },
        {
          title: "联系地址",
          key: "address",
          minWidth: 200,
          align: "center",
          showOverflowTooltip: true,
          searchable: false,
        },
        {
          title: "联系人",
          key: "linkman",
          minWidth: 120,
          align: "center",
          searchable: false,
        },
        {
          title: "联系电话",
          key: "telephone",
          minWidth: 120,
          align: "center",
          searchable: false,
        },
        {
          title: "操作",
          key: "handleBtn",
          width: 120,
          align: "center",
          render: (h, params) => {
            let btns = [];
            let btn1 = h(
              "el-button",
              {
                props: {
                  size: "mini",
                  type: "text",
                },
                on: {
                  click: () => {
                    openPage(
                      this,
                      "thirdparty_bingkunStore_offlineStore",
                      null,
                      { counterCode: params.row.counterCode }
                    );
                  },
                },
              },
              "百货秉坤门店数据"
            );
            btns = [btn1];
            return h("div", btns);
          },
        },
      ];
      return arr;
    },
  },
  created() {
    this.loadOrgTree()
  },
  methods: {
    //加载组织架构树
    loadOrgTree() {
      mrzzapi.bingkunCommon.orgTree().then(res => {
        if (res.code === 1) {
          this.orgTreeData = res.data
        }
      }).catch(() => {})
    },
    //分页获取门店列表
    getDatas() {
      this.$store.commit("user/SET_TABLELOADING", true)
      mrzzapi.bingkunStore.list(this.pageOpitons).then((res) => {
        this.$store.commit("user/SET_TABLELOADING", false)
        if (res.code === 1) {
          this.datas = res.data.list
          this.total = res.data.total
        }
      }).catch(() => {
        this.$store.commit("user/SET_TABLELOADING", false)
      })
    },
    getData(val) {
      if (val) {
        // 合并 XtTablePage 表头筛选回传的全部参数（含 name/relationId/counterName/counterCode 等 searchable 字段）
        // 同时保留外部 el-card 自定义筛选项（sort_id/type/offline_only），避免被 XtTablePage emit 覆盖丢失
        const preserved = {
          sort_id: this.pageOpitons.sort_id,
          type: this.pageOpitons.type,
          offline_only: this.pageOpitons.offline_only,
        }
        this.pageOpitons = Object.assign({}, val, preserved)
        if (!this.pageOpitons.currpage) this.pageOpitons.currpage = 1
        if (!this.pageOpitons.pagesize) this.pageOpitons.pagesize = 10
        this.getDatas()
      }
    },
    onOrgChange(val) {
      if (val && val.length > 0) {
        this.pageOpitons.sort_id = val[val.length - 1]
      } else {
        this.pageOpitons.sort_id = ''
      }
    },
    onSearch() {
      this.pageOpitons.currpage = 1
      this.getDatas()
    },
    onReset() {
      this.orgValue = []
      this.pageOpitons = {
        currpage: 1,
        pagesize: 10,
      }
      this.getDatas()
    },
    onSyncOrg() {
      this.$confirm('将从POS同步全部门店的组织架构信息到本地，是否继续？', '同步组织架构', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.syncOrgLoading = true
        mrzzapi.bingkunStore.syncOrg().then(res => {
          this.syncOrgLoading = false
          if (res.code === 1) {
            this.$message.success('同步完成：' + (res.data.synced || 0) + ' 个门店已更新')
            this.getDatas()
          } else {
            this.$message.error(res.msg || '同步失败')
          }
        }).catch(() => {
          this.syncOrgLoading = false
          this.$message.error('同步失败')
        })
      }).catch(() => {})
    },
    onExport() {
      mrzzExportData(this, mrzzapi.bingkunStore.export, this.pageOpitons, '线下门店报表')
    },
    formatDateTime,
  },
};
</script>
<style lang="scss" scoped>
.todoList_main {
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
</style>
