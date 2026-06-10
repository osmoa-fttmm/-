<template>
  <div class="sign_main">
    <div class="title">BA配置基础奖励</div>
    <div class="container" v-loading="boxLoading">
      <el-form
        ref="submitForm"
        :model="form"
        label-width="140px"
        :rules="formRules"
        label-position="top"
      >
        <div class="tab_box">
          <el-row>
            <el-col :span="10">
              <el-form-item label="任务标题:" prop="title">
                <el-input
                  class="form_input"
                  size="small"
                  v-model="form.title"
                  placeholder="请输入标题"
                ></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="10">
              <el-form-item label="任务类型:" prop="type">
                <el-select
                  size="small"
                  class="form_input"
                  v-model="form.type"
                  placeholder="请选择任务类型"
                >
                  <el-option
                    v-for="ele in typeList"
                    :key="ele.value"
                    :label="ele.label"
                    :value="ele.value"
                  >
                  </el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="10">
              <el-form-item label="任务时间:" prop="activityTime">
                <div class="form_input">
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
                </div>
              </el-form-item>
            </el-col>
            <!-- <el-col :span="24">
              <el-form-item label="千人千面模板" prop="templateId">
                <el-col :span="8">
                  <el-select
                    size="small"
                    class="w100"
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
                <el-col :span="2" :offset="1">
                  <el-button type="primary" size="mini" @click="seeTemConfig"
                    >查看模板配置</el-button
                  >
                </el-col>
              </el-form-item>
            </el-col> -->
            <el-col :span="20">
              <el-col :span="10">
                <div class="common-font">阶梯配置:</div>
              </el-col>
              <el-col
                :span="24"
                v-for="(item, index) in form.baLadderReward"
                :key="item.ladderValue"
                class="ladderItem"
              >
                <el-col :span="2" class="ladderName"
                  >第{{ index + 1 }}阶梯</el-col
                >
                <el-col :span="10">
                  <el-form-item label="完成人数/次数:" required>
                    <el-input
                      size="small"
                      type="Number"
                      class="form_input"
                      v-model.number="item.number"
                      placeholder="请输入"
                      @blur="changeNumber(item.number, index)"
                    ></el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="10" :offset="1">
                  <el-form-item label="奖励的珍珠币:" required>
                    <el-input
                      size="small"
                      type="Number"
                      class="form_input"
                      v-model.trim="item.integral"
                      placeholder="请输入"
                    ></el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="1" class="removeBox" v-if="index != 0">
                  <i
                    class="el-icon-remove-outline pointer"
                    @click="removeLadder(item.ladderValue)"
                  ></i>
                </el-col>
              </el-col>
              <el-col :span="24">
                <div
                  class="common-font"
                  style="cursor: pointer"
                  @click="addLadder"
                >
                  <span>+</span> 新增阶梯
                </div>
              </el-col>
            </el-col>
            <!-- <el-col :span="20">
              <el-form-item label="奖品规则:" prop="rewardRule">
                <x-editor v-model="form.rewardRule"></x-editor>
              </el-form-item>
            </el-col> -->
          </el-row>
        </div>
        <div class="footer">
          <el-button size="small" @click="backPage">取消</el-button>
          <el-button
            type="primary"
            size="small"
            :loading="loading"
            @click="submitForm"
            >{{ loading ? "提交中 ..." : "保存" }}</el-button
          >
        </div>
      </el-form>
    </div>
    <TemDialog ref="temDialogRef" />
  </div>
</template>

<script>
import subapi from "@/api/subapi";
// import UpAvatar from "@/xtcomponents/xtComps/xUpAvatar";
import xEditor from "@/xtcomponents/xtComps/xEditor";
import TemDialog from "@/xtcomponents/DrawDialog/templateDialog.vue";
import { openPage } from "@/utils/utils.js";
import { RoleRange } from "@/utils/formatterConfig";
export default {
  props: {},
  data() {
    return {
      id: "", //规则id
      form: {
        activityTime: [],
        status: "1",
        type: "",
        title: "",
        baLadderReward: [
          {
            number: 1, //完成人数
            integral: '', //奖励的珍珠币
            ladderValue: new Date().getTime(), //阶梯值
          },
        ],
      },
      loading: false,
      boxLoading: false,
      selectLoading: false,
      templateList: [],
      typeList: [
        { label: "拉新", value: "1" },
        { label: "核销", value: "2" },
        { label: "活动分享", value: "3" },
      ],
      //表单校验规则
      formRules: {
        title: [{ required: true, message: "请输入标题" }],
        type: [{ required: true, message: "请选择类型" }],
        activityTime: [{ required: true, message: "请选择任务时间" }],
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
      let id = this.$route.params.id;
      if (id !== "s") {
        this.form.id = id;
        this.getBaBasicRewardDetails(id);
      }
      // this.getListTemplate();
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
    //提交表单
    submitForm() {
      this.$refs.submitForm.validate((valid) => {
        if (valid) {
          delete this.form.activityTime;
          let flag = this.form.baLadderReward.every(
            (ele) => ele.number && ele.integral
          );
          if (flag) {
            let obj = JSON.parse(JSON.stringify(this.form));
            obj.baLadderReward = JSON.stringify(obj.baLadderReward);
            this.loading = true;
            subapi._w.storeManage.addBaBasicReward(obj).then((res) => {
              this.loading = false;
              if (res.err == 0) {
                this.$message.success(res.msg);
                openPage(this, "storeManage_writeOffManage_index");
              } else {
                this.$message.error(res.msg);
              }
            });
          } else {
            this.$message.error("请补全阶梯中完成人数和奖励的珍珠币!");
          }
        } else {
          this.loading = false;
          this.$message.error("请填写必填项!");
        }
      });
    },
    //获取模板详情
    getBaBasicRewardDetails(id) {
      this.boxLoading = true;
      subapi._w.storeManage.getBaBasicRewardDetails({ id }).then((res) => {
        let rs = res.data;
        this.form = rs;
        this.$set(
          this.form,
          "activityTime",
          rs.startTime && rs.endTime ? [rs.startTime, rs.endTime] : []
        );
        this.form.baLadderReward = JSON.parse(this.form.baLadderReward);
        this.boxLoading = false;
      });
    },
    seeTemConfig() {
      if (this.form.templateId) {
        this.$refs.temDialogRef.openDialog(this.form.templateId);
      } else {
        this.$message.error("请先选择模板");
      }
    },
    //新增阶梯
    addLadder() {
      let isNext = this.form.baLadderReward.every(
        (ele) => ele.number && ele.integral
      );
      if (!isNext) {
        return this.$message.error("请输入完成人数和奖励的珍珠币");
      }
      let obj = {
        number: "",
        integral: "",
        ladderValue: new Date().getTime(),
      };
      this.form.baLadderReward.push(obj);
    },
    //移除阶梯
    removeLadder(e) {
      this.form.baLadderReward = this.form.baLadderReward.filter(
        (ele) => ele.ladderValue != e
      );
    },
    changeNumber(e, v) {
      if (!/^-?[1-9]\d*$/.test(e)) {
        this.form.baLadderReward[v].number = "";
        return this.$message.error("完成人数/次数必须为正整数");
      }
      if (v > 0) {
        let limit = this.form.baLadderReward[v - 1].number;
        let limit1 = this.form.baLadderReward[v + 1]
          ? this.form.baLadderReward[v + 1].number
          : null;
        if (Number(limit) >= Number(e)) {
          this.$message.error("完成人数/次数必须大于上一阶梯值");
          this.form.baLadderReward[v].number = "";
        }
        if (limit1 && Number(e) >= Number(limit1)) {
          this.$message.error("完成人数/次数必须小于下一阶梯值");
          this.form.baLadderReward[v].number = "";
        }
      }
    },
    changeTime(e) {
      if (e) {
        (this.form.startTime = e[0]), (this.form.endTime = e[1]);
      } else {
        (this.form.startTime = ""), (this.form.endTime = "");
      }
    },
    backPage() {
      this.$router.go(-1);
    },
    //单图片上传成功
    upAvatarSuccess(e, key) {
      this.$set(this.form, key, e);
    },
  },
  components: {
    // UpAvatar,
    xEditor,
    TemDialog,
  },
};
</script>

<style scoped lang="scss">
.sign_main {
  padding: 0 28px;
  .title {
    padding: 10px 0;
  }
  .el-form-item {
    margin-bottom: 10px;
  }
  .removeBox {
    padding-left: 20px;
    line-height: 93px;
    color: #f56c6c;
  }
  .ladderItem {
    background-color: #efefef;
    padding: 0 8px;
    margin-bottom: 8px;
    font-size: 14px;
    color: #606266;
    font-weight: 700;
    border-radius: 5px;
    .ladderName {
      line-height: 93px;
    }
  }
  .common-font {
    width: 200px;
    display: flex;
    align-items: center;
    font-size: 14px;
    color: #606266;
    font-weight: 700;
    margin-bottom: 10px;
    > span {
      font-size: 22px;
      margin-right: 5px;
    }
  }
  .container {
    padding: 20px 30px 0;
    background-color: #fff;
    height: calc(100vh - 130px);
    position: relative;
    overflow-y: auto;
    .form_input {
      width: 90%;
    }
    .footer {
      text-align: right;
      padding-right: 30px;
      width: 100%;
      height: 80px;
      line-height: 64px;
      border-top: 1px solid #dcdfe6;
    }
  }
}
</style>
