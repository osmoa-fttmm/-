<template>
  <!-- ISSUE-105 Sprint 2 - Mall Refund Management
       HARD CONSTRAINT (ISSUE §14 user decision): full-amount refund only,
       NEVER render an editable amount field in approve flow.
       Amount is derived server-side from order.amount. -->
  <div class="mall-refund">
    <div class="title">商城退款管理</div>
    <div class="mall-refund__notice">
      <i class="el-icon-warning-outline" />
      仅支持<b>全额退款</b>，金额由后端读取订单金额，前端不提供金额调整入口
    </div>

    <el-card class="mall-refund__filter">
      <el-form :inline="true" size="mini" @submit.native.prevent>
        <el-form-item label="退款单号">
          <el-input
            v-model="filters.refund_no"
            placeholder="退款单号"
            clearable
            style="width: 200px"
            @keyup.enter.native="onSearch"
          />
        </el-form-item>
        <el-form-item label="关联订单号">
          <el-input
            v-model="filters.order_no"
            placeholder="订单号"
            clearable
            style="width: 200px"
            @keyup.enter.native="onSearch"
          />
        </el-form-item>
        <el-form-item label="商户">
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
        <el-form-item label="状态">
          <el-select
            v-model="filters.status"
            placeholder="全部"
            clearable
            style="width: 150px"
          >
            <el-option
              v-for="s in statusOptions"
              :key="s.value"
              :label="s.label"
              :value="s.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="申请时间">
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
      table-title="退款列表"
      :route-data="routeData"
      :buttons-in-row="false"
      :show-page-size="false"
      :has-search="false"
      @on-change="getData"
    />

    <!-- Detail dialog: READ-ONLY amount display, action buttons at bottom. -->
    <el-dialog
      :visible.sync="detailVisible"
      title="退款详情"
      width="640px"
      :close-on-click-modal="false"
      @closed="resetDetail"
    >
      <div v-loading="detailLoading" class="mall-refund-detail">
        <template v-if="detail && detail.refund_no">
          <div class="mall-refund-detail__status">
            <span class="mall-refund-detail__status-label">当前状态</span>
            <span
              class="mall-refund-detail__status-value"
              :style="{ color: statusColor(detail.status) }"
            >{{ statusLabel(detail.status) }}</span>
          </div>

          <el-row :gutter="16">
            <el-col :span="12">
              <div class="mall-refund-detail__kv">
                <label>退款单号</label><span>{{ detail.refund_no }}</span>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="mall-refund-detail__kv">
                <label>关联订单号</label><span>{{ detail.order_no }}</span>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="mall-refund-detail__kv">
                <label>商户</label>
                <span>{{ merchantLabelOf(detail.merchant_code) }}</span>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="mall-refund-detail__kv">
                <label>用户</label>
                <span>{{ detail.user_mobile || detail.user_nickname || '-' }}</span>
              </div>
            </el-col>
            <el-col :span="24">
              <div class="mall-refund-detail__kv">
                <label>退款金额</label>
                <span class="mall-refund-detail__amount">
                  ¥{{ Number(detail.amount || 0).toFixed(2) }}
                  <em class="mall-refund-detail__readonly">只读 · 等于订单金额</em>
                </span>
              </div>
            </el-col>
            <el-col :span="24">
              <div class="mall-refund-detail__kv">
                <label>退款原因</label>
                <span>{{ detail.reason || '-' }}</span>
              </div>
            </el-col>
            <el-col :span="24">
              <div class="mall-refund-detail__kv">
                <label>补充说明</label>
                <span>{{ detail.description || '-' }}</span>
              </div>
            </el-col>
            <el-col v-if="detail.images && detail.images.length" :span="24">
              <div class="mall-refund-detail__kv mall-refund-detail__kv--images">
                <label>凭证图片</label>
                <div class="mall-refund-detail__images">
                  <img
                    v-for="(url, idx) in detail.images"
                    :key="idx"
                    :src="url"
                    :alt="'refund-img-' + (idx + 1)"
                    @click="previewImage(url)"
                  >
                </div>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="mall-refund-detail__kv">
                <label>申请时间</label>
                <span>
                  {{ detail.created_at ? formatDateTime(detail.created_at) : '-' }}
                </span>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="mall-refund-detail__kv">
                <label>处理时间</label>
                <span>
                  {{ detail.approved_at ? formatDateTime(detail.approved_at) : '-' }}
                </span>
              </div>
            </el-col>
            <el-col v-if="detail.admin_remark" :span="24">
              <div class="mall-refund-detail__kv">
                <label>审批备注</label>
                <span>{{ detail.admin_remark }}</span>
              </div>
            </el-col>
          </el-row>

          <div v-if="canApprove" class="mall-refund-detail__actions">
            <el-button @click="openReject">驳回</el-button>
            <el-button type="primary" :loading="approving" @click="doApprove">
              通过
            </el-button>
          </div>
        </template>
      </div>
    </el-dialog>

    <!-- Reject dialog -->
    <el-dialog
      :visible.sync="rejectVisible"
      title="驳回退款"
      width="480px"
      :close-on-click-modal="false"
    >
      <el-form ref="rejectFormRef" :model="rejectForm" :rules="rejectRules">
        <el-form-item label="审批备注" prop="admin_remark" label-width="90px">
          <el-input
            v-model.trim="rejectForm.admin_remark"
            type="textarea"
            :rows="4"
            maxlength="255"
            show-word-limit
            placeholder="请告知用户驳回原因"
          />
        </el-form-item>
      </el-form>
      <span slot="footer">
        <el-button @click="rejectVisible = false">取消</el-button>
        <el-button type="primary" :loading="rejecting" @click="doReject">
          确认驳回
        </el-button>
      </span>
    </el-dialog>

    <!-- Image preview -->
    <el-dialog
      :visible.sync="previewVisible"
      width="640px"
      :append-to-body="true"
      custom-class="mall-refund-preview"
    >
      <img :src="previewUrl" style="display:block;max-width:100%">
    </el-dialog>
  </div>
</template>

<script>
import XtTablePage from '_c/XtTablePage/index'
import mall, {
  MERCHANT_OPTIONS,
  MERCHANT_LABEL,
  REFUND_STATUS_OPTIONS,
  REFUND_STATUS_LABEL,
  REFUND_STATUS_COLOR
} from '@/api/mall'
import { formatDateTime } from '@/utils/utils.js'

const buildInitialFilters = () => ({
  refund_no: '',
  order_no: '',
  merchant_code: '',
  status: '',
  date_range: []
})

export default {
  name: 'mall_refund_index',
  components: { XtTablePage },
  data() {
    return {
      total: 0,
      datas: [],
      routeData: { name: 'mall_refund_index' },
      pageOpitons: {
        currpage: 1,
        pagesize: 10
      },
      filters: buildInitialFilters(),
      merchantOptions: MERCHANT_OPTIONS,
      statusOptions: REFUND_STATUS_OPTIONS,
      detailVisible: false,
      detailLoading: false,
      detail: {},
      approving: false,
      rejectVisible: false,
      rejecting: false,
      rejectForm: { admin_remark: '' },
      rejectRules: {
        admin_remark: [
          { required: true, message: '请填写审批备注', trigger: 'blur' },
          { min: 3, message: '备注至少 3 个字符', trigger: 'blur' }
        ]
      },
      previewVisible: false,
      previewUrl: ''
    }
  },
  computed: {
    columns() {
      return [
        {
          title: '退款单号',
          key: 'refund_no',
          minWidth: 220,
          align: 'left',
          fixed: 'left',
          link: true,
          eventHandler: (row) => this.openDetail(row)
        },
        {
          title: '关联订单号',
          key: 'order_no',
          minWidth: 220,
          align: 'left'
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
          title: '退款金额',
          key: 'amount',
          width: 110,
          align: 'right',
          formatter(row) {
            return '¥' + Number(row.amount || 0).toFixed(2)
          }
        },
        {
          title: '原因',
          key: 'reason',
          minWidth: 160,
          align: 'left',
          formatter(row) {
            return row.reason || '-'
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
          title: '状态',
          key: 'status',
          width: 110,
          align: 'center',
          formatter(row) {
            const label = REFUND_STATUS_LABEL[row.status] || row.status || '-'
            const color = REFUND_STATUS_COLOR[row.status] || '#909399'
            return `<span style="color:${color};font-weight:500">${label}</span>`
          }
        },
        {
          title: '申请时间',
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
          minWidth: 120,
          align: 'center',
          fixed: 'right',
          render: (h, params) => {
            const row = params.row
            return h(
              'el-button',
              {
                props: { size: 'mini', type: 'text' },
                on: { click: () => this.openDetail(row) }
              },
              '详情 / 审批'
            )
          }
        }
      ]
    },
    canApprove() {
      return this.detail && this.detail.status === 'applying'
    }
  },
  mounted() {
    this.fetchList()
  },
  methods: {
    fetchList() {
      this.$store.commit('user/SET_TABLELOADING', true)
      const params = this.buildParams()
      mall.refund
        .getList(params)
        .then((res) => {
          this.$store.commit('user/SET_TABLELOADING', false)
          if (res && Number(res.code) === 1) {
            const d = res.data || {}
            this.datas = d.list || d.rows || []
            this.total = d.total != null ? d.total : this.datas.length
          } else {
            this.$message.error((res && res.msg) || '获取退款失败')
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
        refund_no: this.filters.refund_no || '',
        order_no: this.filters.order_no || '',
        merchant_code: this.filters.merchant_code || '',
        status: this.filters.status || '',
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
    openDetail(row) {
      const refundNo = row.refund_no
      if (!refundNo) {
        this.$message.error('退款单号缺失')
        return
      }
      this.detailVisible = true
      this.detailLoading = true
      mall.refund
        .detail({ refund_no: refundNo })
        .then((res) => {
          this.detailLoading = false
          if (res && Number(res.code) === 1) {
            const d = res.data || {}
            this.detail = d.refund || d
          } else {
            this.$message.error((res && res.msg) || '获取详情失败')
          }
        })
        .catch(() => {
          this.detailLoading = false
          this.$message.error('获取详情失败')
        })
    },
    doApprove() {
      // Closure-race skill: capture refund_no BEFORE confirm+async
      const refundNo = this.detail.refund_no
      this.$confirm(
        `通过退款 ${refundNo}？将按订单金额全额退款，操作不可撤销。`,
        '审批确认',
        {
          confirmButtonText: '确认通过',
          cancelButtonText: '取消',
          type: 'warning'
        }
      )
        .then(() => {
          this.approving = true
          // NOTE: we NEVER send refund_amount — full-amount hard constraint.
          mall.refund
            .approve({ refund_no: refundNo })
            .then((res) => {
              this.approving = false
              if (res && Number(res.code) === 1) {
                this.$message.success('审批通过，正在执行退款')
                this.detailVisible = false
                this.fetchList()
              } else {
                this.$message.error((res && res.msg) || '审批失败')
              }
            })
            .catch(() => {
              this.approving = false
              this.$message.error('审批失败，请稍后重试')
            })
        })
        .catch(() => {})
    },
    openReject() {
      this.rejectForm = { admin_remark: '' }
      this.rejectVisible = true
    },
    doReject() {
      const refundNo = this.detail.refund_no
      const remark = this.rejectForm.admin_remark
      this.$refs.rejectFormRef.validate((ok) => {
        if (!ok) return
        this.rejecting = true
        mall.refund
          .reject({ refund_no: refundNo, admin_remark: remark })
          .then((res) => {
            this.rejecting = false
            if (res && Number(res.code) === 1) {
              this.$message.success('已驳回')
              this.rejectVisible = false
              this.detailVisible = false
              this.fetchList()
            } else {
              this.$message.error((res && res.msg) || '驳回失败')
            }
          })
          .catch(() => {
            this.rejecting = false
            this.$message.error('驳回失败，请稍后重试')
          })
      })
    },
    previewImage(url) {
      this.previewUrl = url
      this.previewVisible = true
    },
    resetDetail() {
      this.detail = {}
    },
    statusLabel(s) {
      return REFUND_STATUS_LABEL[s] || s || '-'
    },
    statusColor(s) {
      return REFUND_STATUS_COLOR[s] || '#909399'
    },
    merchantLabelOf(code) {
      return MERCHANT_LABEL[code] || code || '-'
    },
    formatDateTime
  }
}
</script>

<style lang="scss" scoped>
.mall-refund {
  padding: 0 14px;
  .title {
    font-size: 16px;
    font-weight: 500;
    color: #303133;
    padding: 14px 0 8px;
  }
  .mall-refund__notice {
    background: #fdf6ec;
    border: 1px solid #f5dab1;
    color: #b88230;
    font-size: 13px;
    padding: 10px 14px;
    border-radius: 4px;
    margin-bottom: 10px;
    i {
      margin-right: 6px;
    }
    b {
      color: #a25d00;
    }
  }
  .mall-refund__filter {
    margin-bottom: 10px;
    ::v-deep .el-card__body {
      padding: 14px 18px 2px;
    }
  }
}
.mall-refund-detail {
  .mall-refund-detail__status {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px 14px;
    background: #fafafa;
    border-radius: 4px;
    margin-bottom: 14px;
  }
  .mall-refund-detail__status-label {
    font-size: 13px;
    color: #606266;
  }
  .mall-refund-detail__status-value {
    font-size: 15px;
    font-weight: 600;
  }
  .mall-refund-detail__kv {
    display: flex;
    padding: 5px 0;
    font-size: 13px;
    label {
      color: #909399;
      width: 90px;
      flex-shrink: 0;
    }
    span {
      color: #303133;
      flex: 1;
      word-break: break-all;
    }
  }
  .mall-refund-detail__kv--images {
    align-items: flex-start;
  }
  .mall-refund-detail__amount {
    color: #f56c6c;
    font-weight: 600;
    font-size: 15px;
    display: inline-flex;
    align-items: center;
    gap: 10px;
  }
  .mall-refund-detail__readonly {
    font-style: normal;
    font-size: 11px;
    color: #909399;
    font-weight: 400;
    background: #f0f0f0;
    padding: 1px 6px;
    border-radius: 3px;
  }
  .mall-refund-detail__images {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    img {
      width: 80px;
      height: 80px;
      object-fit: cover;
      border-radius: 4px;
      cursor: pointer;
      border: 1px solid #ebeef5;
    }
  }
  .mall-refund-detail__actions {
    margin-top: 16px;
    padding-top: 16px;
    border-top: 1px solid #ebeef5;
    display: flex;
    justify-content: flex-end;
    gap: 12px;
  }
}
</style>
