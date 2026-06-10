/**
 * POS兑换记录
 */
<template>
  <div class="userTag_main">
    <div class="title">POS兑换记录</div>
    <xt-table-page class="xt_table_page" :columns="columns" :data="datas" :total="total" tableTitle="POS兑换记录列表" :route-data="routeData" :buttons-in-row="false" :showPageSize="false"
      @on-change="getData">
    </xt-table-page>

    <!-- 批次详情弹窗 -->
    <el-dialog
      :title="'批次详情 — ' + batchDialogTitle"
      :visible.sync="batchDialogVisible"
      width="720px"
      :close-on-click-modal="false"
      custom-class="pos-batch-dialog"
    >
      <div v-if="batchDetail" class="batch-summary">
        <span>总 <strong>{{ batchDetail.totalCount || 0 }}</strong> 张</span>
        <el-divider direction="vertical" />
        <span style="color: #67C23A;">成功 <strong>{{ batchDetail.successCount || 0 }}</strong> 张</span>
        <el-divider direction="vertical" />
        <span style="color: #F56C6C;">失败 <strong>{{ batchDetail.failCount || 0 }}</strong> 张</span>
      </div>
      <el-table
        v-loading="batchLoading"
        :data="batchDetail ? batchDetail.list : []"
        border
        size="small"
        style="width: 100%; margin-top: 12px;"
      >
        <el-table-column prop="posCouponCode" label="卡券编号" min-width="150" align="center" />
        <el-table-column prop="posCouponInstance" label="券实例码" min-width="180" align="center">
          <template slot-scope="{ row }">
            {{ row.posCouponInstance || '—' }}
          </template>
        </el-table-column>
        <el-table-column label="发放状态" width="100" align="center">
          <template slot-scope="{ row }">
            <el-tag v-if="row.issueStatus === 1" type="success" size="mini">成功</el-tag>
            <el-tag v-else-if="row.issueStatus === 2" type="danger" size="mini">失败</el-tag>
            <el-tag v-else-if="row.issueStatus === 3" type="warning" size="mini">已补发</el-tag>
            <span v-else>—</span>
          </template>
        </el-table-column>
        <el-table-column prop="remark" label="备注" min-width="180" align="center">
          <template slot-scope="{ row }">
            {{ row.remark || '—' }}
          </template>
        </el-table-column>
      </el-table>
      <span slot="footer">
        <el-button size="small" @click="batchDialogVisible = false">关 闭</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import mrzzapi from "@/api/mrzzapi";
import XtTablePage from "_c/XtTablePage/index";
import { formatDateTime } from "@/utils/utils.js";
export default {
  name: 'integralMall_posExchangeRecord_index',
  components: {
    XtTablePage,
  },
  data() {
    return {
      total: 0,
      datas: [],
      routeData: { name: "integralMall_posExchangeRecord_index" },
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
      },
      // 批次详情弹窗
      batchDialogVisible: false,
      batchDialogTitle: '',
      batchLoading: false,
      batchDetail: null,
    };
  },
  computed: {
    columns() {
      let arr = [
        {
          title: "礼品名称",
          key: "giftName",
          minWidth: 180,
          align: "center",
          searchable: true,
        },
        {
          title: "会员编码",
          key: "memberCode",
          width: 150,
          align: "center",
          searchable: true,
        },
        {
          title: "openid",
          key: "openid",
          minWidth: 200,
          align: "center",
          searchable: true,
        },
        {
          title: "消耗积分",
          key: "integral",
          width: 100,
          sortable: true,
          align: "center",
        },
        {
          title: "POS卡券规则码",
          key: "posCouponCode",
          width: 150,
          align: "center",
        },
        {
          title: "券实例码",
          key: "posCouponInstance",
          width: 150,
          align: "center",
        },
        {
          title: "发放状态",
          key: "issueStatus",
          width: 100,
          align: "center",
          searchable: true,
          selectlist: [
            { name: '成功', value: 1 },
            { name: '失败', value: 2 },
            { name: '已补发', value: 3 },
          ],
          render: (h, params) => {
            const status = params.row.issueStatus
            if (status === 1) {
              return h('el-tag', { props: { type: 'success', size: 'mini' } }, '成功')
            } else if (status === 2) {
              return h('el-tag', { props: { type: 'danger', size: 'mini' } }, '失败')
            } else if (status === 3) {
              return h('el-tag', { props: { type: 'warning', size: 'mini' } }, '已补发')
            }
            return h('span', { style: { color: '#C0C4CC' } }, '—')
          },
        },
        {
          title: "批次ID",
          key: "exchangeBatchId",
          width: 130,
          align: "center",
          formatter: function (row) {
            const id = row.exchangeBatchId
            if (!id) return '—'
            return id.length > 8 ? id.substring(0, 8) + '...' : id
          },
        },
        {
          title: "兑换时间",
          key: "createAt",
          width: 180,
          sortable: true,
          align: "center",
          formatter: function (row) {
            return formatDateTime(row.createAt);
          },
        },
        {
          title: "备注",
          key: "remark",
          minWidth: 160,
          align: "center",
        },
        {
          title: "操作",
          key: "handleBtn",
          width: 140,
          align: "center",
          render: (h, params) => {
            const row = params.row
            if (!row.exchangeBatchId) return h('span', { style: { color: '#C0C4CC' } }, '—')
            return h('el-button', {
              props: { size: 'mini', type: 'text' },
              on: {
                click: () => {
                  this.openBatchDetail(row.exchangeBatchId)
                }
              }
            }, '查看批次详情')
          },
        },
      ];
      return arr;
    },
  },
  created() {
    this.getDatas();
  },
  methods: {
    // 分页获取POS兑换记录列表
    getDatas() {
      this.$store.commit("user/SET_TABLELOADING", true);
      mrzzapi.posExchangeRecord.getPageList(this.pageOpitons).then((res) => {
        if (res.code === 1 && res.data) {
          this.datas = res.data.list || [];
          this.total = res.data.total || 0;
        }
      }).catch(() => {
        this.$message.error("获取POS兑换记录失败");
      }).finally(() => {
        this.$store.commit("user/SET_TABLELOADING", false);
      });
    },
    getData(val) {
      if (val) {
        this.pageOpitons.currpage = val.currpage;
        this.pageOpitons.pagesize = val.pagesize;
        this.getDatas();
      }
    },
    // 打开批次详情弹窗
    openBatchDetail(batchId) {
      this.batchDialogTitle = batchId.length > 16 ? batchId.substring(0, 16) + '...' : batchId
      this.batchDialogVisible = true
      this.batchLoading = true
      this.batchDetail = null
      mrzzapi.posExchangeRecord.getBatchDetail({ exchangeBatchId: batchId }).then(res => {
        if (res.code === 1 && res.data) {
          this.batchDetail = res.data
        } else {
          this.$message.error(res.msg || '获取批次详情失败')
        }
      }).catch(() => {
        this.$message.error('获取批次详情失败')
      }).finally(() => {
        this.batchLoading = false
      })
    },
    formatDateTime,
  },
};
</script>
<style lang="scss" scoped>
.userTag_main {
  padding: 0 14px;
}
.batch-summary {
  font-size: 14px;
  color: #606266;
  strong {
    font-size: 16px;
    color: #303133;
  }
}
</style>
