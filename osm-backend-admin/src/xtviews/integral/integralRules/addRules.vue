/**
  新增规则
 */
<template>
  <div class="addRules_main">
    <div class="title">新增规则</div>
    <div class="container" v-loading="boxLoading">
      <!-- 进度条 -->
      <el-steps
        :active="step"
        finish-status="success"
        align-center
        :space="400"
      >
        <el-step title="创建规则"> </el-step>
        <el-step title="设置参数"></el-step>
        <el-step title="发布规则"></el-step>
      </el-steps>
      <!-- form -->
      <el-form
        class="ruleForm"
        ref="ruleForm"
        :model="form"
        label-position="top"
        :rules="formRules"
      >
        <!-- 第一步 填写基本信息-->
        <div v-show="step == 0" class="step-1">
          <el-form-item label="规则名称:" prop="name">
            <el-input
              size="small"
              v-model="form.name"
              placeholder="请输入"
            ></el-input>
          </el-form-item>
          <el-form-item label="规则类型:" prop="type">
            <el-select
              v-model="form.type"
              placeholder="请选择"
              size="small"
              class="w100"
              @change="ruleChange"
            >
              <el-option
                v-for="item in rulesList"
                :key="item.id"
                :label="item.name"
                :value="item.id"
              ></el-option>
            </el-select>
          </el-form-item>
          <el-row v-if="form.type == 'ac88181f05644be5864cbffab9b6de84'">
            <el-form-item label="千人千面模板" prop="templateId">
              <el-col :span="19">
                <el-select
                  size="small"
                  class="w100"
                  clearable
                  v-model="form.templateId"
                  placeholder="请选择指定标签"
                >
                  <el-option
                    v-for="ele in templateList"
                    :key="ele.value"
                    :label="ele.label"
                    :value="ele.value"
                  >
                  </el-option>
                </el-select>
              </el-col>
              <el-col :span="3" :offset="1">
                <el-button type="primary" size="mini" @click="seeTemConfig"
                  >查看模板配置</el-button
                >
              </el-col>
            </el-form-item>
          </el-row>
          <el-form-item label="规则描述:">
            <el-input
              type="textarea"
              :rows="3"
              size="small"
              v-model="form.content"
            ></el-input>
          </el-form-item>
        </div>
        <!-- 第一步结束 -->
        <!-- 第二步 设置参数-->
        <div v-show="step == 1" class="step-2">
          <!-- 新用户规则 -->
          <template v-if="form.type == '3a0afb666bf04ff5a71f80e8dc881bcd'">
            <el-form-item label="完成深注册可获得珍珠币数量:" required>
              <el-input
                type="number"
                size="small"
                v-model.number="scoreArr[0].score"
                placeholder="请输入"
              ></el-input>
            </el-form-item>
            <p class="ruleItem_tips">终身一次性奖励，同一用户不会获得第二次</p>
            <el-form-item label="完善个人资料可获得珍珠币数量:" required>
              <el-input
                type="number"
                size="small"
                v-model.number="scoreArr[1].score"
                placeholder="请输入"
              ></el-input>
            </el-form-item>
            <p class="ruleItem_tips">在小程序“我的里面”完成标“*”的条款</p>
          </template>
          <!-- 社圈互动规则 -->
          <template v-if="form.type == 'ee2863e216b3428fb8202b295fb3eff3'">
            <el-form-item
              label="评论一篇内容可获得珍珠币数量X，每日前Y个评论可获得奖励"
              required
            >
              <el-row :gutter="30">
                <el-col :span="12">
                  <el-input
                    size="small"
                    v-model="scoreArr[0].score"
                    placeholder="请输入X"
                  ></el-input>
                </el-col>
                <el-col :span="12">
                  <el-input
                    size="small"
                    v-model="scoreArr[0].frequency"
                    placeholder="请输入Y"
                  ></el-input>
                </el-col>
              </el-row>
            </el-form-item>
            <p class="ruleItem_tips">
              自己的内容除外，一篇内容喜爱多个评论只算1次奖励，每日发表评论无数个，但是只有前Y个评论可以获得奖励
            </p>
            <el-form-item label="关注1位内容作者可获得珍珠币数量" required>
              <el-input
                size="small"
                v-model="scoreArr[1].score"
                placeholder="请输入"
              ></el-input>
            </el-form-item>
            <p class="ruleItem_tips">
              每关注一位作者均可获得奖励，可累计，取消关注重新关注不会获得奖励
            </p>
            <el-form-item label="每月关注可获得珍珠币奖励次数" required>
              <el-input
                size="small"
                v-model="scoreArr[1].frequency"
                placeholder="请输入"
              ></el-input>
            </el-form-item>
            <p class="ruleItem_tips">
              备注：0代表不限制次数
            </p>
            <el-form-item label="每日评论X篇内容可额外获得珍珠币数量Y" required>
              <el-row :gutter="30">
                <el-col :span="12">
                  <el-input
                    size="small"
                    v-model="scoreArr[2].number"
                    placeholder="请输入X"
                  ></el-input>
                </el-col>
                <el-col :span="12">
                  <el-input
                    size="small"
                    v-model="scoreArr[2].score"
                    placeholder="请输入Y"
                  ></el-input>
                </el-col>
              </el-row>
            </el-form-item>
            <p class="ruleItem_tips">
              自己的内容除外，满足下方每日评论X篇，额外奖励珍珠币
            </p>
          </template>
          <!-- 签到规则 -->
          <template v-if="form.type == 'ac88181f05644be5864cbffab9b6de84'">
            <el-form-item label="日常签到可获得珍珠币数量:" required>
              <el-input
                size="small"
                v-model="scoreArr[0].score"
                placeholder="请输入"
              ></el-input>
            </el-form-item>
            <el-row>
              <el-form-item label="每天可补签次数:" prop="reissue">
                <el-col :span="24">
                  <el-radio-group v-model="form.reissue">
                    <el-radio label="1"> 不限 </el-radio>
                    <el-radio label="2"> 限制次数 </el-radio>
                  </el-radio-group>
                </el-col>
                <el-col :span="24" v-if="form.reissue == 2">
                  <el-form-item label="每天可补签限制次数" prop="reissueCount">
                    <el-input
                      class="form_input"
                      size="small"
                      v-model="form.reissueCount"
                      placeholder="请输入限制次数"
                    ></el-input>
                  </el-form-item>
                </el-col>
              </el-form-item>
            </el-row>
            <el-form-item label="补签需要消耗珍珠币数量:" required>
              <el-input
                size="small"
                v-model="scoreArr[1].score"
                placeholder="请输入"
              ></el-input>
            </el-form-item>
            <p class="ruleItem_tips">
              补签只给连续签到的积分，日常签到积分不给分
            </p>
            <!-- 签到规则tabs -->
            <el-tabs v-model="activeName1" type="card">
              <el-tab-pane label="连续签到配置1" name="first">
                <div class="signBox flex_jsb">
                  <div>
                    <p class="sign_tips">连续签到天数</p>
                    <p>
                      <el-input
                        size="small"
                        v-model="scoreArr[2].number"
                        placeholder="请输入"
                      ></el-input>
                    </p>
                  </div>
                  <div>
                    <p class="sign_tips">额外奖励珍珠币数量</p>
                    <p>
                      <el-input
                        size="small"
                        v-model="scoreArr[2].score"
                        placeholder="请输入"
                      ></el-input>
                    </p>
                  </div>
                </div>
              </el-tab-pane>
              <el-tab-pane label="连续签到配置2" name="second"
                ><div class="signBox flex_jsb">
                  <div>
                    <p class="sign_tips">连续签到天数</p>
                    <p>
                      <el-input
                        size="small"
                        v-model="scoreArr[3].number"
                        placeholder="请输入"
                      ></el-input>
                    </p>
                  </div>
                  <div>
                    <p class="sign_tips">额外奖励珍珠币数量</p>
                    <p>
                      <el-input
                        size="small"
                        v-model="scoreArr[3].score"
                        placeholder="请输入"
                      ></el-input>
                    </p>
                  </div></div
              ></el-tab-pane>
              <el-tab-pane label="连续签到配置3" name="third"
                ><div class="signBox flex_jsb">
                  <div>
                    <p class="sign_tips">连续签到天数</p>
                    <p>
                      <el-input
                        size="small"
                        v-model="scoreArr[4].number"
                        placeholder="请输入"
                      ></el-input>
                    </p>
                  </div>
                  <div>
                    <p class="sign_tips">额外奖励珍珠币数量</p>
                    <p>
                      <el-input
                        size="small"
                        v-model="scoreArr[4].score"
                        placeholder="请输入"
                      ></el-input>
                    </p>
                  </div></div
              ></el-tab-pane>
            </el-tabs>
          </template>
          <!-- 发布内容稿件规则 -->
          <template v-if="form.type == 'f11f80b8e9754a75ac308b3621159a54'">
            <el-form-item label="发布第一篇内容稿件可获得珍珠币数量" required>
              <el-input
                size="small"
                v-model="scoreArr[0].score"
                placeholder="请输入"
              ></el-input>
            </el-form-item>
            <p class="ruleItem_tips">
              内容形式（图文、视频）不限，且第一次发布只有这300的奖励，与“日常发稿”不冲突，属于一次性奖励
            </p>
            <div class="contentRuleGroup">
              <el-form-item
                label="日常发布图文稿件1篇可获得珍珠币数量"
                required
              >
                <el-input
                  size="small"
                  v-model="scoreArr[1].score"
                  placeholder="请输入"
                ></el-input>
              </el-form-item>
              <p class="ruleItem_tips">
                每天稿件数量（图文+视频）≤下面设置的每日-日常发稿总共可获得奖励篇数
              </p>
              <el-form-item
                label="日常发布视频稿件1篇可获得珍珠币数量"
                required
              >
                <el-input
                  size="small"
                  v-model="scoreArr[2].score"
                  placeholder="请输入"
                ></el-input>
              </el-form-item>
              <p class="ruleItem_tips">
                每天稿件数量（图文+视频）≤下面设置的每日-日常发稿总共可获得奖励篇数
              </p>
              <el-form-item label="每日-日常发稿总共可获得奖励篇数" required>
                <el-input
                  size="small"
                  v-model="scoreArr[1].frequency"
                  placeholder="请输入"
                ></el-input>
              </el-form-item>
              <p class="ruleItem_tips">
                每天稿件数量（图文+视频）≤这里设置的每日-日常发稿总共可获得奖励篇数
              </p>
            </div>
            <!-- 签到规则tabs -->
            <el-tabs v-model="activeName2" type="card">
              <el-tab-pane label="连续发稿配置1" name="first">
                <div class="signBox flex_jsb">
                  <div>
                    <p class="sign_tips">每月连续发布稿件天数X</p>
                    <p>
                      <el-input
                        size="small"
                        v-model="scoreArr[3].number"
                        placeholder="请输入X"
                      ></el-input>
                    </p>
                  </div>
                  <div>
                    <p class="sign_tips">额外奖励珍珠币数量Y</p>
                    <p>
                      <el-input
                        size="small"
                        v-model="scoreArr[3].score"
                        placeholder="请输入Y"
                      ></el-input>
                    </p>
                  </div>
                </div>
              </el-tab-pane>
              <el-tab-pane label="连续发稿配置2" name="second">
                <div class="signBox flex_jsb">
                  <div>
                    <p class="sign_tips">每月连续发布稿件天数X</p>
                    <p>
                      <el-input
                        size="small"
                        v-model="scoreArr[4].number"
                        placeholder="请输入X"
                      ></el-input>
                    </p>
                  </div>
                  <div>
                    <p class="sign_tips">额外奖励珍珠币数量Y</p>
                    <p>
                      <el-input
                        size="small"
                        v-model="scoreArr[4].score"
                        placeholder="请输入Y"
                      ></el-input>
                    </p>
                  </div>
                </div>
              </el-tab-pane>
            </el-tabs>
            <p class="ruleItem_tips">
              最多只可配置2个连续发稿规则，属于日常发布后的额外奖励，每月刷新
            </p>
          </template>
          <!-- 分享邀请规则 -->
          <template v-if="form.type == '95f7263c00704ac5bae5e66a53e5198b'">
            <el-form-item label="日常分享内容成功1次可获得珍珠币数量" required>
              <el-input
                size="small"
                v-model="scoreArr[0].score"
                placeholder="请输入"
              ></el-input>
            </el-form-item>
            <p class="ruleItem_tips">
              成功的定义为：即分享1位成功深注册成员，可累计，只要能成功邀请新成员，新成员深注册，就给该奖励，次数不限
            </p>
            <el-form-item
              label="累计邀请X位成功完成深注册可额外获得珍珠币数量Y"
              required
            >
              <el-row :gutter="30">
                <el-col :span="12">
                  <el-input
                    size="small"
                    v-model="scoreArr[1].number"
                    placeholder="请输入X"
                  ></el-input>
                </el-col>
                <el-col :span="12">
                  <el-input
                    size="small"
                    v-model="scoreArr[1].score"
                    placeholder="请输入Y"
                  ></el-input>
                </el-col>
              </el-row>
            </el-form-item>
            <p class="ruleItem_tips">属于额外奖励，每位用户终身只会触发一次该奖励</p>
          </template>
          <!-- 官方认可稿件规则 -->
          <template v-if="form.type == 'de3c8d3fb1a14e47956b851766aa7cd1'">
            <el-form-item
              label="获得“官方推荐”标签1次可获得珍珠币数量"
              required
            >
              <el-input
                size="small"
                v-model="scoreArr[0].score"
                placeholder="请输入"
              ></el-input>
            </el-form-item>
            <p class="ruleItem_tips">同一篇稿件只能获得一次奖励</p>
            <div class="contentRuleGroup">
              <el-row :gutter="20">
                <el-col :span="24">
                  <el-form-item label="获得“新秀”标签可获得珍珠币数量">
                    <el-input
                      size="small"
                      v-model="scoreArr[1].score"
                      placeholder="请输入"
                    ></el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="6">
                  <el-form-item label="稿件总阅读数">
                    <el-input
                      size="small"
                      v-model="scoreArr[1].clickCount"
                      placeholder="请输入"
                    ></el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="6">
                  <el-form-item label="稿件总收藏数">
                    <el-input
                      size="small"
                      v-model="scoreArr[1].collectCount"
                      placeholder="请输入"
                    ></el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="6">
                  <el-form-item label="稿件总点赞数">
                    <el-input
                      size="small"
                      v-model="scoreArr[1].praiseCount"
                      placeholder="请输入"
                    ></el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="6">
                  <el-form-item label="连续签到天数">
                    <el-input
                      size="small"
                      v-model="scoreArr[1].number"
                      placeholder="请输入"
                    ></el-input>
                  </el-form-item>
                </el-col>
              </el-row>
            </div>
            <div class="contentRuleGroup">
              <el-row :gutter="20">
                <el-col :span="24">
                  <el-form-item label="获得“达人”标签可获得珍珠币数量">
                    <el-input
                      size="small"
                      v-model="scoreArr[2].score"
                      placeholder="请输入"
                    ></el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="6">
                  <el-form-item label="稿件总阅读数">
                    <el-input
                      size="small"
                      v-model="scoreArr[2].clickCount"
                      placeholder="请输入"
                    ></el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="6">
                  <el-form-item label="稿件总收藏数">
                    <el-input
                      size="small"
                      v-model="scoreArr[2].collectCount"
                      placeholder="请输入"
                    ></el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="6">
                  <el-form-item label="稿件总点赞数">
                    <el-input
                      size="small"
                      v-model="scoreArr[2].praiseCount"
                      placeholder="请输入"
                    ></el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="6">
                  <el-form-item label="连续签到天数">
                    <el-input
                      size="small"
                      v-model="scoreArr[2].number"
                      placeholder="请输入"
                    ></el-input>
                  </el-form-item>
                </el-col>
              </el-row>
            </div>
            <div class="contentRuleGroup">
              <el-row :gutter="20">
                <el-col :span="24">
                  <el-form-item label="获得“王者”标签可获得珍珠币数量">
                    <el-input
                      size="small"
                      v-model="scoreArr[3].score"
                      placeholder="请输入"
                    ></el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="6">
                  <el-form-item label="稿件总阅读数">
                    <el-input
                      size="small"
                      v-model="scoreArr[3].clickCount"
                      placeholder="请输入"
                    ></el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="6">
                  <el-form-item label="稿件总收藏数">
                    <el-input
                      size="small"
                      v-model="scoreArr[3].collectCount"
                      placeholder="请输入"
                    ></el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="6">
                  <el-form-item label="稿件总点赞数">
                    <el-input
                      size="small"
                      v-model="scoreArr[3].praiseCount"
                      placeholder="请输入"
                    ></el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="6">
                  <el-form-item label="连续签到天数">
                    <el-input
                      size="small"
                      v-model="scoreArr[3].number"
                      placeholder="请输入"
                    ></el-input>
                  </el-form-item>
                </el-col>
              </el-row>
            </div>
            <p class="ruleItem_tips">
              如果一个用户在获得达人标签前没有获得过新秀便签，那获得达人时奖励的珍珠币数量为
              达人奖励+新秀奖励，王者标签同理，这三类都属于终身一次性奖励
            </p>
          </template>
        </div>
        <!-- 第二步结束-->
        <!-- 第三步 发布规则-->
        <div v-show="step == 2" class="step-3">
          <el-form-item
            prop="ruleStatus"
            label="是否上线 (上线会代替同类型规则)"
          >
            <el-radio-group v-model="form.ruleStatus">
              <el-radio label="1">上线</el-radio>
              <el-radio label="2">不上线</el-radio>
            </el-radio-group>
          </el-form-item>
        </div>
        <!-- 第三步结束 -->
      </el-form>
      <!-- 控制步骤条按钮 -->
      <el-col :span="24" style="text-align: center; margin: 20px 0 0">
        <el-button
          style="width: 65px"
          size="mini"
          @click="step--"
          v-show="step > 0"
          >上一步</el-button
        >
        <el-button
          class="submitBtn"
          type="primary"
          size="mini"
          v-show="step <= 1"
          @click="goNextStep"
          >下一步</el-button
        >
        <el-button
          class="submitBtn"
          :loading="loading"
          type="primary"
          size="mini"
          v-show="step == 2"
          @click="doSave"
          >{{ loading ? "提交中" : "提 交" }}</el-button
        ></el-col
      >
    </div>
    <TemDialog ref="temDialogRef" />
  </div>
</template>

<script>
import subapi from "@/api/subapi";
import TemDialog from "@/xtcomponents/DrawDialog/templateDialog.vue";
export default {
  props: {},
  data() {
    return {
      id: "", //规则id
      step: 0,
      activeName1: "first",
      activeName2: "first",
      loading: false,
      boxLoading: false,
      form: {
        name: "",
        type: "",
        // reissue:"",
        // reissueCount:"",
        content: "",
        ruleStatus: "",
        templateId: "",
      },
      scoreArr: [],
      rulesList: [],
    };
  },
  computed: {
    //表单校验规则
    formRules() {
      let defaultRules = {
        name: [{ required: true, message: "请输入规则名称", trigger: "blur" }],
        type: [
          { required: true, message: "请选择规则类型", trigger: "change" },
        ],
        reissue: [{ required: true, message: "请选择每天可补签次数" }],
        reissueCount: [{ required: true, message: "请输入限制次数" }],
        ruleStatus: [
          { required: true, message: "请选择是否上线", trigger: "change" },
        ],
      };
      // let obj = {};
      // let validateRules = Object.assign(defaultRules, obj);
      return defaultRules;
    },
  },
  created() {
    this.init();
  },
  mounted() {},
  watch: {},
  methods: {
    init() {
      this.id = this.$route.params.id;
      this.getListTemplate();
      this.getDatas();
      if (this.id !== "s") {
        this.getDetail();
      }
    },
    //获取规则列表
    getDatas() {
      subapi._w.integralManage.getRulesList({}).then((res) => {
        if (res.err === 0) {
          this.rulesList = res.data.list;
        }
      });
    },
    // 获取规则详情
    getDetail() {
      this.boxLoading = true;
      subapi._w.integralManage.getRuleDetail({ id: this.id }).then((res) => {
        if (res.err === 0) {
          let arr = [];
          let rs = res.data;
          let arr1 = rs.frequencyScoreList;
          this.form = rs;
          // for (let key in this.form) {
          //   this.$set(this.form, key, rs[key]);
          // }
          if (this.form.type == "3a0afb666bf04ff5a71f80e8dc881bcd") {
            let item1 = arr1.find((ele) => ele.integralType == 7);
            let item2 = arr1.find((ele) => ele.integralType == 5);
            arr = [item1, item2];
          } else if (this.form.type == "ee2863e216b3428fb8202b295fb3eff3") {
            let item1 = arr1.find((ele) => ele.integralType == 2);
            let item2 = arr1.find((ele) => ele.integralType == 14);
            let item3 = arr1.find((ele) => ele.integralType == 15);
            arr = [item1, item2, item3];
          } else if (this.form.type == "ac88181f05644be5864cbffab9b6de84") {
            let item1 = arr1.find((ele) => ele.integralType == 8);
            let item2 = arr1.find((ele) => ele.integralType == 12);
            let item3 = arr1.find((ele) => ele.integralType == 9);
            let item4 = arr1.find((ele) => ele.integralType == 10);
            let item5 = arr1.find((ele) => ele.integralType == 11);
            arr = [item1, item2, item3, item4, item5];
          } else if (this.form.type == "f11f80b8e9754a75ac308b3621159a54") {
            let item1 = arr1.find((ele) => ele.integralType == 3);
            let item2 = arr1.find((ele) => ele.integralType == 16);
            let item3 = arr1.find((ele) => ele.integralType == 17);
            let item4 = arr1.find((ele) => ele.integralType == 19);
            let item5 = arr1.find((ele) => ele.integralType == 25);
            arr = [item1, item2, item3, item4, item5];
          } else if (this.form.type == "95f7263c00704ac5bae5e66a53e5198b") {
            let item1 = arr1.find((ele) => ele.integralType == 1);
            let item2 = arr1.find((ele) => ele.integralType == 20);
            arr = [item1, item2];
          } else if (this.form.type == "de3c8d3fb1a14e47956b851766aa7cd1") {
            let item1 = arr1.find((ele) => ele.integralType == 4);
            let item2 = arr1.find((ele) => ele.integralType == 21);
            let item3 = arr1.find((ele) => ele.integralType == 22);
            let item4 = arr1.find((ele) => ele.integralType == 23);
            arr = [item1, item2, item3, item4];
          }
          this.scoreArr = arr;
          this.boxLoading = false;
        }
      });
    },
    // 点击下一步 校验规则
    goNextStep() {
      if (this.step == 0) {
        let err = [];
        let arr = ["name", "type", "content"];
        this.$refs.ruleForm.validateField(arr, (errorMsg) => {
          err.push(errorMsg);
        });
        err = err.filter((ele) => ele.trim());
        if (err.length != 0) {
          return this.$message.error("请填写表单必填项!");
        } else {
          this.step++;
        }
      } else {
        this.step++;
      }
    },
    ruleChange(e) {
      this.scoreArr = [];
      if (e == "3a0afb666bf04ff5a71f80e8dc881bcd") {
        //新用户
        this.scoreArr = [
          {
            integralType: 7,
            score: "",
            frequency: 1,
          },
          {
            integralType: 5,
            score: "",
            frequency: 1,
          },
        ];
      } else if (e == "ee2863e216b3428fb8202b295fb3eff3") {
        //社圈互动规则
        this.scoreArr = [
          {
            integralType: 2, //评论一篇内容可获得珍珠币数量X，每日前Y个评论可获得奖励
            score: "",
            frequency: "",
          },
          {
            integralType: 14, //关注1位内容作者可获得珍珠币数量
            score: "",
            frequency: 0,
          },
          {
            integralType: 15, //每日评论X篇内容可额外获得珍珠币数量Y
            score: "",
            number: "",
          },
        ];
      } else if (e == "ac88181f05644be5864cbffab9b6de84") {
        //签到规则
        this.scoreArr = [
          {
            integralType: 8, //日常签到
            score: "",
            frequency: 1,
          },
          {
            integralType: 12, //补签
            score: "",
            frequency: 0, //0不限次数
          },
          {
            integralType: 9, //连续签到1
            number: "",
            score: "",
            frequency: 1, //1是只有一次机会
          },
          {
            integralType: 10, //连续签到2
            number: "",
            score: "",
            frequency: 1,
          },
          {
            integralType: 11, //连续签到3
            number: "",
            score: "",
            frequency: 1,
          },
        ];
      } else if (e == "f11f80b8e9754a75ac308b3621159a54") {
        //发布内容稿件
        this.scoreArr = [
          {
            integralType: 3, //发布第一篇内容稿件
            score: "",
            frequency: 1,
          },
          {
            integralType: 16, //日常发布图文稿件1篇可获得珍珠币数量
            score: "",
            frequency: "",
          },
          {
            integralType: 17, //日常发布视频稿件1篇可获得珍珠币数量
            score: "",
            frequency: 0,
          },
          {
            integralType: 19, //每月连续发布稿件天数X
            number: "",
            score: "",
            frequency: 1,
          },
          {
            integralType: 25, //每月连续发布稿件天数X
            number: "",
            score: "",
            frequency: 1,
          },
        ];
      } else if (e == "95f7263c00704ac5bae5e66a53e5198b") {
        //分享邀请规则
        this.scoreArr = [
          {
            integralType: 1, //日常分享内容成功1次可获得珍珠币数量
            score: "",
            frequency: 0,
          },
          {
            integralType: 20, //累计邀请X位成功完成深注册可额外获得珍珠币数量Y
            number: "",
            score: "",
            frequency: 1,
          },
        ];
      } else if (e == "de3c8d3fb1a14e47956b851766aa7cd1") {
        //官方认可稿件规则
        this.scoreArr = [
          {
            integralType: 4, //获得“官方推荐”标签1次可获得珍珠币数量
            score: "",
            frequency: 1,
          },
          {
            integralType: 21, //获得“新秀”标签可获得珍珠币数量
            score: "",
            clickCount: "", //稿件总阅读数
            collectCount: "", //稿件总收藏数
            praiseCount: "", //稿件总点赞数
            number: "", //连续签到天数
            frequency: 1,
          },
          {
            integralType: 22, //获得“达人”标签可获得珍珠币数量
            score: "",
            clickCount: "", //稿件总阅读数
            collectCount: "", //稿件总收藏数
            praiseCount: "", //稿件总点赞数
            number: "", //连续签到天数
            frequency: 1,
          },
          {
            integralType: 23, //获得“王者”标签可获得珍珠币数量
            score: "",
            clickCount: "", //稿件总阅读数
            collectCount: "", //稿件总收藏数
            praiseCount: "", //稿件总点赞数
            number: "", //连续签到天数
            frequency: 1,
          },
        ];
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
    // 提交保存
    doSave() {
      this.$refs.ruleForm.validate((valid) => {
        if (valid) {
          this.loading = true;
          let obj = {
            ...this.form,
            frequencyScoreList: this.scoreArr,
          };
          subapi._w.integralManage.addIntegralRules(obj).then((res) => {
            this.loading = false;
            if (res.err === 0) {
              this.$message.success(res.msg);
              this.$router.push({ name: "integral_integralRules_index" });
            } else {
              this.$message.error(res.msg);
            }
          });
        } else {
          this.$message.error("请正确填写表单项");
        }
      });
    },
  },
  components: {
    TemDialog,
  },
};
</script>

<style scoped lang="scss">
.addRules_main {
  padding: 0 28px;
  .title {
    padding: 10px 0;
  }
  .container {
    padding: 20px 14px;
    background-color: #fff;
    height: calc(100vh - 120px);
    overflow-y: auto;
    .el-steps {
      margin: 0 auto;
      width: 75%;
    }
    .ruleForm {
      width: 600px;
      margin: 0 auto;
      .el-form-item {
        margin-bottom: 10px;
      }
      .ruleItem_tips {
        opacity: 0.85;
        font-size: 14px;
        color: rgba(0, 0, 0, 0.25);
        margin-bottom: 10px;
      }
      .contentRuleGroup {
        padding: 10px;
        border-radius: 4px;
        margin-bottom: 10px;
        box-sizing: border-box;
        border: 1px solid #dcdfe6;
      }
      ::v-deep .el-tabs {
        .el-tabs__header {
          padding: 0;
          margin: 0;
        }
        .signBox {
          padding: 15px 60px 20px;
          border: 1px solid #e4e7ed;
          border-top-color: transparent;
          .sign_tips {
            opacity: 0.85;
            font-size: 14px;
            margin-bottom: 10px;
          }
        }
      }
    }
  }
}
</style>
