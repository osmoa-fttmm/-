<template>
  <!-- Product create / edit dialog (drawer layout).
       Split out from index.vue to keep each concern focused. -->
  <el-drawer
    :visible.sync="visible"
    direction="rtl"
    size="680px"
    :title="dialogTitle"
    :wrapper-closable="false"
    :destroy-on-close="true"
    custom-class="mall-product-form__drawer"
    @close="handleClose"
  >
    <div v-loading="loading" class="mall-product-form">
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="120px"
        class="mall-product-form__body"
      >
        <el-divider content-position="left">基础信息</el-divider>

        <el-form-item label="商品名称" prop="title">
          <el-input
            v-model.trim="form.title"
            maxlength="128"
            show-word-limit
            placeholder="请输入商品名称"
          />
        </el-form-item>

        <el-form-item label="副标题 / 卖点">
          <el-input
            v-model.trim="form.subtitle"
            maxlength="255"
            placeholder="选填，展示在商品名下方"
          />
        </el-form-item>

        <el-form-item label="分类" prop="category_id">
          <el-select
            v-model="form.category_id"
            placeholder="请选择分类"
            filterable
            clearable
            style="width: 100%"
          >
            <el-option
              v-for="c in categoryOptions"
              :key="c.id"
              :label="c.name"
              :value="c.id"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="收款商户" prop="merchant_code">
          <el-select
            v-model="form.merchant_code"
            placeholder="请选择商户"
            style="width: 100%"
          >
            <el-option
              v-for="m in merchantOptions"
              :key="m.value"
              :label="m.label"
              :value="m.value"
            />
          </el-select>
          <div class="mall-product-form__hint">
            决定支付走向，绑定后购物车按商户拆单，下单后不可修改
          </div>
        </el-form-item>

        <el-form-item label="支付通道" prop="pay_channel">
          <el-radio-group v-model="form.pay_channel">
            <el-radio label="mock">模拟支付</el-radio>
            <el-radio label="wxpay_v3">微信 V3</el-radio>
          </el-radio-group>
          <div class="mall-product-form__hint">
            MVP 默认 mock；切换真实支付前需确认商户证书已上传到 wechatpay/{merchant_code}/
          </div>
        </el-form-item>

        <el-divider content-position="left">价格与库存</el-divider>

        <el-form-item label="售价 (¥)" prop="price">
          <el-input-number
            v-model="form.price"
            :min="0"
            :step="1"
            :precision="2"
            controls-position="right"
            style="width: 200px"
          />
        </el-form-item>

        <el-form-item label="划线价 (¥)">
          <el-input-number
            v-model="form.market_price"
            :min="0"
            :step="1"
            :precision="2"
            controls-position="right"
            style="width: 200px"
          />
          <span class="mall-product-form__hint">选填，展示为划线原价</span>
        </el-form-item>

        <el-form-item label="库存" prop="stock">
          <el-input-number
            v-model="form.stock"
            :min="0"
            :step="1"
            :precision="0"
            controls-position="right"
            style="width: 200px"
          />
        </el-form-item>

        <el-form-item label="排序">
          <el-input-number
            v-model="form.sort"
            :min="0"
            :step="10"
            :precision="0"
            controls-position="right"
            style="width: 200px"
          />
          <span class="mall-product-form__hint">数字越小越靠前</span>
        </el-form-item>

        <el-divider content-position="left">发货方式</el-divider>

        <el-form-item label="发货方式" prop="delivery_methods">
          <el-checkbox-group v-model="form.delivery_methods">
            <el-checkbox :label="1">自提</el-checkbox>
            <el-checkbox :label="2">快递</el-checkbox>
          </el-checkbox-group>
          <div class="mall-product-form__hint">
            至少勾选一项；两项都勾选表示「自提+快递」均可
          </div>
        </el-form-item>

        <el-divider content-position="left">商品图片</el-divider>

        <el-form-item label="主图 (列表缩略图)" prop="cover_image">
          <mall-image-uploader
            v-model="form.cover_image"
            :multiple="false"
            :min-resolution="[600, 600]"
            :recommended-resolution="[750, 750]"
            :max-size-kb="1024"
            usage="product_cover"
          />
        </el-form-item>

        <el-form-item label="轮播图 (详情页)" prop="images">
          <mall-image-uploader
            v-model="form.images"
            :multiple="true"
            :max-count="9"
            :min-resolution="[750, 750]"
            :recommended-resolution="[1080, 1080]"
            :max-size-kb="2048"
            usage="product_banner"
          />
        </el-form-item>

        <el-divider content-position="left">商品详情</el-divider>

        <el-form-item label="图文详情">
          <mall-rich-text v-model="form.detail_rich_text" :height="360" />
        </el-form-item>

        <el-divider content-position="left">订阅消息推送</el-divider>

        <el-form-item label="推送场景">
          <el-checkbox-group v-model="form.subscribe_events">
            <el-checkbox label="pay_success">支付成功</el-checkbox>
            <el-checkbox label="shipped">发货通知</el-checkbox>
            <el-checkbox label="verify_code_ready">核销码可用</el-checkbox>
            <el-checkbox label="refunded">退款到账</el-checkbox>
          </el-checkbox-group>
          <div class="mall-product-form__hint">
            前端侧预留入口；template_id 由全局配置 (application/extra/wechat_subscribe.php)；
            尚未申请的场景在推送时自动跳过并打日志，显示
            <span class="mall-product-form__placeholder">TODO_FILL_AFTER_APPLY</span>
          </div>
        </el-form-item>

        <el-divider content-position="left">状态</el-divider>

        <el-form-item label="上下架" prop="status">
          <el-switch
            v-model="form.status"
            :active-value="1"
            :inactive-value="0"
            active-text="上架"
            inactive-text="下架"
          />
        </el-form-item>
      </el-form>

      <div class="mall-product-form__footer">
        <el-button @click="visible = false">取 消</el-button>
        <el-button type="primary" :loading="saving" @click="handleSave">
          保 存
        </el-button>
      </div>
    </div>
  </el-drawer>
</template>

<script>
import mall, { MERCHANT_OPTIONS, fetchMerchantOptions } from '@/api/mall'
import MallImageUploader from '../components/MallImageUploader.vue'
import MallRichText from '../components/MallRichText.vue'

const buildInitialForm = () => ({
  id: '',
  title: '',
  subtitle: '',
  category_id: '',
  merchant_code: '',
  pay_channel: 'mock',
  price: 0,
  market_price: null,
  stock: 0,
  sort: 0,
  delivery_methods: [2], // default express only
  cover_image: '',
  images: [],
  detail_rich_text: '',
  subscribe_events: [],
  status: 0
})

export default {
  name: 'ProductForm',
  components: { MallImageUploader, MallRichText },
  props: {
    categoryOptions: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      visible: false,
      loading: false,
      saving: false,
      form: buildInitialForm(),
      merchantOptions: MERCHANT_OPTIONS,
      rules: {
        title: [{ required: true, message: '请输入商品名称', trigger: 'blur' }],
        category_id: [
          { required: true, message: '请选择分类', trigger: 'change' }
        ],
        merchant_code: [
          { required: true, message: '请选择收款商户', trigger: 'change' }
        ],
        price: [
          {
            required: true,
            validator: (rule, value, cb) => {
              if (value == null || Number(value) < 0) {
                return cb(new Error('请输入合法售价 (≥ 0)'))
              }
              cb()
            },
            trigger: 'blur'
          }
        ],
        stock: [
          { required: true, message: '请输入库存', trigger: 'blur' }
        ],
        delivery_methods: [
          {
            required: true,
            validator: (rule, value, cb) => {
              if (!Array.isArray(value) || value.length === 0) {
                return cb(new Error('至少选择一种发货方式'))
              }
              cb()
            },
            trigger: 'change'
          }
        ],
        cover_image: [
          { required: true, message: '请上传主图', trigger: 'change' }
        ]
      }
    }
  },
  computed: {
    dialogTitle() {
      return this.form.id ? '编辑商品' : '新增商品'
    }
  },
  methods: {
    open(id) {
      this.form = buildInitialForm()
      this.visible = true
      this.loadMerchantOptions()
      if (id) {
        this.fetchDetail(id)
      }
    },
    loadMerchantOptions() {
      // ISSUE-105 — runtime fetch so disabled merchants disappear from the
      // dropdown and newly-added merchants appear without frontend redeploy.
      // Falls back to MERCHANT_OPTIONS internally on API failure.
      fetchMerchantOptions().then((opts) => {
        if (Array.isArray(opts) && opts.length) {
          this.merchantOptions = opts
        }
      })
    },
    fetchDetail(id) {
      this.loading = true
      mall.product
        .detail({ id })
        .then((res) => {
          this.loading = false
          if (res && Number(res.code) === 1) {
            this.applyDetail(res.data || {})
          } else {
            this.$message.error((res && res.msg) || '获取商品详情失败')
            this.visible = false
          }
        })
        .catch(() => {
          this.loading = false
          this.$message.error('获取商品详情失败')
          this.visible = false
        })
    },
    applyDetail(d) {
      const bitmask = Number(d.delivery_type) || 0
      const methods = []
      if (bitmask & 1) methods.push(1)
      if (bitmask & 2) methods.push(2)
      const events = Array.isArray(d.subscribe_events) ? d.subscribe_events : []
      this.form = {
        id: d.id || '',
        title: d.title || '',
        subtitle: d.subtitle || '',
        category_id: d.category_id || '',
        merchant_code: d.merchant_code || '',
        pay_channel: d.pay_channel || 'mock',
        // Guard against NaN (skill: vue-number-formatter-nan)
        price: Number(d.price || 0),
        market_price: d.market_price != null ? Number(d.market_price) : null,
        stock: Number(d.stock || 0),
        sort: Number(d.sort || 0),
        delivery_methods: methods.length ? methods : [2],
        cover_image: d.cover_image || '',
        images: Array.isArray(d.images) ? d.images.filter(Boolean) : [],
        detail_rich_text: d.detail_rich_text || '',
        subscribe_events: events,
        status: Number(d.status) === 1 ? 1 : 0
      }
    },
    buildPayload() {
      const deliveryBitmask = (this.form.delivery_methods || []).reduce(
        (sum, v) => sum | Number(v),
        0
      )
      return {
        id: this.form.id || undefined,
        title: this.form.title,
        subtitle: this.form.subtitle || '',
        category_id: this.form.category_id,
        merchant_code: this.form.merchant_code,
        pay_channel: this.form.pay_channel || 'mock',
        price: Number(this.form.price || 0).toFixed(2),
        market_price:
          this.form.market_price != null && this.form.market_price !== ''
            ? Number(this.form.market_price).toFixed(2)
            : null,
        stock: Number(this.form.stock) || 0,
        sort: Number(this.form.sort) || 0,
        delivery_type: deliveryBitmask,
        cover_image: this.form.cover_image || '',
        images: this.form.images || [],
        detail_rich_text: this.form.detail_rich_text || '',
        subscribe_events: this.form.subscribe_events || [],
        status: Number(this.form.status) ? 1 : 0
      }
    },
    handleSave() {
      this.$refs.formRef.validate((ok) => {
        if (!ok) {
          this.$message.warning('请完成必填项')
          return
        }
        const payload = this.buildPayload()
        this.saving = true
        mall.product
          .save(payload)
          .then((res) => {
            this.saving = false
            if (res && Number(res.code) === 1) {
              this.$message.success('保存成功')
              this.visible = false
              this.$emit('saved')
            } else {
              this.$message.error((res && res.msg) || '保存失败')
            }
          })
          .catch(() => {
            this.saving = false
            this.$message.error('保存失败，请稍后重试')
          })
      })
    },
    handleClose() {
      if (this.$refs.formRef) this.$refs.formRef.clearValidate()
      this.form = buildInitialForm()
    }
  }
}
</script>

<style lang="scss" scoped>
.mall-product-form {
  padding: 0 24px 80px;
  .mall-product-form__body {
    padding-bottom: 24px;
  }
  .mall-product-form__hint {
    font-size: 12px;
    color: #909399;
    line-height: 1.6;
    margin-top: 2px;
  }
  .mall-product-form__placeholder {
    font-family: Menlo, Consolas, monospace;
    font-size: 11px;
    background: #fdf6ec;
    color: #e6a23c;
    padding: 1px 5px;
    border-radius: 3px;
  }
  .mall-product-form__footer {
    position: fixed;
    bottom: 0;
    right: 0;
    width: 680px;
    background: #fff;
    border-top: 1px solid #ebeef5;
    padding: 12px 24px;
    display: flex;
    justify-content: flex-end;
    gap: 12px;
    z-index: 10;
  }
}

::v-deep .mall-product-form__drawer {
  .el-drawer__body {
    overflow: auto;
  }
  .el-divider--horizontal {
    margin: 16px 0 20px;
  }
  .el-divider__text {
    color: #606266;
    font-weight: 500;
  }
}
</style>
