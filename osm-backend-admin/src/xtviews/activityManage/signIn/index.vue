<template>
  <div class="sign_main">
    <div class="title">
      <span>签到配置</span>
      <span
        ><el-button
          style="margin-left: 16px"
          type="primary"
          size="mini"
          @click="copyShortUrl"
          >复制短链</el-button
        >
        <el-button
          style="margin-left: 16px"
          type="primary"
          size="mini"
          @click="copyUsername('/pages/integral/signin')"
          >复制链接</el-button
        ></span
      >
    </div>
    <div class="container" v-loading="boxLoading">
      <el-form
        ref="submitForm"
        :model="form"
        label-width="190px"
        :rules="formRules"
        label-position="top"
      >
        <div class="tab_box">
          <div class="tab_header">基础设置</div>
          <el-row>
            <el-col :span="20">
              <el-form-item
                label="签到活动是否开启 (签到活动默认开启，如果选择关闭，则在小程序中不会展示签到入口（悬浮框及签到按钮）)"
                prop="activityOpen"
              >
                <el-radio-group v-model="form.activityOpen">
                  <el-radio label="1"> 开启 </el-radio>
                  <el-radio label="2"> 关闭 </el-radio>
                </el-radio-group>
              </el-form-item>
            </el-col>
            <el-col :span="20">
              <el-form-item label="签到时间:" prop="activityTime">
                <el-col :span="24">
                  <el-radio-group v-model="form.activityTime">
                    <el-radio label="1"> 全天 </el-radio>
                    <el-radio label="2"> 非全天 </el-radio>
                  </el-radio-group>
                </el-col>
                <el-col :span="24" v-if="form.activityTime == 2">
                  <p>非全天时段 ( 结束时间必须大于开始时间，时间为24小时制 )</p>
                  <div style="display: flex">
                    <el-form-item prop="startTime">
                      <el-time-select
                        placeholder="请输入开始时间"
                        v-model="form.startTime"
                        size="small"
                        :picker-options="{
                          start: '00:00',
                          step: '00:30',
                          end: '24:00',
                        }"
                      >
                      </el-time-select>
                    </el-form-item>
                    <span style="margin: 0 10px"> - </span>
                    <el-form-item prop="endTime">
                      <el-time-select
                        placeholder="请输入结束时间"
                        v-model="form.endTime"
                        size="small"
                        :picker-options="{
                          start: '00:00',
                          step: '00:30',
                          end: '24:00',
                          minTime: form.startTime,
                        }"
                      >
                      </el-time-select>
                    </el-form-item>
                  </div>
                </el-col>
              </el-form-item>
            </el-col>
            <!-- <el-col :span="20">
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
            </el-col> -->
          </el-row>
        </div>
        <!-- <div class="tab_box">
          <div class="tab_header">签到规则配置</div>
          <el-row>
            <el-col :span="20">
              <el-form-item
                label="请选择签到规则 (签到规则配置在“积分管理”-“积分规则”中，规则类别为“签到”)"
                prop="checkInRules"
              >
                <el-select
                  class="form_input"
                  size="small"
                  v-model="form.checkInRules"
                  placeholder="请选择签到规则"
                >
                  <el-option
                    v-for="ele in signRulesOptions"
                    :key="ele.value"
                    :label="ele.label"
                    :value="ele.value"
                  >
                  </el-option>
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>
        </div> -->
        <div class="tab_box">
          <div class="tab_header">页面布局</div>
          <el-row>
            <el-col :span="20">
              <el-form-item
                label="背景图 (建议上传750*1446尺寸或同比例大小图片)"
                prop="pageBackground"
              >
                <UpAvatar
                  :action="$baseUrl + 'core/sys/upload'"
                  @input="upAvatarSuccess($event, 'pageBackground')"
                  :value="form.pageBackground"
                />
              </el-form-item>
            </el-col>
            <el-col :span="20">
              <el-form-item
                label="主说明 (最多9个字，最少1个字，是签到界面的主文字，文字居中对齐)"
                prop="pageExplain"
              >
                <el-input
                  class="form_input"
                  size="small"
                  v-model="form.pageExplain"
                  placeholder="请输入说明文字"
                ></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="主说明文字颜色" prop="pageExplainColour">
                <el-color-picker
                  v-model="form.pageExplainColour"
                ></el-color-picker>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item
                label="签到按钮文字颜色"
                prop="pageButtonWordsColour"
              >
                <el-color-picker
                  v-model="form.pageButtonWordsColour"
                ></el-color-picker>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item
                label="签到按钮背景颜色"
                prop="pageButtonBackground"
              >
                <el-color-picker
                  v-model="form.pageButtonBackground"
                ></el-color-picker>
              </el-form-item>
            </el-col>
            <el-col :span="20">
              <el-form-item
                label="封面是否展示在最热活动列表中"
                prop="isShowBanner"
              >
                <el-radio-group v-model="form.isShowBanner">
                  <el-radio label="1"> 是 </el-radio>
                  <el-radio label="2"> 否 </el-radio>
                </el-radio-group>
              </el-form-item>
            </el-col>
            <el-col :span="20" v-if="form.isShowBanner == 1">
              <el-form-item label="封面图(尺寸712*214)" prop="coverImage">
                <UpAvatar
                  :action="$baseUrl + 'core/sys/upload'"
                  @input="upAvatarSuccess($event, 'coverImage')"
                  :value="form.coverImage"
                />
              </el-form-item>
            </el-col>
          </el-row>
        </div>
        <div class="tab_box">
          <div class="tab_header">签到成功页面布局</div>
          <el-row>
            <el-col :span="20">
              <el-form-item
                label="签到成功背景图 (建议上传640*662尺寸或同比例大小图片)"
                prop="signBackground"
              >
                <UpAvatar
                  :action="$baseUrl + 'core/sys/upload'"
                  @input="upAvatarSuccess($event, 'signBackground')"
                  :value="form.signBackground"
                />
              </el-form-item>
            </el-col>
            <el-col :span="20">
              <el-form-item
                label="签到成功文字说明 (12字换行，最多24字，文字居中对齐)"
                prop="signExplain"
              >
                <el-input
                  style="width: 50%"
                  size="small"
                  v-model="form.signExplain"
                  placeholder="请输入签到成功文字说明"
                ></el-input>
              </el-form-item>
            </el-col>
          </el-row>
        </div>
        <div class="tab_box">
          <div class="tab_header">补签成功页面布局</div>
          <el-row>
            <el-col :span="20">
              <el-form-item
                label="补签成功背景图 (建议上传640*662尺寸或同比例大小图片)"
                prop="reissueBackground"
              >
                <UpAvatar
                  :action="$baseUrl + 'core/sys/upload'"
                  @input="upAvatarSuccess($event, 'reissueBackground')"
                  :value="form.reissueBackground"
                />
              </el-form-item>
            </el-col>
            <el-col :span="20">
              <el-form-item
                label="补签成功文字说明 (12字换行，最多24字，文字居中对齐)"
                prop="reissueExplain"
              >
                <el-input
                  style="width: 50%"
                  size="small"
                  v-model="form.reissueExplain"
                  placeholder="请输入补签成功文字说明"
                ></el-input>
              </el-form-item>
            </el-col>
          </el-row>
        </div>
        <div class="tab_box">
          <div class="tab_header">签到规则描述</div>
          <el-row>
            <el-col :span="20">
              <el-form-item label="签到规则描述">
                <x-editor
                  v-model="form.rulesExplain"
                  :isClear="isClear"
                ></x-editor>
              </el-form-item>
            </el-col>
          </el-row>
        </div>
        <div class="footer">
          <el-button
            type="primary"
            size="small"
            :loading="loading"
            @click="submitForm"
            >{{ loading ? "提交中 ..." : "保 存" }}</el-button
          >
        </div>
      </el-form>
      <el-dialog
        :visible.sync="imgDialog"
        custom-class="imgDialog"
        width="450px"
      >
        <img
          style="width: 375px; height: 812px; margin: 0 auto"
          src="../../../assets/imgs/example.png"
          alt=""
        />
      </el-dialog>
    </div>
  </div>
</template>

<script>
import subapi from "@/api/subapi";
import UpAvatar from "@/xtcomponents/xtComps/xUpAvatar";
import xEditor from "@/xtcomponents/xtComps/xEditor";
import { copyUsername } from "@/utils/utils.js";
export default {
  props: {},
  data() {
    return {
      id: "", //规则id
      form: {
        activityOpen: "1",
        activityTime: "1",
        reissue: "1",
        startTime: "",
        endTime: "",
        id: "b66947b069d8497e9d964fb2c8fcf482",
      },
      loading: false,
      isFooter: false,
      imgDialog: false,
      isClear: false,
      boxLoading: false,
      signRule: "",
      signRulesOptions: [], //签到规则
      //表单校验规则
      formRules: {
        activityOpen: [{ required: true, message: "请选择签到活动是否开启" }],
        activityTime: [{ required: true, message: "请选择签到时间" }],
        // reissue: [{ required: true, message: "请选择每天可补签次数" }],
        // reissueCount: [{ required: true, message: "请输入限制次数" }],
        // checkInRules: [{ required: true, message: "请选择签到规则" }],
        startTime: [{ required: true, message: "请选择开始时间" }],
        endTime: [{ required: true, message: "请选择结束时间" }],
        isShowBanner: [
          { required: true, message: "封面图是否展示在限时活动列" },
        ],
        pageBackground: [{ required: true, message: "请选择背景图" }],
        coverImage: [{ required: true, message: "请选择封面图" }],
        signBackground: [{ required: true, message: "请选择签到成功背景图" }],
        reissueBackground: [
          { required: true, message: "请选择补签成功背景图" },
        ],
        pageExplainColour: [
          { required: true, message: "请选择主说明文字颜色" },
        ],
        pageButtonWordsColour: [
          { required: true, message: "请选择签到按钮文字颜色" },
        ],
        pageButtonBackground: [
          { required: true, message: "请选择签到按钮背景颜色" },
        ],
        pageExplain: [
          { required: true, message: "请输入主说明" },
          { min: 1, max: 9, message: "字符在1-9之间", trigger: "blur" },
        ],
        signExplain: [
          { required: true, message: "请输入签到成功文字说明" },
          { max: 24, message: "不能超过 24 个字符", trigger: "blur" },
        ],
        reissueExplain: [
          { required: true, message: "请输入补签成功文字说明" },
          { max: 24, message: "不能超过 24 个字符", trigger: "blur" },
        ],
      },
    };
  },
  computed: {},
  created() {
    this.init();
  },
  watch: {},
  methods: {
    init() {
      this.getSignRuleDetails();
      this.getsignRuleList();
    },
    //提交表单
    submitForm() {
      this.$refs.submitForm.validate((valid) => {
        if (valid) {
          this.loading = true;
          subapi._w.activityManage.addOrUpSignRule(this.form).then((res) => {
            if (res.err === 0) {
              this.loading = false;
              this.$message.success(res.msg);
            } else {
              this.$message.error(res.msg);
            }
          });
        } else {
          this.$message.error("请填写必填项!");
        }
      });
    },
    //获取签到规则详情
    getSignRuleDetails() {
      this.boxLoading = true;
      subapi._w.activityManage
        .getSignRuleDetails({ id: this.form.id })
        .then((res) => {
          this.form = res.data;
          this.boxLoading = false;
        });
    },
    //获取签到规则列表
    getsignRuleList() {
      subapi._w.activityManage.getsignRuleList({}).then((res) => {
        if (res.err === 0) {
          let arr = [];
          let rs = res.data.list;
          rs.forEach((ele) => {
            arr.push({
              label: ele.name,
              value: ele.id,
            });
          });
          this.signRulesOptions = arr;
        }
      });
    },
    copyShortUrl() {
      let obj = {
        pathValue: "/pages/home/index",
        queryPath: "/pages/integral/signin",
      };
      subapi._w.activityManage.bindingUrlLink(obj).then((res) => {
        if (res.err === 0) {
          this.copyUsername(res.data);
        }
      });
    },
    //单图片上传成功
    upAvatarSuccess(e, key) {
      this.$set(this.form, key, e);
    },
    copyUsername,
  },
  components: {
    UpAvatar,
    xEditor,
  },
};
</script>

<style scoped lang="scss">
.sign_main {
  padding: 0 28px;
  .title {
    padding: 10px 0;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .tab_header {
    padding-bottom: 15px;
    margin-bottom: 10px;
    border-bottom: 1px solid #dcdfe6;
  }
  .container {
    padding: 20px 30px 0;
    background-color: #fff;
    height: calc(100vh - 130px);
    position: relative;
    overflow-y: auto;
    .form_input {
      width: 30%;
    }
    .footer {
      text-align: right;
      padding-right: 30px;
      width: 100%;
      height: 80px;
      line-height: 64px;
      border-top: 1px solid #dcdfe6;
    }
    ::v-deep .imgDialog {
      .el-dialog__header {
        background-color: #fff !important;
      }
    }
  }
}
</style>
