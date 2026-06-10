<!-- refs ISSUE-167 转盘活动详情/编辑 -->
<template>
  <div class="goods_main">
    <div class="container" v-loading="boxLoading">
      <el-form ref="submitForm" :model="form" label-width="160px" :rules="formRules" :validate-on-rule-change="false" label-position="top" size="mini">
        <!-- ① 基础信息 -->
        <div class="section">
          <div class="section-title">① 基础信息</div>
          <el-row :gutter="20">
            <el-col :span="24">
              <el-form-item label="活动名称" prop="name">
                <el-input v-model="form.name" maxlength="200" />
              </el-form-item>
            </el-col>
            <el-col :span="14">
              <el-form-item label="开始 ~ 结束时间" prop="timeHorizon">
                <el-date-picker v-model="form.timeHorizon" type="datetimerange" range-separator="至" start-placeholder="开始" end-placeholder="结束" :default-time="['00:00:00', '23:59:59']" style="width:100%" />
              </el-form-item>
            </el-col>
            <el-col :span="10">
              <el-form-item label="上下线" prop="status">
                <el-radio v-model="form.status" label="online" border>上线</el-radio>
                <el-radio v-model="form.status" label="offline" border>不上线</el-radio>
              </el-form-item>
            </el-col>
            <el-col :span="14">
              <el-form-item label="参与人群">
                <el-radio v-model="form.allow_ba" :label="0" border>仅限粉丝（推荐）</el-radio>
                <el-radio v-model="form.allow_ba" :label="1" border>所有用户（含 BA / 未标记）</el-radio>
                <div class="form-tip">
                  <strong>仅限粉丝</strong>：只有 shopping_guide=2 的消费者能抽，BA 和未标记用户会被弹「仅限粉丝参与活动」拒绝。<br/>
                  <strong>所有用户</strong>：任何登录用户都能抽（兼容老 bhsl 1000 份单品券放开模式）。
                </div>
              </el-form-item>
            </el-col>
            <el-col :span="10">
              <el-form-item label="每用户可抽奖次数">
                <el-input-number v-model="form.max_lottery_per_user" :min="1" :max="1" size="mini" disabled />
                <div class="form-tip">当前固定 <strong>1 次/人</strong>。中奖即终结，不强制要求核销。如未来运营场景需要多次抽奖，需联系前端放开上限。</div>
              </el-form-item>
            </el-col>
          </el-row>
        </div>

        <!-- ② 奖品配置 -->
        <div class="section section-prize">
          <div class="section-title">② 奖品配置 <span class="section-sub">（点击格位编辑 / 中心格固定为抽奖按钮 / 保存会全量替换原配置）</span></div>
          <el-form-item prop="prizes" label="">
            <PrizeGridEditor v-model="form.prizes" :giftList="giftList" />
            <div class="form-tip">至少配 1 个真实奖品（非谢谢参与）。所有格位（含谢谢参与）<strong>概率之和必须 = 100%</strong>。例：A 奖品 20% + B 奖品 30% + 谢谢参与 50% = 100%。</div>
          </el-form-item>
        </div>

        <!-- ③ 页面视觉 -->
        <div class="section">
          <div class="section-title">③ 页面视觉 <span class="section-sub">（不填用默认）</span></div>

          <!-- 分组 1：整页背景 -->
          <div class="visual-group">
            <div class="visual-group-title">整页背景</div>
            <el-row :gutter="20">
              <el-col :span="24">
                <el-form-item label="活动主背景图">
                  <div class="upavatar-sized" style="--w:188px;--h:406px;">
                    <UpAvatar :action="uploadAction" v-model="form.bg_image" />
                  </div>
                  <div class="form-tip">小程序内 750×1624 rpx 整页背景 · 留空 = 默认 618 风格底图（建议手机竖屏 PNG/JPG）</div>
                </el-form-item>
              </el-col>
            </el-row>
          </div>

          <!-- 分组 2：顶部 logo 区 -->
          <div class="visual-group">
            <div class="visual-group-title">顶部 logo 区</div>
            <el-row :gutter="20">
              <el-col :span="24">
                <el-form-item label="顶部布局模式">
                  <el-radio-group v-model="form.top_layout_mode">
                    <el-radio label="multi" border>多图组合（3 张拼组 · 默认）</el-radio>
                    <el-radio label="single" border>单图覆盖（1 张大图）</el-radio>
                  </el-radio-group>
                  <div class="form-tip">默认多图 · 切换单图后需上传顶部大图 · 单图为空自动回退多图（AC-S1-7）</div>
                </el-form-item>
              </el-col>
              <el-col v-if="form.top_layout_mode === 'single'" :span="24">
                <el-form-item label="顶部大图" prop="top_combined_image">
                  <div class="upavatar-sized" style="--w:280px;--h:75px;">
                    <UpAvatar :action="uploadAction" v-model="form.top_combined_image" />
                  </div>
                  <div class="form-tip">小程序内 ~750×200 rpx · 一张图覆盖原 top-logo + top-x + top-618 三张拼组</div>
                </el-form-item>
              </el-col>
              <el-col v-else :span="24">
                <el-form-item label="顶部 618 logo" prop="top_618_image">
                  <div class="upavatar-sized" style="--w:165px;--h:120px;">
                    <UpAvatar :action="uploadAction" v-model="form.top_618_image" />
                  </div>
                  <div class="form-tip">小程序内 110×80 rpx · 未配置使用默认 bhsl/3.png（多图模式生效）</div>
                </el-form-item>
              </el-col>
            </el-row>
          </div>

          <!-- 分组 3：中部 slogan 区 -->
          <div class="visual-group">
            <div class="visual-group-title">中部 slogan 区</div>
            <el-row :gutter="20">
              <el-col :span="24">
                <el-form-item label="slogan 布局模式">
                  <el-radio-group v-model="form.slogan_layout_mode">
                    <el-radio label="multi" border>多图组合（英文 + 中文 上下两段 · 默认）</el-radio>
                    <el-radio label="single" border>单图覆盖（1 张合并图）</el-radio>
                  </el-radio-group>
                  <div class="form-tip">默认多图 · 切换单图后需上传合并图 · 单图为空自动回退多图</div>
                </el-form-item>
              </el-col>
              <el-col v-if="form.slogan_layout_mode === 'single'" :span="24">
                <el-form-item label="slogan 合并图" prop="slogan_combined_image">
                  <div class="upavatar-sized" style="--w:235px;--h:100px;">
                    <UpAvatar :action="uploadAction" v-model="form.slogan_combined_image" />
                  </div>
                  <div class="form-tip">小程序内 470×200 rpx · 一张图覆盖原英文 + 中文 slogan 两段</div>
                </el-form-item>
              </el-col>
              <template v-else>
                <el-col :span="12">
                  <el-form-item label="英文 slogan" prop="slogan_eng_image">
                    <div class="upavatar-sized" style="--w:235px;--h:62px;">
                      <UpAvatar :action="uploadAction" v-model="form.slogan_eng_image" />
                    </div>
                    <div class="form-tip">小程序内 470×124 rpx · 未配置使用默认 bhsl/6.png</div>
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="中文 slogan" prop="slogan_ch_image">
                    <div class="upavatar-sized" style="--w:251px;--h:30px;">
                      <UpAvatar :action="uploadAction" v-model="form.slogan_ch_image" />
                    </div>
                    <div class="form-tip">小程序内 251×30 rpx · 未配置使用默认 bhsl/1.png</div>
                  </el-form-item>
                </el-col>
              </template>
            </el-row>
          </div>

          <!-- 分组 4：中心装饰 -->
          <div class="visual-group">
            <div class="visual-group-title">中心装饰</div>
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="中心礼盒装饰图" prop="gift_box_image">
                  <div class="upavatar-sized" style="--w:200px;--h:194px;">
                    <UpAvatar :action="uploadAction" v-model="form.gift_box_image" />
                  </div>
                  <div class="form-tip">cssStyle=1 大礼盒 649×630 rpx / cssStyle=2 中心 300×292 rpx · 默认 bhsl/4.png</div>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="谢谢参与占位图" prop="thanks_cover_image">
                  <div class="upavatar-sized" style="--w:140px;--h:140px;">
                    <UpAvatar :action="uploadAction" v-model="form.thanks_cover_image" />
                  </div>
                  <div class="form-tip">小程序内 90×90 rpx 正方形 · 未中奖时显示 · 默认 bhsl/4.png</div>
                </el-form-item>
              </el-col>
            </el-row>
          </div>

          <!-- 分组 5：抢按钮 -->
          <div class="visual-group">
            <div class="visual-group-title">抢按钮</div>
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="抢按钮文案（外部 CTA）">
                  <el-input v-model="form.btn_text" maxlength="50" show-word-limit placeholder="留空默认显示「抢」" />
                  <div class="form-tip">cssStyle='1' 外部 CTA 大按钮文案 · 例：抢 / 开抢 / 立即抽奖</div>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="九宫格中心文案">
                  <el-input v-model="form.lottery_center_text" maxlength="20" show-word-limit placeholder="留空与「抢按钮文案」一致" />
                  <div class="form-tip">cssStyle='2' 九宫格中心小按钮 · fallback：center → btn_text → '抢'</div>
                </el-form-item>
              </el-col>
              <el-col :span="24">
                <el-form-item label="抢按钮颜色 + 字体 + 实时预览">
                  <div style="display:flex; align-items:center; gap:12px; flex-wrap:wrap;">
                    <template v-if="isGradient(form.btn_bg)">
                      <el-input v-model="form.btn_bg" placeholder="检测到渐变色 · 直接编辑文本或清空后重选基础色" style="width:280px;" />
                    </template>
                    <template v-else>
                      <el-color-picker v-model="form.btn_bg" show-alpha :predefine="['#ff5500','#e60012','#fa6d3c','#ff9900','#1890ff']" />
                    </template>
                    <el-radio-group v-model="form.btn_text_color" size="mini">
                      <el-radio-button label="">默认</el-radio-button>
                      <el-radio-button label="#ffffff">白字</el-radio-button>
                      <el-radio-button label="#000000">黑字</el-radio-button>
                    </el-radio-group>
                    <div class="btn-preview" style="display:inline-block; padding:8px 22px; border-radius:24px; font-size:14px; font-weight:600;" :style="{ background: form.btn_bg || '#e60012', color: form.btn_text_color || '#fff' }">{{ form.btn_text || '抢' }}</div>
                  </div>
                  <div v-if="isGradient(form.btn_bg)" class="form-tip" style="color:#e6a23c;">检测到渐变色，颜色选择器不支持。可直接编辑文本，或清空后用选择器选单色。</div>
                  <div class="form-tip">背景：<code>#ff5500</code> 橙红 / <code>#e60012</code> 大红 · 渐变色找前端。字体：默认（按主题）/ 白字 / 黑字。预览实时反映 cssStyle=1 外部 CTA + cssStyle=2 九宫格中心按钮。</div>
                </el-form-item>
              </el-col>
            </el-row>
          </div>

          <!-- 分组 6：活动规则（富文本） -->
          <div class="visual-group">
            <div class="visual-group-title">活动规则（小程序右上角入口弹窗展示）</div>
            <el-row :gutter="20">
              <el-col :span="24">
                <el-form-item label="活动规则富文本">
                  <x-editor v-model="form.activity_rule_richtext" editorClass="bhslLotteryRuleEditor" :isClear="false" />
                  <div class="form-tip">小程序右上角点击「规则」按钮后弹窗滚动展示。留空 = 不显示「规则」按钮。支持图文混排。</div>
                </el-form-item>
              </el-col>
            </el-row>
          </div>
        </div>

        <!-- ④ 分享配置 -->
        <div class="section">
          <div class="section-title">④ 分享配置 <span class="section-sub">（不填用默认）</span></div>
          <el-row :gutter="20">
            <el-col :span="24">
              <el-form-item label="分享标题">
                <el-input v-model="form.share_title" maxlength="200" placeholder="用户分享给好友/朋友圈时显示的标题" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="发给好友封面图（5:4 横图）">
                <UpAvatar :action="uploadAction" v-model="form.share_image" />
                <div class="form-tip">建议 500×400。</div>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="朋友圈封面图（1:1 方图）">
                <UpAvatar :action="uploadAction" v-model="form.share_timeline_image" />
                <div class="form-tip">建议 500×500。</div>
              </el-form-item>
            </el-col>
          </el-row>
        </div>

        <!-- ⑤ 高级（默认折叠） -->
        <el-collapse v-model="advancedOpen" class="section section-advanced">
          <el-collapse-item name="adv">
            <template slot="title">
              <span class="advanced-title">⑤ 高级配置（一般不用动 · 点击展开）</span>
            </template>
            <el-row :gutter="20">
              <el-col :span="24">
                <el-form-item label="中奖后&quot;去核销&quot;按钮跳转的小程序页">
                  <el-input v-model="form.verify_path" placeholder="默认 /pages/coupon/index?tab=gift" />
                  <div class="form-tip">一般不用改。如要改请找前端协助提供正确的页面路径。</div>
                </el-form-item>
              </el-col>
              <el-col :span="24">
                <el-form-item label="首屏运营弹窗标识">
                  <el-input v-model="form.popup_dialog_key" placeholder="一般留空。仅当本活动接入了运营弹窗中台时填写" />
                  <div class="form-tip">这不是"奖品弹窗"，而是用户首次进入页面时由运营弹窗中台弹出的公告/规则弹窗的活动标识。留空 = 不弹运营公告（推荐）。填值必须与已在弹窗中台配置的活动标识完全一致。</div>
                </el-form-item>
              </el-col>
            </el-row>
          </el-collapse-item>
        </el-collapse>
      </el-form>
    </div>
    <div class="footer">
      <span v-if="restoreFromDraft" class="draft-tip">已自动恢复上次未保存草稿</span>
      <el-button v-if="restoreFromDraft" size="medium" type="warning" plain icon="el-icon-delete" @click="discardDraft">清空草稿</el-button>
      <el-button type="success" size="medium" :loading="loading" @click="submitForm" icon="el-icon-check">{{ loading ? '提交中 ...' : '保 存' }}</el-button>
    </div>
  </div>
</template>

<script>
import mrzzapi from '@/api/mrzzapi'
import UpAvatar from '@/xtcomponents/xtComps/xUpAvatar'
import xEditor from '@/xtcomponents/xtComps/xEditor'
import PrizeGridEditor from './PrizeGridEditor.vue'
import { formatDateTime } from '@/utils/utils.js'

export default {
  components: { UpAvatar, PrizeGridEditor, xEditor },
  props: { actParams: { type: Object, default: () => ({}) } },
  data() {
    return {
      form: {
        id: '',
        name: '',
        timeHorizon: [],
        status: 'offline',
        bg_image: '',
        btn_bg: '',
        btn_text: '',
        // refs ISSUE-171/S1 top-logo 多/单图模式
        top_layout_mode: 'multi',
        top_combined_image: '',
        // refs ISSUE-171/S3 九宫格中心按钮文案独立字段
        lottery_center_text: '',
        // refs ISSUE-171/S1 followup slogan 多/单图模式
        slogan_layout_mode: 'multi',
        slogan_combined_image: '',
        // refs ISSUE-171/S4 followup 按钮字体颜色（默认空 = 按主题 / #ffffff 白字 / #000000 黑字）
        btn_text_color: '',
        // refs ISSUE-171/S5 活动规则富文本（小程序右上角入口弹窗滚动展示）
        activity_rule_richtext: '',
        share_title: '',
        share_image: '',
        share_timeline_image: '',
        top_618_image: '',
        slogan_eng_image: '',
        slogan_ch_image: '',
        gift_box_image: '',
        thanks_cover_image: '',
        popup_dialog_key: '',
        verify_path: '/pages/coupon/index?tab=gift',
        allow_ba: 0,
        max_lottery_per_user: 1,
        prizes: []
      },
      giftList: [],
      loading: false,
      boxLoading: false,
      uploadAction: this.$baseUrl + 'core/sys/upload',
      advancedOpen: [],
      // refs ISSUE-167 follow-up · 本地草稿缓存
      restoreFromDraft: false,
      detailLoaded: false
    }
  },
  computed: {
    draftKey() {
      return 'lotteryAct.edit.draft.' + (this.actParams && this.actParams.id ? this.actParams.id : 'none')
    },
    formRules() {
      return {
        name: [{ required: true, message: '请输入活动名称' }],
        timeHorizon: [{ required: true, message: '请选择开始结束时间' }],
        status: [{ required: true, message: '请选择上下线状态' }],
        prizes: [{ required: true, message: '请配置至少 1 个奖品', validator: (rule, value, callback) => {
          if (!value || value.length === 0) callback(new Error('请配置至少 1 个奖品'))
          else callback()
        } }]
      }
    }
  },
  watch: {
    form: {
      deep: true,
      handler() { if (this.detailLoaded) this.saveDraft() }
    },
    // refs ISSUE-171/S4 btn_bg 变化时检测 gradient，弹 message 提示
    'form.btn_bg'() { this.checkGradientWarning() }
  },
  created() {
    this.getGiftSelectList()
    this.getDetail()
  },
  mounted() {
    // refs ISSUE-171/S4 edit.vue 历史数据可能含 gradient 值，mounted 时检测；getDetail 异步回填后由 watch 兜底
    this.checkGradientWarning()
  },
  methods: {
    getGiftSelectList() {
      mrzzapi._z.lotteryAct.getMyGiftSelectList({}).then((res) => {
        if (res.err === 0) this.giftList = res.data.list || []
      })
    },
    getDetail() {
      if (!this.actParams.id) return
      this.boxLoading = true
      mrzzapi._z.lotteryAct.recordDetail({ id: this.actParams.id }).then((res) => {
        this.boxLoading = false
        if (res.err === 0) {
          const d = res.data
          this.form = {
            id: d.id,
            name: d.name,
            timeHorizon: [d.start_at, d.end_at],
            status: d.status,
            bg_image: d.bg_image || '',
            btn_bg: d.btn_bg || '',
            btn_text: d.btn_text || '',
            // refs ISSUE-171/S1+S4+S5 getDetail 回填 top/slogan 布局 + 按钮字色 + 规则富文本
            top_layout_mode: d.top_layout_mode || 'multi',
            top_combined_image: d.top_combined_image || '',
            slogan_layout_mode: d.slogan_layout_mode || 'multi',
            slogan_combined_image: d.slogan_combined_image || '',
            btn_text_color: d.btn_text_color || '',
            activity_rule_richtext: d.activity_rule_richtext || '',
            // refs ISSUE-171/S3 getDetail 回填九宫格中心文案
            lottery_center_text: d.lottery_center_text || '',
            share_title: d.share_title || '',
            share_image: d.share_image || '',
            share_timeline_image: d.share_timeline_image || '',
            top_618_image: d.top_618_image || '',
            slogan_eng_image: d.slogan_eng_image || '',
            slogan_ch_image: d.slogan_ch_image || '',
            gift_box_image: d.gift_box_image || '',
            thanks_cover_image: d.thanks_cover_image || '',
            popup_dialog_key: d.popup_dialog_key || '',
            verify_path: d.verify_path || '/pages/coupon/index?tab=gift',
            allow_ba: Number(d.allow_ba) || 0,
            max_lottery_per_user: Number(d.max_lottery_per_user) || 1,
            prizes: (d.prizes || []).map(p => ({
              grid_position: Number(p.grid_position),
              gift_id: p.gift_id || '',
              // thanks 可配 0% — 不能用 `|| 1` 静默改写
              weight: Number.isFinite(Number(p.weight)) ? Number(p.weight) : (Number(p.is_thanks) ? 0 : 1),
              is_thanks: Number(p.is_thanks) || 0
            }))
          }
          // refs ISSUE-167 follow-up · detail 加载完后再判断是否恢复 draft（draft 比远端 update_at 新才覆盖）
          this.$nextTick(() => {
            this.tryRestoreDraft(d.update_at)
            this.detailLoaded = true
          })
        }
      })
    },
    saveDraft() {
      try {
        localStorage.setItem(this.draftKey, JSON.stringify({ form: this.form, ts: Date.now() }))
      } catch (e) {}
    },
    tryRestoreDraft(remoteUpdateAt) {
      try {
        const raw = localStorage.getItem(this.draftKey)
        if (!raw) return
        const obj = JSON.parse(raw)
        if (!obj || !obj.form || !obj.ts) return
        // 比较：draft.ts > remote update_at 才用 draft，否则丢弃（服务端已被他人改）
        const remoteTs = remoteUpdateAt ? new Date(remoteUpdateAt.replace(/-/g, '/')).getTime() : 0
        if (obj.ts <= remoteTs) {
          this.clearDraft()
          return
        }
        this.form = Object.assign({}, this.form, obj.form)
        this.restoreFromDraft = true
        const at = new Date(obj.ts).toLocaleString()
        this.$notify({ title: '已恢复未保存草稿', message: `上次编辑时间：${at}。可点底部「清空草稿」放弃。`, type: 'info', duration: 4500 })
      } catch (e) {}
    },
    clearDraft() {
      try { localStorage.removeItem(this.draftKey) } catch (e) {}
    },
    discardDraft() {
      this.$confirm('确认放弃当前草稿、还原为后台最新版本？', '提示', { type: 'warning' }).then(() => {
        this.clearDraft()
        this.restoreFromDraft = false
        this.detailLoaded = false  // 阻止 reload 时 watch 触发存盘
        this.getDetail()
      }).catch(() => {})
    },
    submitForm() {
      this.$refs.submitForm.validate((valid) => {
        if (!valid) { this.$message.error('请填写必填项'); return }
        if (this.form.timeHorizon.length !== 2) { this.$message.error('请选择时间'); return }
        // 概率守卫：所有格位（含谢谢参与）weight(百分比) 之和必须 = 100
        const all = this.form.prizes || []
        const real = all.filter(p => !p.is_thanks)
        const sum = all.reduce((s, p) => s + (Number(p.weight) || 0), 0)
        if (all.length > 0 && sum !== 100) {
          this.$message.error(`所有格位概率之和必须 = 100%，当前为 ${sum}%`)
          return
        }
        if (this.form.status === 'online') {
          if (real.length === 0) { this.$message.error('上线时至少配 1 个真实奖品'); return }
          if (sum !== 100) { this.$message.error(`上线时所有格位概率之和必须 = 100%，当前为 ${sum}%`); return }
        }
        const obj = {
          id: this.form.id,
          name: this.form.name,
          start_at: formatDateTime(this.form.timeHorizon[0]),
          end_at: formatDateTime(this.form.timeHorizon[1]),
          status: this.form.status,
          bg_image: this.form.bg_image,
          btn_bg: this.form.btn_bg,
          btn_text: this.form.btn_text,
          // refs ISSUE-171/S1+S4+S5 update obj 加 top/slogan 布局 + lottery 中心文案 + 按钮字色 + 规则富文本
          top_layout_mode: this.form.top_layout_mode,
          top_combined_image: this.form.top_combined_image,
          slogan_layout_mode: this.form.slogan_layout_mode,
          slogan_combined_image: this.form.slogan_combined_image,
          lottery_center_text: this.form.lottery_center_text,
          btn_text_color: this.form.btn_text_color,
          activity_rule_richtext: this.form.activity_rule_richtext,
          share_title: this.form.share_title,
          share_image: this.form.share_image,
          share_timeline_image: this.form.share_timeline_image,
          top_618_image: this.form.top_618_image,
          slogan_eng_image: this.form.slogan_eng_image,
          slogan_ch_image: this.form.slogan_ch_image,
          gift_box_image: this.form.gift_box_image,
          thanks_cover_image: this.form.thanks_cover_image,
          popup_dialog_key: this.form.popup_dialog_key,
          verify_path: this.form.verify_path,
          allow_ba: this.form.allow_ba,
          max_lottery_per_user: this.form.max_lottery_per_user,
          prizes: this.form.prizes
        }
        this.loading = true
        mrzzapi._z.lotteryAct.updateRecord(obj).then((res) => {
          this.loading = false
          if (res.err === 0) {
            this.clearDraft()
            this.$message.success(res.msg || '保存成功')
            this.$emit('closeForm', true)
          } else {
            this.$message.error(res.msg || '保存失败')
          }
        })
      })
    },
    formatDateTime,
    // refs ISSUE-171/S4 历史 btn_bg 值可能是 linear-gradient(...) / radial-gradient(...) / conic-gradient(...) → el-color-picker 不支持，旁路 el-input
    isGradient(val) {
      return typeof val === 'string' && /^(linear|radial|conic)-gradient\(/i.test(val.trim())
    },
    // refs ISSUE-171/S4 检测渐变值时弹 message 提示运营，预览组件仍能渲染 gradient（浏览器原生支持）
    checkGradientWarning() {
      if (this.isGradient(this.form.btn_bg)) {
        this.$message.warning('检测到渐变色按钮背景，颜色选择器不支持渐变色，可直接编辑文本框或清空后重选基础色')
      }
    }
  }
}
</script>

<style scoped lang="scss">
.goods_main {
  flex: 1; min-height: 0; display: flex; flex-direction: column; overflow: hidden; padding: 0;
  .el-form-item { margin-bottom: 8px; }
  .el-form-item ::v-deep .el-form-item__label { padding-bottom: 2px; font-weight: 500; line-height: 1.4; }
  .el-form-item ::v-deep .el-input,
  .el-form-item ::v-deep .el-input__inner,
  .el-form-item ::v-deep .el-date-editor { width: 100%; }
  .form-tip { margin-top: 4px; font-size: 12px; line-height: 1.5; color: #909399;
    code { padding: 0 4px; background: #f4f4f5; border-radius: 3px; color: #e6a23c; font-family: Consolas, monospace; }
    strong { color: #606266; }
  }
  .container {
    flex: 1; min-height: 0; overflow-y: auto; padding: 16px 24px; background: #f5f7fa;
    &::-webkit-scrollbar { display: none; }
  }
  .footer {
    flex-shrink: 0; height: 64px; background: #fff; border-top: 1px solid #dcdfe6;
    display: flex; align-items: center; justify-content: flex-end; padding-right: 30px; gap: 10px;
    .draft-tip { font-size: 12px; color: #e6a23c; margin-right: 8px; }
  }
  .section {
    background: #fff;
    border-radius: 6px;
    padding: 14px 20px 8px;
    margin-bottom: 12px;
    border: 1px solid #ebeef5;
    .section-title {
      font-size: 14px; font-weight: 600; color: #409EFF;
      margin-bottom: 10px; padding-bottom: 8px;
      border-bottom: 1px dashed #ebeef5;
      .section-sub { font-size: 12px; font-weight: 400; color: #909399; margin-left: 6px; }
    }
  }
  .section-prize {
    background: #fafcff;
    border-color: #d9ecff;
    .section-title { color: #f56c6c; }
  }
  .section-advanced {
    background: #fff; border: 1px solid #ebeef5; border-radius: 6px;
    margin-bottom: 12px;
    ::v-deep .el-collapse-item__header { padding: 0 20px; height: 44px; line-height: 44px; border-bottom: none;
      &.is-active { border-bottom: 1px dashed #ebeef5; }
    }
    ::v-deep .el-collapse-item__wrap { border-bottom: none; }
    ::v-deep .el-collapse-item__content { padding: 6px 20px 8px; }
    .advanced-title { color: #909399; font-size: 13px; font-weight: 500; }
  }
}

/* refs ISSUE-171/S1 + 用户反馈：UpAvatar 按小程序内 wxss 实际宽高比展示，便于运营所见即所得 */
.upavatar-sized {
  width: var(--w);
  height: var(--h);
  ::v-deep .avatar-uploader,
  ::v-deep .avatar-uploader .el-upload,
  ::v-deep .avatar-uploader-icon,
  ::v-deep .avatar {
    width: var(--w) !important;
    height: var(--h) !important;
    line-height: var(--h) !important;
  }
  ::v-deep .avatar { object-fit: cover; }
}

/* refs ISSUE-171 用户反馈：③ 页面视觉按视觉位置分组排版（背景 → 顶部 → slogan → 中心装饰 → 抢按钮） */
.visual-group {
  margin-bottom: 16px;
  padding: 12px 16px 4px;
  background: #fafbfc;
  border: 1px solid #ebeef5;
  border-radius: 6px;
  .visual-group-title {
    font-size: 13px;
    font-weight: 600;
    color: #606266;
    margin-bottom: 12px;
    padding-bottom: 6px;
    border-bottom: 1px dashed #ebeef5;
  }
}
</style>
