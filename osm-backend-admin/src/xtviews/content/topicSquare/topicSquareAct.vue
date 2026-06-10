<template>
  <div class="addlive_main">
    <el-drawer
      :visible.sync="drawerDialog"
      direction="rtl"
      width="30"
      :title="title"
      :wrapperClosable="false"
      :destroy-on-close="true"
      :modal="true"
      custom-class="draw_dialog"
      @close="clearForm"
    >
      <el-form
        label-position="top"
        :model="form"
        :rules="fieldRules"
        ref="submitForm"
        class="submitForm"
        v-loading="formLoading"
      >
        <el-form-item label="话题标题" prop="title">
          <el-input
            v-model="form.title"
            placeholder="请输入话题标题"
            size="small"
          ></el-input>
        </el-form-item>
        <el-form-item label="话题副标题" prop="subtitle">
          <el-input
            v-model="form.subtitle"
            placeholder="请输入话题副标题"
            size="small"
          ></el-input>
        </el-form-item>
        <el-form-item label="话题简介" prop="topicIntro">
          <el-input
            v-model="form.topicIntro"
            type="textarea"
            :rows="4"
            placeholder="请输入话题简介"
            size="small"
          ></el-input>
        </el-form-item>
        <div style="margin-bottom: 10px">
          <el-form-item
            label="千人千面模板名称"
            label-width="190px"
            prop="templateId"
          >
            <el-select
              v-model="form.templateId"
              placeholder="请选择千人千面模板"
              size="small"
              filterable
              clearable
              :disabled="isShowFooter"
              style="width: 100%"
            >
              <el-option
                v-for="ele in templateList"
                :key="ele.value"
                :label="ele.label"
                :value="ele.value"
              ></el-option>
            </el-select>
          </el-form-item>
        </div>
        <el-row>
          <el-col :span="16" style="padding-left: 0">
            <el-form-item label="千人千面模板ID" label-width="190px" required>
              <div class="disableInput empty gray">
                {{ form.templateId }}
              </div>
            </el-form-item>
          </el-col>
          <el-col :span="7" :offset="1" style="margin-top: 47px">
            <el-button type="primary" size="mini" @click="seeTemConfig"
              >查看模板配置</el-button
            >
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="24">
              <el-form-item
                label="不满足参与条件进入是否跳转到企业微信二维码落地页"
                prop="isJumpWechatQrCode"
              >
                <el-col :span="24">
                  <el-radio-group v-model="form.isJumpWechatQrCode">
                    <el-radio label="1"> 是 </el-radio>
                    <el-radio label="2"> 否 </el-radio>
                  </el-radio-group>
                </el-col>
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item
                label="企业微信客户群编组名称"
              >
                <el-col :span="16">
                  <el-select
                    size="small"
                    class="w100"
                    clearable
                    v-model="form.customerBaseId"
                    placeholder="请选择企业微信客户群编组名称"
                  >
                    <el-option
                      v-for="ele in chatGroupList"
                      :key="ele.value"
                      :label="ele.label"
                      :value="ele.value"
                    >
                    </el-option>
                  </el-select>
                </el-col>
                <el-col :span="4" :offset="1">
                  <el-button type="primary" size="mini" @click="seeGroupConfig"
                    >编组预览</el-button
                  >
                </el-col>
              </el-form-item>
            </el-col>
        </el-row>
        <el-form-item label="是否奖励珍珠币" prop="isRewardIntegral">
          <el-radio-group v-model="form.isRewardIntegral">
            <el-radio label="1"> 不奖励 </el-radio>
            <el-radio label="2"> 奖励 </el-radio>
          </el-radio-group>
        </el-form-item>
        <template v-if="form.isRewardIntegral == 2">
          <el-form-item label="奖励方式" prop="rewardType">
            <el-radio-group v-model="form.rewardType">
              <el-radio label="1"> 达到一定量 </el-radio>
              <el-radio label="2"> 每次发文 </el-radio>
              <el-radio label="3"> 首次发文 </el-radio>
            </el-radio-group>
          </el-form-item>
          <el-form-item
            label="完成数量"
            prop="completeNumber"
            v-if="form.rewardType == 1"
          >
            <el-input
              v-model.number="form.completeNumber"
              placeholder="请输入"
              size="small"
            ></el-input>
          </el-form-item>
          <el-form-item label="奖励珍珠币数量" prop="integral">
            <el-input
              v-model.number="form.integral"
              placeholder="请输入"
              size="small"
            ></el-input>
          </el-form-item>
        </template>
        <el-form-item label="话题优先展示值（越⼤越靠前，默认为0）" prop="sort">
          <el-input
            v-model="form.sort"
            placeholder="请输入话题优先展示值"
            size="small"
          ></el-input>
        </el-form-item>

        <!-- ==================== 笔记规则与积分（话题级覆盖） ==================== -->
        <!-- PRD ISSUE-104 §7 Web 后台交互规格 -->
        <div class="topic-rules-section">
          <div class="topic-rules-divider"></div>
          <h4 class="topic-rules-title">笔记规则与积分（话题级覆盖）</h4>
          <p class="topic-rules-hint">
            以下规则仅控制"话题级发帖门槛 + 点赞/评论给点赞/评论者送币"，不影响上方"奖励珍珠币"（作者发稿奖励）。
          </p>

          <el-collapse v-model="activeRuleGroups">
            <!-- 分组 1：笔记内容要求 -->
            <el-collapse-item title="笔记内容要求" name="content">
              <el-form-item label="图片数下限" prop="minImageCount">
                <el-input-number
                  v-model="form.minImageCount"
                  :min="0"
                  :max="9"
                  :step="1"
                  size="small"
                  controls-position="right"
                  placeholder="默认 0（不限制）"
                />
                <span class="unit-label">张</span>
                <div class="field-help">
                  发笔记时至少需要上传的图片张数，取值 0-9；0 表示不限制，沿用全局最小 1 张图兜底
                </div>
              </el-form-item>

              <el-form-item label="图片要求文案" prop="imageRequirementText">
                <el-input
                  v-model="form.imageRequirementText"
                  type="textarea"
                  :rows="3"
                  maxlength="200"
                  show-word-limit
                  size="small"
                  :disabled="!(form.minImageCount > 0)"
                  :placeholder="
                    form.minImageCount > 0
                      ? '例如：必须包含产品正面特写 1 张 + 使用场景图 2 张'
                      : '请先设置图片数下限'
                  "
                />
                <div class="field-help">
                  可选，最多 200 字。填写后小程序发笔记时会在图片上传区置顶展示；留空则显示默认"最少 X 张图"提示；支持 emoji；禁止 HTML 标签与换行
                </div>
              </el-form-item>

              <el-form-item label="文案字数下限" prop="minContentLength">
                <el-input-number
                  v-model="form.minContentLength"
                  :min="0"
                  :max="1000"
                  :step="1"
                  size="small"
                  controls-position="right"
                  placeholder="默认 0（不限制）"
                />
                <span class="unit-label">字</span>
                <div class="field-help">
                  笔记正文至少需要的字符数，取值 0-1000；0 表示不限制
                </div>
              </el-form-item>
            </el-collapse-item>

            <!-- 分组 2：发帖次数限制 -->
            <el-collapse-item title="发帖次数限制" name="post">
              <el-form-item label="每用户发帖上限" prop="maxPostsPerUser">
                <el-input-number
                  v-model="form.maxPostsPerUser"
                  :min="0"
                  :max="999"
                  :step="1"
                  size="small"
                  controls-position="right"
                  placeholder="默认 0（不限制）"
                />
                <span class="unit-label">条</span>
                <div class="field-help">
                  同一用户在该话题下累计可发布的笔记数；0 表示不限制；达到上限后该用户从所有入口进话题发稿页均会被拦截
                </div>
              </el-form-item>
            </el-collapse-item>

            <!-- 分组 3：积分配置 -->
            <el-collapse-item title="积分配置" name="integral">
              <!-- 点赞积分（三态：NULL/0/正整数） -->
              <!-- PRD §7.4.1 v1.4.1 硬规定：必须用 <el-input type="number">，禁用 <el-input-number>
                   原因：<el-input-number> 的 clearable/清空会把值吞成 0 丢失 NULL 语义 -->
              <el-form-item prop="likeIntegralOverride" class="tri-state-item">
                <template slot="label">
                  <span>点赞积分（覆盖）</span>
                  <el-tooltip placement="top" effect="dark">
                    <div slot="content">
                      <div>留空：沿用全局（当前 1 币）</div>
                      <div>填 0：本话题不发币</div>
                      <div>填正整数 N：覆盖全局发 N 币</div>
                    </div>
                    <i class="el-icon-question tooltip-icon"></i>
                  </el-tooltip>
                </template>
                <el-input
                  type="number"
                  :value="form.likeIntegralOverride == null ? '' : form.likeIntegralOverride"
                  placeholder="留空=沿用全局"
                  size="small"
                  :min="0"
                  :max="99999"
                  class="tri-state-input"
                  @input="val => handleTriStateInput('likeIntegralOverride', val)"
                  @blur="e => handleTriStateBlur('likeIntegralOverride', e)"
                />
                <span class="unit-label">币</span>
                <el-button
                  type="text"
                  size="mini"
                  class="clear-btn"
                  @click="form.likeIntegralOverride = null"
                >
                  清空（沿用全局）
                </el-button>
                <div class="field-help">
                  单次点赞用户获得的珍珠币数；留空表示沿用全局默认值（当前 1 币）；填 0 表示该话题点赞明确不发币；填正整数 N 表示该话题点赞发 N 币
                </div>
              </el-form-item>

              <!-- 评论积分（三态：NULL/0/正整数） -->
              <!-- PRD §7.4.1 v1.4.1 硬规定：必须用 <el-input type="number">，禁用 <el-input-number> -->
              <el-form-item prop="commentIntegralOverride" class="tri-state-item">
                <template slot="label">
                  <span>评论积分（覆盖）</span>
                  <el-tooltip placement="top" effect="dark">
                    <div slot="content">
                      <div>留空：沿用全局（osm_frequency_score 规则）</div>
                      <div>填 0：本话题不发币</div>
                      <div>填正整数 N：覆盖全局发 N 币</div>
                    </div>
                    <i class="el-icon-question tooltip-icon"></i>
                  </el-tooltip>
                </template>
                <el-input
                  type="number"
                  :value="form.commentIntegralOverride == null ? '' : form.commentIntegralOverride"
                  placeholder="留空=沿用全局"
                  size="small"
                  :min="0"
                  :max="99999"
                  class="tri-state-input"
                  @input="val => handleTriStateInput('commentIntegralOverride', val)"
                  @blur="e => handleTriStateBlur('commentIntegralOverride', e)"
                />
                <span class="unit-label">币</span>
                <el-button
                  type="text"
                  size="mini"
                  class="clear-btn"
                  @click="form.commentIntegralOverride = null"
                >
                  清空（沿用全局）
                </el-button>
                <div class="field-help">
                  单次评论用户获得的珍珠币数；留空表示沿用全局规则；填 0 表示该话题评论明确不发币；填正整数 N 表示该话题评论发 N 币
                </div>
              </el-form-item>

              <el-form-item label="每笔记点赞积分上限" prop="maxLikesPerUserPerNote">
                <el-input-number
                  v-model="form.maxLikesPerUserPerNote"
                  :min="0"
                  :max="999"
                  :step="1"
                  size="small"
                  controls-position="right"
                  placeholder="默认 0（不限制）"
                />
                <span class="unit-label">次</span>
                <div class="field-help">
                  同一用户对该话题下同一篇笔记最多可累计获得积分的点赞次数；0 表示不限制；达上限后点赞操作仍可执行但不再发币
                </div>
              </el-form-item>

              <!-- ISSUE-104 v1.5 字段 9：话题级累计点赞笔记上限（与上方"每笔记点赞积分上限"为笔记级/话题级并列关系） -->
              <el-form-item label="话题累计点赞笔记上限" prop="maxLikeRewardsPerUserPerTopic">
                <el-input-number
                  v-model="form.maxLikeRewardsPerUserPerTopic"
                  :min="0"
                  :max="999"
                  :step="1"
                  size="small"
                  controls-position="right"
                  placeholder="0 = 不限"
                />
                <span class="unit-label">篇</span>
                <div class="field-help">
                  用户在此话题下最多从 N 篇笔记通过点赞获得积分；0 不限；达上限后新笔记首次点赞不再发币
                </div>
              </el-form-item>

              <el-form-item label="每笔记评论奖励上限" prop="maxCommentRewardsPerUserPerNote">
                <el-input-number
                  v-model="form.maxCommentRewardsPerUserPerNote"
                  :min="0"
                  :max="999"
                  :step="1"
                  size="small"
                  controls-position="right"
                  placeholder="默认 0（不限制）"
                />
                <span class="unit-label">次</span>
                <div class="field-help">
                  同一用户对该话题下同一篇笔记最多可获得积分的评论次数；评论行为本身不受限制（仍可写），仅限制发币次数；0 表示不限制；不影响每日累计奖励
                </div>
              </el-form-item>

              <!-- ISSUE-104 v1.5 字段 10：话题级累计评论奖励次数上限（与上方"每笔记评论奖励上限"为笔记级/话题级并列关系） -->
              <el-form-item label="话题累计评论奖励次数上限" prop="maxCommentRewardsPerUserPerTopic">
                <el-input-number
                  v-model="form.maxCommentRewardsPerUserPerTopic"
                  :min="0"
                  :max="999"
                  :step="1"
                  size="small"
                  controls-position="right"
                  placeholder="0 = 不限"
                />
                <span class="unit-label">次</span>
                <div class="field-help">
                  用户在此话题下最多获得 N 次评论积分；0 不限；达上限后评论仍可写但不再发币；不影响每日 10 评论奖励
                </div>
              </el-form-item>

              <!-- ISSUE-104 v1.6 字段 11：每人每笔记评论次数上限（行为次数，与字段 maxCommentRewardsPerUserPerNote "奖励次数"成对，区分"行为 vs 奖励"） -->
              <el-form-item label="每人每笔记评论次数上限" prop="maxCommentsPerUserPerNote">
                <el-input-number
                  v-model="form.maxCommentsPerUserPerNote"
                  :min="0"
                  :max="999"
                  :step="1"
                  size="small"
                  controls-position="right"
                  placeholder="0 = 不限"
                />
                <span class="unit-label">次</span>
                <div class="field-help">
                  用户在此话题下对同一笔记最多可评论 N 次；0 不限；达上限后提交评论会被后端拦截
                </div>
              </el-form-item>

              <!-- ISSUE-104 v1.6 字段 12：话题累计评论次数上限（行为次数，与字段 maxCommentRewardsPerUserPerTopic "奖励次数"成对） -->
              <el-form-item label="话题累计评论次数上限" prop="maxCommentsPerUserPerTopic">
                <el-input-number
                  v-model="form.maxCommentsPerUserPerTopic"
                  :min="0"
                  :max="9999"
                  :step="1"
                  size="small"
                  controls-position="right"
                  placeholder="0 = 不限"
                />
                <span class="unit-label">次</span>
                <div class="field-help">
                  用户在此话题下累计最多评论 N 次；0 不限
                </div>
              </el-form-item>
            </el-collapse-item>
          </el-collapse>
        </div>
        <!-- ==================== 笔记规则与积分 END ==================== -->
        <el-form-item
          label="广场展示封面(尺寸210*210)"
          label-width="190px"
          prop="coverImage"
        >
          <UpAvatar
            :action="$baseUrl + 'core/sys/upload'"
            @input="upAvatarSuccess($event, 'coverImage')"
            :value="form.coverImage"
          />
        </el-form-item>
        <el-form-item
          label="详情展示封面(尺寸750*384)"
          label-width="190px"
          prop="picture"
        >
          <UpAvatar
            :action="$baseUrl + 'core/sys/upload'"
            @input="upAvatarSuccess($event, 'picture')"
            :value="form.picture"
          />
        </el-form-item>
        <el-form-item label="开始结束时间" prop="activityTime">
          <el-date-picker
            v-model="form.activityTime"
            type="datetimerange"
            size="small"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="yyyy-MM-dd HH:mm:ss"
            @change="changeTime"
          >
          </el-date-picker>
        </el-form-item>
        <el-form-item label="是否展示在小程序端" prop="status">
          <el-radio-group v-model="form.status">
            <el-radio label="1"> 上线 </el-radio>
            <el-radio label="2"> 下线 </el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <div class="demo_drawer__footer">
        <el-button size="small" @click="drawerDialog = false">取 消</el-button>
        <el-button
          size="small"
          type="primary"
          :loading="loading"
          @click="submitForm"
        >
          {{ loading ? "提交中 ..." : "提 交" }}
        </el-button>
      </div>
    </el-drawer>
    <TemDialog ref="temDialogRef" />
    <GroupDialog ref="groupDialogRef" :groupData="groupData" />
  </div>
</template>

<script>
import subapi from "@/api/subapi";
import TemDialog from "@/xtcomponents/DrawDialog/templateDialog.vue";
import UpAvatar from "@/xtcomponents/xtComps/xUpAvatar";
import GroupDialog from "@/xtcomponents/DrawDialog/wxGroupDialog.vue";
export default {
  name: "DrawDialog",
  props: {
    // 是否展示底部提交栏(编辑/查看)
    isShowFooter: {
      type: Boolean,
      default: () => false,
    },
    title: {
      type: String,
      default: "",
    },
  },
  data() {
    return {
      drawerDialog: false,
      loading: false,
      form: {
        title: "",
        subtitle: "",
        topicIntro: "",
        coverImage: "",
        picture: "",
        status: "",
        activityTime: [],
        sort: "",
        isRewardIntegral:'1',
        templateId: "",
        isJumpWechatQrCode: "",
        customerBaseId: "",
        // ========= ISSUE-104 话题级 8 字段（PRD §6）=========
        // 分组 1：笔记内容要求
        minImageCount: 0,
        imageRequirementText: "",
        minContentLength: 0,
        // 分组 2：发帖次数限制
        maxPostsPerUser: 0,
        // 分组 3：积分配置（三态字段默认 null = 沿用全局）
        likeIntegralOverride: null,
        commentIntegralOverride: null,
        maxLikesPerUserPerNote: 0,
        maxCommentRewardsPerUserPerNote: 0,
        // ISSUE-104 v1.5 新增 2 字段（话题级累计上限）
        maxLikeRewardsPerUserPerTopic: 0,
        maxCommentRewardsPerUserPerTopic: 0,
        // ISSUE-104 v1.6 新增 2 字段（评论行为次数上限，区别于"奖励次数"）
        maxCommentsPerUserPerNote: 0,
        maxCommentsPerUserPerTopic: 0,
      },
      // ISSUE-104 分组折叠状态：默认只展开第 1 组（笔记内容要求）
      activeRuleGroups: ['content'],
      isClear: false,
      formLoading: false,
      selectLoading: false,
      templateList: [],
      chatGroupList: [],
      groupData: {},
      //校验字段
      fieldRules: {
        isJumpWechatQrCode: [{ required: true, message: "请选择" }],
        subtitle: [{ required: true, message: "请输入话题副标题" }],
        title: [{ required: true, message: "请输入话题标题" }],
        templateId: [{ required: true, message: "请选择千人千面模板" }],
        topicIntro: [{ required: true, message: "请输入话题简介" }],
        integral: [
          {
            required: true,
            validator: (rule, value, callback) => {
              if (/^(?:[1-9]\d*)$/.test(value) == false) {
                callback(new Error("请输入正整数"));
              } else {
                callback();
              }
            },
            trigger: "blur",
          },
        ],
        completeNumber: [
          {
            required: true,
            validator: (rule, value, callback) => {
              if (/^(?:[1-9]\d*)$/.test(value) == false) {
                callback(new Error("请输入正整数"));
              } else {
                callback();
              }
            },
            trigger: "blur",
          },
        ],
        rewardType: [{ required: true, message: "请选择奖励方式" }],
        isRewardIntegral: [{ required: true, message: "请选择是否奖励珍珠币" }],
        coverImage: [{ required: true, message: "请选择广场展示封面" }],
        picture: [{ required: true, message: "请选择详情展示封面" }],
        status: [{ required: true, message: "请选择是否展示在小程序端" }],
        activityTime: [{ required: true, message: "请选择开始结束时间" }],
        sort: [{ required: true, message: "请输入话题优先展示值" }],
        // ========= ISSUE-104 话题级 8 字段校验（PRD §7.6）=========
        minImageCount: [
          {
            validator: (rule, value, callback) => {
              if (value === null || value === undefined || value === "") {
                callback()
                return
              }
              if (!Number.isInteger(value) || value < 0 || value > 9) {
                callback(new Error("图片数下限须为 0-9 的整数"))
              } else {
                callback()
              }
            },
            trigger: "change",
          },
        ],
        imageRequirementText: [
          {
            validator: (rule, value, callback) => {
              if (!value) {
                callback()
                return
              }
              if (value.length > 200) {
                callback(new Error("图片要求文案不能超过 200 字"))
                return
              }
              if (/<[^>]+>/.test(value) || /[\r\n\t]/.test(value)) {
                callback(new Error("不能包含 HTML 标签、换行或制表符"))
                return
              }
              // 联动校验：非空时必须 minImageCount > 0
              const minCount = this.form && this.form.minImageCount
              if (!(minCount > 0)) {
                callback(new Error("请先设置图片数下限（>0）再填写要求文案"))
                return
              }
              callback()
            },
            trigger: "blur",
          },
        ],
        minContentLength: [
          {
            validator: (rule, value, callback) => {
              if (value === null || value === undefined || value === "") {
                callback()
                return
              }
              if (!Number.isInteger(value) || value < 0 || value > 1000) {
                callback(new Error("文案字数下限须为 0-1000 的整数"))
              } else {
                callback()
              }
            },
            trigger: "change",
          },
        ],
        maxPostsPerUser: [
          {
            validator: (rule, value, callback) => {
              if (value === null || value === undefined || value === "") {
                callback()
                return
              }
              if (!Number.isInteger(value) || value < 0 || value > 999) {
                callback(new Error("每用户发帖上限须为 0-999 的整数"))
              } else {
                callback()
              }
            },
            trigger: "change",
          },
        ],
        likeIntegralOverride: [
          {
            validator: (rule, value, callback) => {
              // 三态字段：null 表示"沿用全局"，合法
              if (value === null || value === undefined || value === "") {
                callback()
                return
              }
              if (!Number.isInteger(value) || value < 0 || value > 99999) {
                callback(new Error("点赞积分须为 0-99999 的整数或留空"))
              } else {
                callback()
              }
            },
            trigger: "change",
          },
        ],
        commentIntegralOverride: [
          {
            validator: (rule, value, callback) => {
              // 三态字段：null 表示"沿用全局"，合法
              if (value === null || value === undefined || value === "") {
                callback()
                return
              }
              if (!Number.isInteger(value) || value < 0 || value > 99999) {
                callback(new Error("评论积分须为 0-99999 的整数或留空"))
              } else {
                callback()
              }
            },
            trigger: "change",
          },
        ],
        maxLikesPerUserPerNote: [
          {
            validator: (rule, value, callback) => {
              if (value === null || value === undefined || value === "") {
                callback()
                return
              }
              if (!Number.isInteger(value) || value < 0 || value > 999) {
                callback(new Error("每笔记点赞积分上限须为 0-999 的整数"))
              } else {
                callback()
              }
            },
            trigger: "change",
          },
        ],
        maxCommentRewardsPerUserPerNote: [
          {
            validator: (rule, value, callback) => {
              if (value === null || value === undefined || value === "") {
                callback()
                return
              }
              if (!Number.isInteger(value) || value < 0 || value > 999) {
                callback(new Error("每笔记评论奖励上限须为 0-999 的整数"))
              } else {
                callback()
              }
            },
            trigger: "change",
          },
        ],
        // ISSUE-104 v1.5 新增字段 9/10 校验（复用既有 max*PerNote 模板风格）
        maxLikeRewardsPerUserPerTopic: [
          {
            validator: (rule, value, callback) => {
              if (value === null || value === undefined || value === "") {
                callback()
                return
              }
              if (!Number.isInteger(value) || value < 0 || value > 999) {
                callback(new Error("话题累计点赞笔记上限须为 0-999 的整数"))
              } else {
                callback()
              }
            },
            trigger: "change",
          },
        ],
        maxCommentRewardsPerUserPerTopic: [
          {
            validator: (rule, value, callback) => {
              if (value === null || value === undefined || value === "") {
                callback()
                return
              }
              if (!Number.isInteger(value) || value < 0 || value > 999) {
                callback(new Error("话题累计评论奖励上限须为 0-999 的整数"))
              } else {
                callback()
              }
            },
            trigger: "change",
          },
        ],
        // ISSUE-104 v1.6 新增字段 11/12 校验（行为次数；复用 v1.5 validator 模板）
        maxCommentsPerUserPerNote: [
          {
            validator: (rule, value, callback) => {
              if (value === null || value === undefined || value === "") {
                callback()
                return
              }
              if (!Number.isInteger(value) || value < 0 || value > 999) {
                callback(new Error("每人每笔记评论次数上限须为 0-999 的整数"))
              } else {
                callback()
              }
            },
            trigger: "change",
          },
        ],
        maxCommentsPerUserPerTopic: [
          {
            validator: (rule, value, callback) => {
              if (value === null || value === undefined || value === "") {
                callback()
                return
              }
              if (!Number.isInteger(value) || value < 0 || value > 9999) {
                callback(new Error("话题累计评论次数上限须为 0-9999 的整数"))
              } else {
                callback()
              }
            },
            trigger: "change",
          },
        ],
        empty:[]
      },
    };
  },
  computed: {},
  watch: {
    // ISSUE-104 PRD §7.4：minImageCount === 0 时禁用并清空 imageRequirementText
    "form.minImageCount"(newVal) {
      if (!(newVal > 0) && this.form.imageRequirementText) {
        this.$set(this.form, "imageRequirementText", "");
      }
    },
  },
  created() {
    this.getListTemplate();
    this.getListCustomerBaseGroup();
  },
  methods: {
    // 开启弹窗
    openDialog(val) {
      if (val && val.id) {
        this.form.id = val.id;
        this.getDetail(val.id);
      } else {
        delete this.form.id;
      }
      this.drawerDialog = true;
    },
    //提交表单
    submitForm() {
      // 校验表单内容
      this.$refs.submitForm.validate((valid) => {
        if (valid) {
          this.loading = true;
          delete this.form.activityTime;
          // ISSUE-104 PRD §7.4.1：提交 payload 归一化
          // 三态字段：空字符串/undefined → null（严禁提交为 0）
          // 图片要求文案：空字符串 → null，否则 trim
          const payload = { ...this.form };
          payload.likeIntegralOverride = this.normalizeTriState(payload.likeIntegralOverride);
          payload.commentIntegralOverride = this.normalizeTriState(payload.commentIntegralOverride);
          if (payload.imageRequirementText !== null && payload.imageRequirementText !== undefined) {
            const trimmed = String(payload.imageRequirementText).trim();
            payload.imageRequirementText = trimmed === "" ? null : trimmed;
          }
          subapi._w.activityManage.addOrUpTopic(payload).then((res) => {
            this.loading = false;
            if (res.err === 0) {
              this.drawerDialog = false;
              this.$message.success(res.msg);
              this.$emit("on-success");
            } else {
              this.$message.error(res.msg);
            }
          });
        } else {
          this.$message.error("请校验表单内容");
        }
      });
    },
    // ISSUE-104 三态字段：空值 → null，数值 → Number
    // PRD §7.4.1 提交 payload 归一化：空串/undefined → null，显式 0 保留 0，非零数字保留
    normalizeTriState(val) {
      if (val === "" || val === null || val === undefined) {
        return null;
      }
      const n = Number(val);
      return Number.isNaN(n) ? null : n;
    },
    // ISSUE-104 PRD §7.4.1 v1.4.1：<el-input type="number"> 的 @input 处理
    // 空串立即归一化为 null，其余写入 Number(val)，避免字符串"1"污染 payload
    handleTriStateInput(key, val) {
      if (val === "" || val === null || val === undefined) {
        this.$set(this.form, key, null);
      } else {
        const n = Number(val);
        this.$set(this.form, key, Number.isNaN(n) ? null : n);
      }
    },
    // ISSUE-104 PRD §7.4.1 v1.4.1：<el-input type="number"> 的 @blur 兜底
    // 若失焦时 DOM 值为空串，强制将 form 字段设为 null（防止 @input 未触发的边界情况）
    handleTriStateBlur(key, e) {
      const v = e && e.target ? e.target.value : "";
      if (v === "") {
        this.$set(this.form, key, null);
      }
    },
    // 获取详情
    getDetail(id) {
      this.formLoading = true;
      subapi._w.activityManage.getTopic({ id }).then((res) => {
        if (res.err === 0) {
          let rs = res.data;
          this.form = rs;
          this.$set(
            this.form,
            "activityTime",
            rs.startTime && rs.endTime ? [rs.startTime, rs.endTime] : []
          );
          // ISSUE-104 PRD §7.4.1：三态字段回填保护
          // 后端返 null 保持 null（空输入框）；0 显式保持 0（不误转空）；正整数原样
          // 防止后端缺字段时字段变 undefined 让 el-input-number 失控
          this.$set(
            this.form,
            "likeIntegralOverride",
            rs.likeIntegralOverride === 0 ? 0 : (rs.likeIntegralOverride == null ? null : Number(rs.likeIntegralOverride))
          );
          this.$set(
            this.form,
            "commentIntegralOverride",
            rs.commentIntegralOverride === 0 ? 0 : (rs.commentIntegralOverride == null ? null : Number(rs.commentIntegralOverride))
          );
          // 非三态整数字段：后端缺字段时兜底为 0
          this.$set(this.form, "minImageCount", rs.minImageCount == null ? 0 : Number(rs.minImageCount));
          this.$set(this.form, "minContentLength", rs.minContentLength == null ? 0 : Number(rs.minContentLength));
          this.$set(this.form, "maxPostsPerUser", rs.maxPostsPerUser == null ? 0 : Number(rs.maxPostsPerUser));
          this.$set(this.form, "maxLikesPerUserPerNote", rs.maxLikesPerUserPerNote == null ? 0 : Number(rs.maxLikesPerUserPerNote));
          this.$set(this.form, "maxCommentRewardsPerUserPerNote", rs.maxCommentRewardsPerUserPerNote == null ? 0 : Number(rs.maxCommentRewardsPerUserPerNote));
          // ISSUE-104 v1.5 新增字段回填：后端 null → 前端 0（与 maxPostsPerUser 同策略）
          this.$set(this.form, "maxLikeRewardsPerUserPerTopic", rs.maxLikeRewardsPerUserPerTopic == null ? 0 : Number(rs.maxLikeRewardsPerUserPerTopic));
          this.$set(this.form, "maxCommentRewardsPerUserPerTopic", rs.maxCommentRewardsPerUserPerTopic == null ? 0 : Number(rs.maxCommentRewardsPerUserPerTopic));
          // ISSUE-104 v1.6 新增字段回填：后端 null → 前端 0（与 v1.5 同策略）
          this.$set(this.form, "maxCommentsPerUserPerNote", rs.maxCommentsPerUserPerNote == null ? 0 : Number(rs.maxCommentsPerUserPerNote));
          this.$set(this.form, "maxCommentsPerUserPerTopic", rs.maxCommentsPerUserPerTopic == null ? 0 : Number(rs.maxCommentsPerUserPerTopic));
          // imageRequirementText：null/undefined → 空字符串便于 textarea 双向绑定
          this.$set(this.form, "imageRequirementText", rs.imageRequirementText == null ? "" : String(rs.imageRequirementText));
          this.formLoading = false;
        }
      });
    },
    changeTime(e) {
      if (e) {
        (this.form.startTime = e[0]), (this.form.endTime = e[1]);
      } else {
        (this.form.startTime = ""), (this.form.endTime = "");
      }
    },
    //获取千人千面模板
    getListTemplate() {
      subapi._w.templateManage.getListTemplate({}).then((res) => {
        if (res.err === 0) {
          let arr = [];
          let rs = res.data.list;
          rs.forEach((ele) => {
            arr.push({
              label: ele.templateName,
              value: ele.id,
            });
          });
          this.templateList = arr;
        }
      });
    },
    seeTemConfig() {
      if (this.form.templateId) {
        this.$refs.temDialogRef.openDialog(this.form.templateId);
      } else {
        this.$message.error("请先选择模板");
      }
    },
    getListCustomerBaseGroup() {
      subapi._w.thirdManage.getListCustomerBaseGroup({}).then((res) => {
        if (res.err === 0) {
          let rs = res.data.list;
          let arr = [];
          rs.forEach((ele) => {
            arr.push({
              label: ele.groupName,
              value: ele.id,
              baseList: ele.baseList,
            });
          });
          this.chatGroupList = arr;
        }
      });
    },
    seeGroupConfig() {
      if (this.form.customerBaseId) {
        let item = this.chatGroupList.find(
          (ele) => ele.value === this.form.customerBaseId
        );
        this.groupData = item;
        this.$refs.groupDialogRef.openDialog();
      } else {
        this.$message.error("请先选择群组");
      }
    },
    clearForm() {
      this.form = this.$options.data().form;
      this.$refs.submitForm.resetFields();
    },
    upAvatarSuccess(e, key) {
      this.$set(this.form, key, e);
    },
  },
  components: {
    UpAvatar,
    TemDialog,
    GroupDialog
  },
};
</script>
<style scoped lang="scss">
.addlive_main {
  .submitForm {
    padding-bottom: 70px;
    .disableInput {
      background-color: #eee;
    }
  }
}

/* ========== ISSUE-104 话题级 8 字段 drawer 分组样式 ========== */
.topic-rules-section {
  margin-top: 8px;

  .topic-rules-divider {
    height: 1px;
    background: #ebeef5;
    margin: 16px 0;
  }

  .topic-rules-title {
    font-size: 14px;
    font-weight: 600;
    color: #303133;
    margin: 0 0 8px 0;
    padding-left: 8px;
    border-left: 3px solid #409eff;
  }

  .topic-rules-hint {
    font-size: 12px;
    color: #909399;
    line-height: 1.6;
    margin: 0 0 12px 0;
    padding: 8px 12px;
    background: #f4f4f5;
    border-radius: 4px;
  }

  .unit-label {
    display: inline-block;
    margin-left: 8px;
    color: #606266;
    font-size: 13px;
    vertical-align: middle;
  }

  .clear-btn {
    margin-left: 12px;
    padding: 0;
    font-size: 12px;
  }

  .field-help {
    font-size: 12px;
    color: #909399;
    line-height: 1.5;
    margin-top: 4px;
  }

  .tooltip-icon {
    margin-left: 4px;
    color: #909399;
    cursor: help;

    &:hover {
      color: #409eff;
    }
  }

  ::v-deep .el-collapse-item__header {
    font-size: 13px;
    font-weight: 600;
    color: #303133;
  }

  ::v-deep .el-collapse-item__content {
    padding-top: 12px;
    padding-bottom: 8px;
  }

  ::v-deep .el-form-item {
    margin-bottom: 18px;
  }

  ::v-deep .el-input-number {
    width: 160px;
  }

  /* ISSUE-104 PRD §7.4.1：三态字段 <el-input type="number"> 样式 */
  /* 宽度 200px，与 UI 设计稿 §2.3 保持一致；隐藏原生 spinner 保持视觉纯净 */
  .tri-state-input {
    width: 200px;
    vertical-align: middle;
  }

  ::v-deep .tri-state-input input[type="number"]::-webkit-outer-spin-button,
  ::v-deep .tri-state-input input[type="number"]::-webkit-inner-spin-button {
    -webkit-appearance: none;
    margin: 0;
  }

  ::v-deep .tri-state-input input[type="number"] {
    -moz-appearance: textfield;
  }
}
</style>
