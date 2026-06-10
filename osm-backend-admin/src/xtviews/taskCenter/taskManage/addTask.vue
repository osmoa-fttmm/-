<template>
  <div class="addTask_main">
    <div class="title">新增任务</div>
    <div class="container" v-loading="boxLoading">
      <!-- 进度条 -->
      <el-steps
        :active="step"
        finish-status="success"
        align-center
        :space="350"
      >
        <el-step title="创建任务"> </el-step>
        <el-step title="设置参数"></el-step>
        <el-step title="设置奖励"></el-step>
        <el-step title="发布任务"></el-step>
      </el-steps>
      <!-- form -->
      <el-form
        class="taskForm"
        ref="taskForm"
        :model="form"
        label-position="top"
        :rules="formRules"
      >
        <!-- 第一步 填写基本信息-->
        <div v-show="step == 0" class="step-1">
          <el-form-item label="任务类型:" prop="taskType">
            <el-select
              v-model="form.taskType"
              placeholder="请选择"
              size="small"
              class="w100"
              :disabled="form.id ? true : false"
              @change="taskTypeChange"
            >
              <el-option
                v-for="item in typeList"
                :key="item.value"
                :label="item.name"
                :value="item.value"
              ></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="任务主标题:" prop="mainTitle">
            <el-input
              size="small"
              v-model="form.mainTitle"
              placeholder="请输入"
            ></el-input>
          </el-form-item>
          <el-form-item label="任务副标题:" prop="subTitle">
            <el-input
              size="small"
              v-model="form.subTitle"
              placeholder="请输入"
            ></el-input>
          </el-form-item>
          <el-form-item label="任务规则:" prop="taskRule">
            <x-editor v-model="form.taskRule"></x-editor>
          </el-form-item>

          <!-- <el-form-item label="规则描述:">
            <el-input
              type="textarea"
              :rows="3"
              size="small"
              v-model="form.content"
            ></el-input>
          </el-form-item> -->
        </div>
        <!-- 第一步结束 -->
        <!-- 第二步 设置参数-->
        <div v-show="step == 1" class="step-2">
          <el-form-item label="任务开始结束时间:" prop="activityTime">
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
            <!-- <el-date-picker
              v-model="form.activityTime"
              type="daterange"
              size="small"
              range-separator="至"
              :picker-options="pickerOptions"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              value-format="yyyy-MM-dd"
            >
            </el-date-picker> -->
          </el-form-item>
          <el-row>
            <el-form-item label="千人千面模板:" prop="templateId">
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
          <el-form-item label="领取任务按钮link:" prop="buttonLink">
            <el-input
              size="small"
              v-model="form.buttonLink"
              placeholder="请输入"
            ></el-input>
          </el-form-item>
          <el-form-item
            prop="guidePartake"
            label="该任务工作人员是否可参与:"
            required
          >
            <el-radio-group v-model="form.guidePartake">
              <el-radio label="1">可参与</el-radio>
              <el-radio label="2">不可参与</el-radio>
            </el-radio-group>
          </el-form-item>
          <el-form-item
            label="任务封面图(尺寸140*140):"
            label-width="190px"
            prop="coverImage"
          >
            <UpAvatar
              :action="$baseUrl + 'core/sys/upload'"
              @input="upAvatarSuccess($event, 'coverImage')"
              :value="form.coverImage"
            />
          </el-form-item>
          <el-form-item :label="completeTitle" prop="completionTimes">
            <el-input
              type="number"
              size="small"
              v-model.number="form.completionTimes"
              placeholder="请输入"
            ></el-input>
          </el-form-item>
        </div>
        <!-- 第二步结束-->
        <!-- 第三步,奖励配置 -->
        <div v-show="step == 2" class="step-3">
          <el-row>
            <el-form-item label="奖品类型" label-width="190px" prop="goodsType">
              <el-radio-group v-model="form.goodsType">
                <el-radio label="1"> 珍珠币 </el-radio>
                <el-radio label="2"> 实物 </el-radio>
                <el-radio label="3"> 珍珠币/实物 </el-radio>
              </el-radio-group>
            </el-form-item>
            <el-form-item
              label="是否需要填写地址"
              label-width="190px"
              prop="isFillInAddress"
              v-if="form.goodsType != 1"
            >
              <el-radio-group v-model="form.isFillInAddress">
                <el-radio label="1"> 是 </el-radio>
                <el-radio label="2"> 否 </el-radio>
              </el-radio-group>
            </el-form-item>
            <el-form-item
              label="奖励珍珠币数值"
              label-width="190px"
              :prop="form.goodsType != 2 ? 'integral' : 'empty'"
            >
              <el-input
                v-model.number="form.integral"
                class="form_input"
                placeholder="请输入奖励珍珠币数值"
                size="small"
              ></el-input>
            </el-form-item>
            <el-form-item
              label="实物商品名称"
              label-width="190px"
              :prop="form.goodsType != 1 ? 'prizeName' : 'empty'"
            >
              <el-input
                v-model="form.prizeName"
                class="form_input"
                placeholder="请输入实物商品名称"
                size="small"
              ></el-input>
            </el-form-item>
            <el-form-item
              label="活动结束商品领取过期时间"
              prop="goodsExpirationTime"
              v-if="form.goodsType != 1"
            >
              <div class="form_input">
                <el-date-picker
                  v-model="form.goodsExpirationTime"
                  type="datetime"
                  size="small"
                  placeholder="选择时间"
                  value-format="yyyy-MM-dd HH:mm:ss"
                >
                </el-date-picker>
              </div>
            </el-form-item>
            <el-form-item
              label="实物商品图(尺寸160*160)"
              label-width="190px"
              :prop="form.goodsType != 1 ? 'goodsPicture' : 'empty'"
            >
              <UpAvatar
                :action="$baseUrl + 'core/sys/upload'"
                @input="upAvatarSuccess($event, 'goodsPicture')"
                :value="form.goodsPicture"
              />
            </el-form-item>
            <el-form-item
              label="实物商品码"
              label-width="190px"
              :prop="form.goodsType != 1 ? 'sku' : 'empty'"
            >
              <el-input
                v-model="form.sku"
                class="form_input"
                placeholder="请输入实物商品码"
                size="small"
              ></el-input>
            </el-form-item>
            <el-form-item
              label="预设库存"
              label-width="190px"
              :prop="form.goodsType != 1 ? 'stockNum' : 'empty'"
            >
              <el-input
                v-model.number="form.stockNum"
                class="form_input"
                placeholder="请输入预设库存"
                size="small"
              ></el-input>
            </el-form-item>
          </el-row>
        </div>
        <!-- 第四步 发布任务-->
        <div v-show="step == 3" class="step-4">
          <el-form-item prop="taskStatus" label="是否上线">
            <el-radio-group v-model="form.taskStatus">
              <el-radio label="1">上线</el-radio>
              <el-radio label="2">下线</el-radio>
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
          v-show="step <= 2"
          @click="goNextStep"
          >下一步</el-button
        >
        <el-button
          class="submitBtn"
          :loading="loading"
          type="primary"
          size="mini"
          v-show="step == 3"
          @click="doSave"
          >{{ loading ? "提交中" : "提 交" }}</el-button
        ></el-col
      >
    </div>
    <TemDialog ref="temDialogRef" />
  </div>
</template>

<script>
var moment = require("moment");
import subapi from "@/api/subapi";
import xEditor from "@/xtcomponents/xtComps/xEditor";
import UpAvatar from "@/xtcomponents/xtComps/xUpAvatar";
import TemDialog from "@/xtcomponents/DrawDialog/templateDialog.vue";
import { TaskTypeList } from "@/utils/formatterConfig";
export default {
  props: {},
  data() {
    return {
      id: "", //规则id
      step: 0,
      loading: false,
      boxLoading: false,
      form: {
        integral: "",
        sku: "",
        taskRule: "",
        goodsPicture: "",
        prizeName: "",
        isFillInAddress: "2",
        templateId: "",
        goodsType: "1",
        buttonLink: "/pages/home/index",
        activityTime: [],
        taskStatus: "1",
        guidePartake: "1",
      },
      completeTitle: "",
      templateList: [],
      typeList: TaskTypeList,
      pickerOptions: {
        disabledDate(time) {
          let s = moment().subtract(3, "days").valueOf();
          let e = moment(s).add(130, "days").valueOf();
          return time.getTime() < s || time.getTime() > e;
        },
      },
    };
  },
  computed: {
    //表单校验规则
    formRules() {
      let defaultRules = {
        goodsExpirationTime: [
          { required: true, message: "请选择活动结束商品领取过期时间" },
        ],
        mainTitle: [
          { required: true, message: "请输入任务主标题", trigger: "blur" },
        ],
        subTitle: [
          { required: true, message: "请输入任务副标题", trigger: "blur" },
        ],
        taskType: [
          { required: true, message: "请选择任务类型", trigger: "change" },
        ],
        activityTime: [
          {
            required: true,
            message: "请选择任务开始结束时间",
            trigger: "change",
          },
        ],
        isFillInAddress: [
          { required: true, message: "请选择", trigger: "change" },
        ],
        templateId: [{ required: true, message: "请选择千人千面模板" }],
        completionTimes: [{ required: true, message: "请输入" }],
        taskStatus: [{ required: true, message: "请选择是否上线" }],
        integral: [
          { required: true, message: "请输入奖励珍珠币数值", trigger: "blur" },
        ],
        stockNum: [
          { required: true, message: "请输入预设库存", trigger: "blur" },
        ],
        buttonLink: [
          {
            required: true,
            message: "请输入领取任务按钮link",
            trigger: "blur",
          },
        ],
        goodsType: [{ required: true, message: "请选择奖品类型" }],
        sku: [{ required: true, message: "请输入商品码", trigger: "blur" }],
        goodsPicture: [{ required: true, message: "请选择实物商品图" }],
        coverImage: [{ required: true, message: "请选择任务封面图" }],
        prizeName: [
          { required: true, message: "请输入商品名称", trigger: "blur" },
        ],
        empty: [],
      };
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
      if (this.id !== "s") {
        this.getDetail();
      }
    },
    // 获取规则详情
    getDetail() {
      this.boxLoading = true;
      subapi._w.taskManage.getTaskDetail({ id: this.id }).then((res) => {
        if (res.err === 0) {
          let rs = res.data;
          this.form = rs;
          this.$set(
            this.form,
            "activityTime",
            rs.startTime && rs.endTime ? [rs.startTime, rs.endTime] : []
          );
          this.taskTypeChange(rs.taskType);
          this.boxLoading = false;
        }
      });
    },
    // 点击下一步 校验规则
    goNextStep() {
      if (this.step == 0) {
        let err = [];
        let arr = ["taskType", "mainTitle", "subTitle"];
        this.$refs.taskForm.validateField(arr, (errorMsg) => {
          err.push(errorMsg);
        });
        err = err.filter((ele) => ele.trim());
        if (err.length != 0) {
          return this.$message.error("请填写表单必填项!");
        } else {
          this.step++;
        }
      } else if (this.step == 1) {
        let err = [];
        let arr = [
          "activityTime",
          "templateId",
          "coverImage",
          "buttonLink",
          "completionTimes",
        ];
        this.$refs.taskForm.validateField(arr, (errorMsg) => {
          err.push(errorMsg);
        });
        err = err.filter((ele) => ele.trim());
        if (err.length != 0) {
          return this.$message.error("请填写表单必填项!");
        } else {
          this.step++;
        }
      } else if (this.step == 2) {
        let err = [];
        let arr = [];
        if (this.form.goodsType == 1) {
          arr = ["integral"];
        } else if (this.form.goodsType == 2) {
          arr = ["prizeName", "sku", "stockNum"];
        } else {
          arr = ["integral", "prizeName", "sku", "stockNum"];
        }
        this.$refs.taskForm.validateField(arr, (errorMsg) => {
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
    taskTypeChange(e) {
      let str = "";
      switch (e) {
        case "1":
          str = "日常发文篇数";
          break;
        case "2":
          str = "话题广场发文篇数";
          break;
        case "3":
          str = "完成核销次数";
          break;
        case "4":
          str = "排行榜发文篇数";
          break;
        case "5":
          str = "邀请好友帮集赞人数";
          break;
        case "6":
          str = "邀请新人人数";
          break;
        case "7":
          str = "需要砍价成功的商品数量";
          break;
        case "8":
          str = "需要拼团成功的商品数量";
          break;
        case "9":
          str = "邀请好友抽盲盒人数";
          break;
        case "10":
          str = "关注用户数量";
          break;
        case "11":
          str = "评论文稿数量";
          break;
        case "12":
          str = "收藏文稿数量";
          break;
        case "13":
          str = "24好玩游戏触发次数";
          break;
        case "14":
          str = "分享次数";
          break;
        case "15":
          str = "线下购买核销次数";
          break;
        case "16":
          str = "在任务期间内连续签到天数";
          break;
        default:
          break;
      }
      this.completeTitle = str + ":";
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
      this.$refs.taskForm.validate((valid) => {
        if (valid) {
          this.loading = true;
          let obj = JSON.parse(JSON.stringify(this.form));
          delete obj.activityTime;
          subapi._w.taskManage.addOrUpTaskCenter(obj).then((res) => {
            this.loading = false;
            if (res.err === 0) {
              this.$message.success(res.msg);
              this.$router.push({ name: "taskCenter_taskManage_index" });
            } else {
              this.$message.error(res.msg);
            }
          });
        } else {
          this.$message.error("请正确填写表单项");
        }
      });
    },
    //单图片上传成功
    upAvatarSuccess(e, key) {
      this.$set(this.form, key, e);
    },
    changeTime(e) {
      if (e) {
        (this.form.startTime = e[0]), (this.form.endTime = e[1]);
      } else {
        (this.form.startTime = ""), (this.form.endTime = "");
      }
    },
  },
  components: {
    TemDialog,
    xEditor,
    UpAvatar,
  },
};
</script>

<style scoped lang="scss">
.addTask_main {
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
    .taskForm {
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
