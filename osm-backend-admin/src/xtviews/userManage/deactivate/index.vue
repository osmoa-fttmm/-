/**
  会员失效管理
 */
<template>
  <div class="app-container">
    <div class="title">会员失效管理</div>
    <xt-table-page
      ref="tableRef"
      class="xt_table_page"
      :columns="columns"
      :data="tableData"
      :total="total"
      tableTitle="失效申请列表"
      :route-data="routeData"
      :buttons-in-row="false"
      :showPageSize="false"
      @on-change="getData"
    >
      <template slot="tableHeaderRight">
        <el-select
          size="mini"
          style="width: 130px; margin-right: 10px"
          clearable
          v-model="filterStatus"
          @change="refreshData"
          placeholder="全部状态"
        >
          <el-option label="待审核" value="pending" />
          <el-option label="已失效" value="approved" />
          <el-option label="已拒绝" value="rejected" />
          <el-option label="已恢复" value="restored" />
        </el-select>
      </template>
    </xt-table-page>

    <!-- 确认失效弹窗 -->
    <el-dialog
      title="确认执行会员失效"
      :visible.sync="approveDialogVisible"
      width="500px"
      @close="resetApproveDialog"
    >
      <div style="margin-bottom: 15px;">
        <p>用户昵称: <strong>{{ currentRow.nick_name || '—' }}</strong></p>
        <p>手机号: <strong>{{ currentRow.phone || '—' }}</strong></p>
        <p>POS会员卡号: <strong>{{ currentRow.member_code || '—' }}</strong></p>
        <p>POS归属门店: <strong>{{ currentRow.store_name || '—' }}</strong></p>
      </div>
      <el-alert
        title="警告: 此操作将执行以下不可逆操作"
        type="error"
        :closable="false"
        show-icon
        style="margin-bottom: 15px;"
      >
        <template slot="default">
          <ul style="margin: 5px 0 0 0; padding-left: 20px; line-height: 1.8;">
            <li>将用户账户状态变更为"已失效"</li>
            <li>清理用户所有小程序积分记录 (del_flag)</li>
            <li>清理用户所有小程序兑换记录 (del_flag)</li>
            <li>调用POS接口作废所有POS可用优惠券</li>
          </ul>
        </template>
      </el-alert>
      <p style="margin-bottom: 8px;">请在下方输入框中输入 <strong style="color: #F56C6C;">"确认"</strong> 以继续:</p>
      <el-input
        v-model="approveConfirmText"
        placeholder='请输入"确认"'
        size="small"
      />
      <span slot="footer" class="dialog-footer">
        <el-button size="mini" @click="approveDialogVisible = false">取 消</el-button>
        <el-button
          size="mini"
          type="danger"
          :disabled="approveConfirmText !== '确认'"
          :loading="btnLoading"
          @click="submitApprove"
        >确认执行失效</el-button>
      </span>
    </el-dialog>

    <!-- 执行结果弹窗 -->
    <el-dialog
      title="执行结果"
      :visible.sync="resultDialogVisible"
      width="520px"
    >
      <div class="result-section">
        <div class="result-header">
          <span class="result-user">{{ resultData.nickName || '—' }}</span>
          <span class="result-phone">{{ resultData.phone || '' }}</span>
        </div>
        <div class="result-steps">
          <div class="result-step" :class="{'step-done': true}">
            <i class="el-icon-success" style="color:#67C23A"></i>
            <span>账户状态变更为"已失效"</span>
          </div>
          <div class="result-step" :class="{'step-done': true}">
            <i class="el-icon-success" style="color:#67C23A"></i>
            <span>清理小程序积分记录: <strong>{{ resultData.integralCleared || 0 }}</strong> 条</span>
          </div>
          <div class="result-step" :class="{'step-done': true}">
            <i class="el-icon-success" style="color:#67C23A"></i>
            <span>清理小程序兑换记录: <strong>{{ resultData.exchangeCleared || 0 }}</strong> 条</span>
          </div>
          <div class="result-step" :class="{'step-done': resultData.posCancelStatus === 'success', 'step-fail': resultData.posCancelStatus === 'failed'}">
            <i :class="resultData.posCancelStatus === 'success' ? 'el-icon-success' : resultData.posCancelStatus === 'failed' ? 'el-icon-error' : 'el-icon-warning'" :style="{color: resultData.posCancelStatus === 'success' ? '#67C23A' : resultData.posCancelStatus === 'failed' ? '#F56C6C' : '#E6A23C'}"></i>
            <span>POS优惠券作废: <strong :style="{color: resultData.posCancelStatus === 'failed' ? '#F56C6C' : ''}">{{ resultData.posCancelStatus === 'success' ? '成功' : resultData.posCancelStatus === 'failed' ? '失败 (可在列表中重试)' : '处理中' }}</strong></span>
          </div>
        </div>
      </div>
      <span slot="footer">
        <el-button size="mini" type="primary" @click="resultDialogVisible = false">知道了</el-button>
      </span>
    </el-dialog>

    <!-- 详情弹窗 -->
    <el-dialog
      title="失效申请详情"
      :visible.sync="detailDialogVisible"
      width="600px"
    >
      <div v-if="detailLoading" style="text-align:center;padding:30px 0;">
        <i class="el-icon-loading"></i> 加载中...
      </div>
      <div v-else-if="detailData">
        <el-descriptions :column="2" border size="small" style="margin-bottom: 16px;">
          <el-descriptions-item label="昵称">{{ detailData.nick_name || '—' }}</el-descriptions-item>
          <el-descriptions-item label="手机号">{{ detailData.phone || '—' }}</el-descriptions-item>
          <el-descriptions-item label="POS会员卡号">{{ detailData.member_code || '—' }}</el-descriptions-item>
          <el-descriptions-item label="POS归属门店">{{ detailData.store_name || detailData.offline_store_name || '—' }}</el-descriptions-item>
          <el-descriptions-item label="小程序绑定门店" :span="2">{{ detailData.cs_store || '—' }}</el-descriptions-item>
          <el-descriptions-item label="申请时间">{{ detailData.apply_time || '—' }}</el-descriptions-item>
          <el-descriptions-item label="审核时间">{{ detailData.review_time || '—' }}</el-descriptions-item>
          <el-descriptions-item label="审核人">{{ detailData.review_by || '—' }}</el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag :type="statusTagType(detailData.status)" size="mini">{{ statusLabel(detailData.status) }}</el-tag>
          </el-descriptions-item>
        </el-descriptions>

        <div v-if="detailData.status === 'approved' || detailData.status === 'restored'" style="margin-bottom: 16px;">
          <div style="font-weight:bold;margin-bottom:8px;">执行明细</div>
          <el-descriptions :column="2" border size="small">
            <el-descriptions-item label="清理小程序积分记录">{{ detailData.integral_cleared || 0 }} 条</el-descriptions-item>
            <el-descriptions-item label="清理小程序兑换记录">{{ detailData.exchange_cleared || 0 }} 条</el-descriptions-item>
            <el-descriptions-item label="POS作废优惠券">{{ detailData.coupon_cancelled || 0 }} 张</el-descriptions-item>
            <el-descriptions-item label="POS作废状态">
              <el-tag :type="detailData.pos_cancel_status === 'success' ? 'success' : detailData.pos_cancel_status === 'failed' ? 'danger' : 'info'" size="mini">
                {{ detailData.pos_cancel_status === 'success' ? '成功' : detailData.pos_cancel_status === 'failed' ? '失败' : detailData.pos_cancel_status === 'none' ? '未执行' : '—' }}
              </el-tag>
            </el-descriptions-item>
          </el-descriptions>
        </div>

        <div v-if="detailData.pos_cancel_status === 'failed' && detailData.pos_last_error" style="margin-bottom: 16px;">
          <div style="font-weight:bold;margin-bottom:8px;color:#F56C6C;">POS错误信息</div>
          <el-alert type="error" :closable="false" show-icon>
            <template slot="title">
              <span>重试次数: {{ detailData.pos_retry_count || 0 }} / 3</span>
            </template>
            <template slot="default">
              <div style="word-break:break-all;">{{ detailData.pos_last_error }}</div>
            </template>
          </el-alert>
        </div>

        <div v-if="detailData.coupon_codes" style="margin-bottom: 16px;">
          <div style="font-weight:bold;margin-bottom:8px;">作废券码</div>
          <div style="background:#f5f7fa;padding:10px;border-radius:4px;font-size:12px;max-height:150px;overflow-y:auto;word-break:break-all;">
            {{ formatCouponCodes(detailData.coupon_codes) }}
          </div>
        </div>

        <div v-if="detailData.reject_reason">
          <div style="font-weight:bold;margin-bottom:8px;">{{ detailData.status === 'restored' ? '恢复原因' : '拒绝原因' }}</div>
          <div style="background:#f5f7fa;padding:10px;border-radius:4px;">{{ detailData.reject_reason }}</div>
        </div>
      </div>
      <span slot="footer">
        <el-button size="mini" @click="detailDialogVisible = false">关闭</el-button>
      </span>
    </el-dialog>

    <!-- 拒绝弹窗 -->
    <el-dialog
      title="拒绝失效申请"
      :visible.sync="rejectDialogVisible"
      width="500px"
      @close="resetRejectDialog"
    >
      <el-form ref="rejectFormRef" :model="rejectForm" :rules="rejectRules" label-position="top">
        <el-form-item label="拒绝原因" prop="reason">
          <el-input
            type="textarea"
            v-model="rejectForm.reason"
            :rows="4"
            placeholder="请输入拒绝原因 (至少10个字)"
            maxlength="500"
            show-word-limit
          />
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button size="mini" @click="rejectDialogVisible = false">取 消</el-button>
        <el-button
          size="mini"
          type="primary"
          :loading="btnLoading"
          @click="submitReject"
        >确认拒绝</el-button>
      </span>
    </el-dialog>

    <!-- 恢复弹窗 -->
    <el-dialog
      title="恢复已失效账户"
      :visible.sync="restoreDialogVisible"
      width="500px"
      @close="resetRestoreDialog"
    >
      <div style="margin-bottom: 15px;">
        <p>用户昵称: <strong>{{ currentRow.nick_name || '—' }}</strong></p>
        <p>手机号: <strong>{{ currentRow.phone || '—' }}</strong></p>
        <p>失效时间: <strong>{{ currentRow.review_time || '—' }}</strong></p>
        <p>清理小程序积分记录: <strong>{{ currentRow.integral_cleared || 0 }}</strong> 条</p>
        <p>清理小程序兑换记录: <strong>{{ currentRow.exchange_cleared || 0 }}</strong> 条</p>
        <p>专柜作废优惠券: <strong>{{ currentRow.coupon_cancelled || 0 }}</strong> 张
          <span v-if="currentRow.pos_cancel_status === 'failed'" style="color:#F56C6C;font-size:12px;"> (作废失败，实际未生效)</span>
          <span v-else-if="currentRow.pos_cancel_status === 'success'" style="color:#67C23A;font-size:12px;"> (已作废)</span>
        </p>
      </div>
      <el-alert
        title="注意: 恢复账户后, 已清理的小程序积分、兑换记录和已作废的专柜优惠券无法恢复"
        type="warning"
        :closable="false"
        show-icon
        style="margin-bottom: 15px;"
      />
      <el-form ref="restoreFormRef" :model="restoreForm" :rules="restoreRules" label-position="top">
        <el-form-item label="恢复原因" prop="reason">
          <el-input
            type="textarea"
            v-model="restoreForm.reason"
            :rows="3"
            placeholder="请输入恢复原因"
            maxlength="500"
            show-word-limit
          />
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button size="mini" @click="restoreDialogVisible = false">取 消</el-button>
        <el-button
          size="mini"
          type="success"
          :loading="btnLoading"
          @click="submitRestore"
        >确认恢复</el-button>
      </span>
    </el-dialog>
  </div>
</template>
<script>
import mrzzapi from '@/api/mrzzapi'
import XtTablePage from '_c/XtTablePage/index'
export default {
  name: 'userManage_deactivate_index',
  components: { XtTablePage },
  data() {
    return {
      total: 0,
      tableData: [],
      filterStatus: '',
      routeData: { name: 'userManage_deactivate_index' },
      pageOptions: {
        currpage: 1,
        pagesize: 10,
      },
      btnLoading: false,
      // 确认失效
      approveDialogVisible: false,
      approveConfirmText: '',
      // 拒绝
      rejectDialogVisible: false,
      rejectForm: {
        reason: '',
      },
      rejectRules: {
        reason: [
          { required: true, message: '请输入拒绝原因', trigger: 'blur' },
          { min: 10, message: '拒绝原因至少10个字', trigger: 'blur' },
        ],
      },
      // 恢复
      restoreDialogVisible: false,
      restoreForm: {
        reason: '',
      },
      restoreRules: {
        reason: [
          { required: true, message: '请输入恢复原因', trigger: 'blur' },
        ],
      },
      // 当前操作行
      currentRow: {},
      // 执行结果
      resultDialogVisible: false,
      resultData: {},
      // 详情
      detailDialogVisible: false,
      detailLoading: false,
      detailData: null,
    }
  },
  computed: {
    columns() {
      return [
        {
          title: 'ID',
          key: 'id',
          width: 80,
          align: 'center',
        },
        {
          title: '昵称',
          key: 'nick_name',
          minWidth: 150,
          align: 'center',
          formatter: function(row) {
            return row.nick_name && row.nick_name !== 'null'
              ? decodeURIComponent(row.nick_name)
              : '—'
          },
        },
        {
          title: '手机号',
          key: 'phone',
          width: 130,
          align: 'center',
          searchable: true,
          formatter: function(row) {
            return row.phone || '—'
          },
        },
        {
          title: 'POS会员卡号',
          key: 'member_code',
          minWidth: 150,
          align: 'center',
          formatter: function(row) {
            return row.member_code || '—'
          },
        },
        {
          title: 'POS归属门店',
          key: 'store_name',
          minWidth: 180,
          align: 'center',
          formatter: function(row) {
            return row.store_name || '—'
          },
        },
        {
          title: 'POS等级',
          key: 'pos_level',
          width: 100,
          align: 'center',
          formatter: function(row) {
            return row.pos_level || '—'
          },
        },
        {
          title: '小程序积分',
          key: 'fans_integral',
          width: 100,
          align: 'center',
          formatter: function(row) {
            return row.fans_integral != null ? row.fans_integral : '—'
          },
        },
        {
          title: 'POS积分',
          key: 'pos_points',
          width: 100,
          align: 'center',
          formatter: function(row) {
            return row.pos_points || '—'
          },
        },
        {
          title: '小程序积分记录',
          key: 'integral_record_count',
          width: 90,
          align: 'center',
          formatter: function(row) {
            return '<span style="color:#E6A23C">' + (row.integral_record_count || 0) + ' 条</span>'
          },
        },
        {
          title: '小程序兑换记录',
          key: 'exchange_record_count',
          width: 90,
          align: 'center',
          formatter: function(row) {
            return '<span style="color:#E6A23C">' + (row.exchange_record_count || 0) + ' 条</span>'
          },
        },
        {
          title: 'POS可用券数',
          key: 'pos_coupon_count',
          width: 90,
          align: 'center',
          formatter: function(row) {
            var count = row.pos_coupon_count || 0
            var color = count > 0 ? '#F56C6C' : '#909399'
            return '<span style="color:' + color + '">' + count + ' 张</span>'
          },
        },
        {
          title: '申请时间',
          key: 'apply_time',
          width: 170,
          align: 'center',
        },
        {
          title: '状态',
          key: 'status',
          width: 120,
          align: 'center',
          formatter: function(row) {
            const map = {
              pending: '<span class="status-tag status-tag--warning">待审核</span>',
              approved: '<span class="status-tag status-tag--danger">已失效</span>',
              rejected: '<span class="status-tag status-tag--info">已拒绝</span>',
              restored: '<span class="status-tag status-tag--success">已恢复</span>',
            }
            return map[row.status] || '<span>未知状态</span>'
          },
        },
        {
          title: 'POS券状态',
          key: 'pos_cancel_status',
          width: 120,
          align: 'center',
          formatter: function(row) {
            if (row.status !== 'approved') return '—'
            const map = {
              success: '<span style="color: #67C23A;">已作废</span>',
              failed: '<span style="color: #F56C6C;">作废失败</span>',
              none: '<span style="color: #909399;">未执行</span>',
            }
            return map[row.pos_cancel_status] || '—'
          },
        },
        {
          title: '审核时间',
          key: 'review_time',
          width: 170,
          align: 'center',
          formatter: function(row) {
            return row.review_time || '—'
          },
        },
        {
          title: '审核人',
          key: 'review_by',
          width: 100,
          align: 'center',
          formatter: function(row) {
            return row.review_by || '—'
          },
        },
        {
          title: '清理小程序积分',
          key: 'integral_cleared',
          width: 90,
          align: 'center',
          formatter: function(row) {
            return row.integral_cleared != null ? row.integral_cleared : '—'
          },
        },
        {
          title: '清理小程序兑换',
          key: 'exchange_cleared',
          width: 90,
          align: 'center',
          formatter: function(row) {
            return row.exchange_cleared != null ? row.exchange_cleared : '—'
          },
        },
        {
          title: 'POS作废券数',
          key: 'coupon_cancelled',
          width: 90,
          align: 'center',
          formatter: function(row) {
            return row.coupon_cancelled != null ? row.coupon_cancelled : '—'
          },
        },
        {
          title: '操作',
          key: 'handleBtn',
          width: 280,
          align: 'center',
          render: (h, params) => {
            const btns = []
            const row = params.row
            if (row.status === 'pending') {
              btns.push(h('el-button', {
                props: { size: 'mini', type: 'danger' },
                on: { click: () => this.openApproveDialog(row) },
              }, '确认失效'))
              btns.push(h('el-button', {
                props: { size: 'mini' },
                on: { click: () => this.openRejectDialog(row) },
              }, '拒绝'))
            }
            if (row.status === 'approved') {
              btns.push(h('el-button', {
                props: { size: 'mini', type: 'success' },
                on: { click: () => this.openRestoreDialog(row) },
              }, '恢复账户'))
              if (row.pos_cancel_status === 'failed') {
                btns.push(h('el-button', {
                  props: { size: 'mini', type: 'warning' },
                  on: { click: () => this.handleRetryPos(row) },
                }, '重试作废券'))
              }
            }
            btns.push(h('el-button', {
              props: { size: 'mini', type: 'info', plain: true },
              on: { click: () => this.openDetailDialog(row) },
            }, '详情'))
            return h('div', btns)
          },
        },
      ]
    },
  },
  created() {
    this.fetchData()
  },
  methods: {
    // 分页回调
    getData(val) {
      if (val) {
        this.pageOptions = val
        this.pageOptions.status = this.filterStatus || undefined
        this.fetchData()
      }
    },
    // 筛选状态变化
    refreshData() {
      this.pageOptions.currpage = 1
      this.pageOptions.status = this.filterStatus || undefined
      this.fetchData()
    },
    // 获取列表数据
    fetchData() {
      this.$store.commit('user/SET_TABLELOADING', true)
      const params = { ...this.pageOptions }
      if (!params.status) delete params.status
      mrzzapi._z.deactivateManage.getPageList(params).then((res) => {
        if (res.code === 1) {
          this.tableData = res.data.list || []
          this.total = res.data.total || 0
        }
      }).catch(() => {
        this.$message.error('获取失效申请列表失败')
      }).finally(() => {
        this.$store.commit('user/SET_TABLELOADING', false)
      })
    },
    // ===== 确认失效 =====
    openApproveDialog(row) {
      this.currentRow = { ...row }
      this.approveConfirmText = ''
      this.approveDialogVisible = true
    },
    resetApproveDialog() {
      this.approveConfirmText = ''
      this.currentRow = {}
    },
    submitApprove() {
      if (this.approveConfirmText !== '确认') return
      this.btnLoading = true
      mrzzapi._z.deactivateManage.approve({ id: this.currentRow.id, reviewBy: this.$store.state.user.userName }).then((res) => {
        if (res.code === 1) {
          this.approveDialogVisible = false
          this.resultData = {
            nickName: this.currentRow.nick_name,
            phone: this.currentRow.phone,
            integralCleared: res.data.integralCleared,
            exchangeCleared: res.data.exchangeCleared,
            posCancelStatus: res.data.posCancelStatus,
          }
          this.resultDialogVisible = true
          this.fetchData()
        } else {
          this.$message.error(res.msg || '操作失败')
        }
      }).catch(() => {
        this.$message.error('操作失败, 请重试')
      }).finally(() => {
        this.btnLoading = false
      })
    },
    // ===== 拒绝 =====
    openRejectDialog(row) {
      this.currentRow = { ...row }
      this.rejectForm.reason = ''
      this.rejectDialogVisible = true
    },
    resetRejectDialog() {
      this.rejectForm.reason = ''
      this.currentRow = {}
      this.$nextTick(() => {
        if (this.$refs.rejectFormRef) {
          this.$refs.rejectFormRef.clearValidate()
        }
      })
    },
    submitReject() {
      this.$refs.rejectFormRef.validate((valid) => {
        if (!valid) return
        this.btnLoading = true
        mrzzapi._z.deactivateManage.reject({
          id: this.currentRow.id,
          rejectReason: this.rejectForm.reason,
          reviewBy: this.$store.state.user.userName,
        }).then((res) => {
          if (res.code === 1) {
            this.$message.success('已拒绝该失效申请')
            this.rejectDialogVisible = false
            this.fetchData()
          } else {
            this.$message.error(res.msg || '操作失败')
          }
        }).catch(() => {
          this.$message.error('操作失败, 请重试')
        }).finally(() => {
          this.btnLoading = false
        })
      })
    },
    // ===== 恢复 =====
    openRestoreDialog(row) {
      this.currentRow = { ...row }
      this.restoreForm.reason = ''
      this.restoreDialogVisible = true
    },
    resetRestoreDialog() {
      this.restoreForm.reason = ''
      this.currentRow = {}
      this.$nextTick(() => {
        if (this.$refs.restoreFormRef) {
          this.$refs.restoreFormRef.clearValidate()
        }
      })
    },
    submitRestore() {
      this.$refs.restoreFormRef.validate((valid) => {
        if (!valid) return
        this.btnLoading = true
        mrzzapi._z.deactivateManage.restore({
          id: this.currentRow.id,
          restoreReason: this.restoreForm.reason,
          reviewBy: this.$store.state.user.userName,
        }).then((res) => {
          if (res.code === 1) {
            this.$message.success('已恢复该用户账户')
            this.restoreDialogVisible = false
            this.fetchData()
          } else {
            this.$message.error(res.msg || '操作失败')
          }
        }).catch(() => {
          this.$message.error('操作失败, 请重试')
        }).finally(() => {
          this.btnLoading = false
        })
      })
    },
    // ===== POS重试 =====
    // ===== 详情 =====
    openDetailDialog(row) {
      this.detailData = null
      this.detailLoading = true
      this.detailDialogVisible = true
      mrzzapi._z.deactivateManage.detail({ id: row.id }).then((res) => {
        if (res.code === 1) {
          this.detailData = res.data
        } else {
          this.$message.error(res.msg || '获取详情失败')
          this.detailDialogVisible = false
        }
      }).catch(() => {
        this.$message.error('获取详情失败')
        this.detailDialogVisible = false
      }).finally(() => {
        this.detailLoading = false
      })
    },
    statusTagType(status) {
      const map = { pending: 'warning', approved: 'danger', rejected: 'info', restored: 'success' }
      return map[status] || 'info'
    },
    statusLabel(status) {
      const map = { pending: '待审核', approved: '已失效', rejected: '已拒绝', restored: '已恢复' }
      return map[status] || '未知'
    },
    formatCouponCodes(codes) {
      try {
        const arr = JSON.parse(codes)
        return Array.isArray(arr) ? arr.join(', ') : codes
      } catch (e) {
        return codes
      }
    },
    // ===== POS重试 =====
    handleRetryPos(row) {
      this.$confirm('确认重试作废该用户的POS优惠券?', '提示', {
        confirmButtonText: '确认重试',
        cancelButtonText: '取消',
        type: 'warning',
      }).then(() => {
        this.btnLoading = true
        mrzzapi._z.deactivateManage.retryPosCoupons({ id: row.id }).then((res) => {
          if (res.code === 1) {
            this.$message.success('重试指令已发送')
            this.fetchData()
          } else {
            this.$message.error(res.msg || '重试失败')
          }
        }).catch(() => {
          this.$message.error('重试失败, 请稍后再试')
        }).finally(() => {
          this.btnLoading = false
        })
      }).catch(() => {})
    },
  },
}
</script>
<style lang="scss" scoped>
.app-container {
  padding: 20px;
}
.title {
  font-size: 18px;
  font-weight: bold;
  margin-bottom: 15px;
}
.result-header {
  margin-bottom: 16px;
  .result-user {
    font-size: 16px;
    font-weight: bold;
    margin-right: 10px;
  }
  .result-phone {
    color: #909399;
  }
}
.result-steps {
  .result-step {
    display: flex;
    align-items: center;
    padding: 10px 0;
    border-bottom: 1px solid #f0f0f0;
    i {
      margin-right: 10px;
      font-size: 18px;
    }
    &:last-child {
      border-bottom: none;
    }
  }
}
</style>
