<template>
  <el-drawer
    :visible.sync="visible"
    direction="rtl"
    size="720px"
    title="订单详情"
    :wrapper-closable="false"
    :destroy-on-close="true"
    custom-class="mall-order-detail__drawer"
    @close="reset"
  >
    <div v-loading="loading" class="mall-order-detail">
      <template v-if="detail && detail.order_no">
        <!-- Status strip -->
        <div class="mall-order-detail__status" :style="{ backgroundColor: statusBackground }">
          <span class="mall-order-detail__status-label">当前状态</span>
          <span class="mall-order-detail__status-value" :style="{ color: statusColor }">
            {{ statusText }}
          </span>
        </div>

        <!-- Basic info -->
        <section class="mall-order-detail__section">
          <h4 class="mall-order-detail__heading">订单信息</h4>
          <el-row :gutter="16">
            <el-col :span="12">
              <div class="mall-order-detail__kv">
                <label>订单号</label><span>{{ detail.order_no }}</span>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="mall-order-detail__kv">
                <label>收款商户</label>
                <span>{{ merchantLabel }}</span>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="mall-order-detail__kv">
                <label>发货方式</label>
                <span>{{ deliveryText }}</span>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="mall-order-detail__kv">
                <label>支付通道</label>
                <span>{{ detail.pay_channel === 'mock' ? '模拟支付' : '微信 V3' }}</span>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="mall-order-detail__kv">
                <label>订单金额</label>
                <span class="mall-order-detail__amount">¥{{ amountText }}</span>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="mall-order-detail__kv">
                <label>支付单号</label>
                <span>{{ detail.pay_trans_id || '-' }}</span>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="mall-order-detail__kv">
                <label>创建时间</label>
                <span>{{ detail.created_at ? formatTime(detail.created_at) : '-' }}</span>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="mall-order-detail__kv">
                <label>支付时间</label>
                <span>{{ detail.paid_at ? formatTime(detail.paid_at) : '-' }}</span>
              </div>
            </el-col>
          </el-row>
        </section>

        <!-- Items -->
        <section class="mall-order-detail__section">
          <h4 class="mall-order-detail__heading">商品清单</h4>
          <div
            v-for="(item, idx) in items"
            :key="item.id || idx"
            class="mall-order-detail__item"
          >
            <img
              v-if="item.cover_image"
              class="mall-order-detail__item-thumb"
              :src="item.cover_image"
              :alt="item.title"
            >
            <div class="mall-order-detail__item-main">
              <div class="mall-order-detail__item-title">{{ item.title || '-' }}</div>
              <div class="mall-order-detail__item-sub">
                单价 ¥{{ Number(item.price || 0).toFixed(2) }}
                · 数量 {{ Number(item.quantity || 0) }}
              </div>
            </div>
            <div class="mall-order-detail__item-total">
              ¥{{ Number(item.subtotal || item.price * item.quantity || 0).toFixed(2) }}
            </div>
          </div>
        </section>

        <!-- Delivery info -->
        <section v-if="Number(detail.delivery_type) === 2" class="mall-order-detail__section">
          <h4 class="mall-order-detail__heading">快递信息</h4>
          <div class="mall-order-detail__kv">
            <label>收件人</label>
            <span>{{ detail.receiver || '-' }} · {{ detail.mobile || '-' }}</span>
          </div>
          <div class="mall-order-detail__kv">
            <label>收货地址</label>
            <span>
              {{ detail.province }} {{ detail.city }} {{ detail.area }}
              {{ detail.address }}
            </span>
          </div>
          <div class="mall-order-detail__kv">
            <label>物流公司</label>
            <span>{{ detail.express_company || '-' }}</span>
          </div>
          <div class="mall-order-detail__kv">
            <label>物流单号</label>
            <span>{{ detail.express_no || '-' }}</span>
          </div>
        </section>

        <section v-if="Number(detail.delivery_type) === 1" class="mall-order-detail__section">
          <h4 class="mall-order-detail__heading">自提信息</h4>
          <div class="mall-order-detail__kv">
            <label>自提门店</label>
            <span>{{ detail.store_name || '-' }} (ID: {{ detail.store_id || '-' }})</span>
          </div>
          <div class="mall-order-detail__kv">
            <label>核销码</label>
            <span v-if="detail.verify_code" class="mall-order-detail__verify">
              {{ detail.verify_code }}
            </span>
            <span v-else>-</span>
          </div>
        </section>

        <!-- Refund, if any -->
        <section v-if="detail.refund" class="mall-order-detail__section">
          <h4 class="mall-order-detail__heading">退款信息</h4>
          <div class="mall-order-detail__kv">
            <label>退款单号</label><span>{{ detail.refund.refund_no }}</span>
          </div>
          <div class="mall-order-detail__kv">
            <label>退款金额</label>
            <span>¥{{ Number(detail.refund.amount || 0).toFixed(2) }}</span>
          </div>
          <div class="mall-order-detail__kv">
            <label>退款状态</label><span>{{ detail.refund.status }}</span>
          </div>
        </section>

        <!-- Ship form, when action=ship -->
        <section
          v-if="showShipForm"
          class="mall-order-detail__section mall-order-detail__ship"
        >
          <h4 class="mall-order-detail__heading">录入物流单号</h4>
          <el-form
            ref="shipFormRef"
            :model="shipForm"
            :rules="shipRules"
            label-width="110px"
          >
            <el-form-item label="物流公司" prop="express_company">
              <el-input
                v-model.trim="shipForm.express_company"
                placeholder="如 顺丰、京东、圆通..."
              />
            </el-form-item>
            <el-form-item label="物流单号" prop="express_no">
              <el-input
                v-model.trim="shipForm.express_no"
                placeholder="物流单号"
                maxlength="64"
              />
            </el-form-item>
          </el-form>
          <div class="mall-order-detail__actions">
            <el-button @click="cancelShip">取消</el-button>
            <el-button type="primary" :loading="shipping" @click="submitShip">
              确认发货
            </el-button>
          </div>
        </section>

        <div
          v-if="!showShipForm && detail.status === 'paid_pending_ship'"
          class="mall-order-detail__actions"
        >
          <el-button type="primary" @click="showShipForm = true">
            录入物流单号并发货
          </el-button>
        </div>
      </template>
    </div>
  </el-drawer>
</template>

<script>
import mall, {
  MERCHANT_LABEL,
  ORDER_STATUS_LABEL,
  ORDER_STATUS_COLOR
} from '@/api/mall'
import { formatDateTime } from '@/utils/utils.js'

export default {
  name: 'OrderDetail',
  data() {
    return {
      visible: false,
      loading: false,
      shipping: false,
      showShipForm: false,
      detail: {},
      items: [],
      shipForm: { express_company: '', express_no: '' },
      shipRules: {
        express_company: [
          { required: true, message: '请输入物流公司', trigger: 'blur' }
        ],
        express_no: [
          { required: true, message: '请输入物流单号', trigger: 'blur' }
        ]
      }
    }
  },
  computed: {
    merchantLabel() {
      return MERCHANT_LABEL[this.detail.merchant_code] || this.detail.merchant_code || '-'
    },
    statusText() {
      return ORDER_STATUS_LABEL[this.detail.status] || this.detail.status || '-'
    },
    statusColor() {
      return ORDER_STATUS_COLOR[this.detail.status] || '#909399'
    },
    statusBackground() {
      const base = ORDER_STATUS_COLOR[this.detail.status] || '#909399'
      return base + '14' // ~8% alpha in hex
    },
    deliveryText() {
      if (Number(this.detail.delivery_type) === 1) return '自提'
      if (Number(this.detail.delivery_type) === 2) return '快递'
      return '-'
    },
    amountText() {
      return Number(this.detail.amount || 0).toFixed(2)
    }
  },
  methods: {
    open(orderNo, opts) {
      const no = typeof orderNo === 'string' ? orderNo : (orderNo && orderNo.order_no)
      if (!no) {
        this.$message.error('订单号缺失')
        return
      }
      this.visible = true
      this.loading = true
      this.showShipForm = !!(opts && opts.action === 'ship')
      mall.order
        .detail({ order_no: no })
        .then((res) => {
          this.loading = false
          if (res && Number(res.code) === 1) {
            const d = res.data || {}
            this.detail = d.order || d
            this.items = d.items || (d.order && d.order.items) || []
          } else {
            this.$message.error((res && res.msg) || '获取详情失败')
          }
        })
        .catch(() => {
          this.loading = false
          this.$message.error('获取详情失败')
        })
    },
    submitShip() {
      // Closure-race skill: capture BEFORE async call
      const orderNo = this.detail.order_no
      const expressCompany = this.shipForm.express_company
      const expressNo = this.shipForm.express_no
      this.$refs.shipFormRef.validate((ok) => {
        if (!ok) return
        this.shipping = true
        mall.order
          .ship({
            order_no: orderNo,
            express_company: expressCompany,
            express_no: expressNo
          })
          .then((res) => {
            this.shipping = false
            if (res && Number(res.code) === 1) {
              this.$message.success('发货成功')
              this.showShipForm = false
              this.visible = false
              this.$emit('shipped', orderNo)
            } else {
              this.$message.error((res && res.msg) || '发货失败')
            }
          })
          .catch(() => {
            this.shipping = false
            this.$message.error('发货失败，请稍后重试')
          })
      })
    },
    cancelShip() {
      this.showShipForm = false
      this.shipForm = { express_company: '', express_no: '' }
    },
    formatTime(t) {
      return formatDateTime(t)
    },
    reset() {
      this.detail = {}
      this.items = []
      this.shipForm = { express_company: '', express_no: '' }
      this.showShipForm = false
    }
  }
}
</script>

<style lang="scss" scoped>
.mall-order-detail {
  padding: 0 24px 32px;
  .mall-order-detail__status {
    padding: 14px 18px;
    border-radius: 6px;
    margin-bottom: 16px;
    display: flex;
    align-items: center;
    gap: 10px;
    .mall-order-detail__status-label {
      font-size: 13px;
      color: #606266;
    }
    .mall-order-detail__status-value {
      font-size: 16px;
      font-weight: 600;
    }
  }
  .mall-order-detail__section {
    margin-bottom: 22px;
    padding-bottom: 18px;
    border-bottom: 1px solid #ebeef5;
    &:last-child {
      border-bottom: none;
    }
  }
  .mall-order-detail__heading {
    margin: 0 0 10px;
    font-size: 14px;
    color: #303133;
    font-weight: 600;
  }
  .mall-order-detail__kv {
    display: flex;
    padding: 4px 0;
    font-size: 13px;
    label {
      color: #909399;
      width: 84px;
      flex-shrink: 0;
    }
    span {
      color: #303133;
      flex: 1;
      word-break: break-all;
    }
  }
  .mall-order-detail__amount {
    color: #f56c6c;
    font-weight: 600;
    font-size: 15px;
  }
  .mall-order-detail__verify {
    font-family: Menlo, Consolas, monospace;
    font-size: 15px;
    background: #fdf6ec;
    color: #e6a23c;
    padding: 2px 8px;
    border-radius: 3px;
    letter-spacing: 2px;
  }
  .mall-order-detail__item {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 10px 0;
    border-bottom: 1px dashed #f0f0f0;
    &:last-child {
      border-bottom: none;
    }
    .mall-order-detail__item-thumb {
      width: 56px;
      height: 56px;
      border-radius: 4px;
      object-fit: cover;
      flex-shrink: 0;
    }
    .mall-order-detail__item-main {
      flex: 1;
    }
    .mall-order-detail__item-title {
      font-size: 13px;
      color: #303133;
    }
    .mall-order-detail__item-sub {
      font-size: 12px;
      color: #909399;
      margin-top: 2px;
    }
    .mall-order-detail__item-total {
      font-size: 13px;
      color: #303133;
    }
  }
  .mall-order-detail__ship {
    background: #fafcff;
    padding: 16px;
    border-radius: 6px;
    border: 1px solid #e4eaf7;
    border-bottom: 1px solid #e4eaf7;
  }
  .mall-order-detail__actions {
    display: flex;
    justify-content: flex-end;
    gap: 12px;
    margin-top: 12px;
  }
}
</style>
